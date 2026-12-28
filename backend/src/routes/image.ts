import { Request, Response as ExpressResponse, Router } from 'express';
import { config } from '../config.js';

const router = Router();

const IMAGE_TIMEOUT_MS = Number(process.env.IMAGE_TIMEOUT_MS) || 180000;
const IMAGE_RETRIES = Math.max(0, Math.min(3, Number(process.env.IMAGE_RETRIES) || 2));

function isRetryableStatus(status: number): boolean {
  return status === 429 || status === 502 || status === 503 || status >= 500;
}

async function fetchWithRetry(url: string, init: globalThis.RequestInit): Promise<globalThis.Response> {
  let lastError: unknown;

  for (let attempt = 0; attempt <= IMAGE_RETRIES; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...init,
        signal: AbortSignal.timeout(IMAGE_TIMEOUT_MS),
      });
      if (response.ok || !isRetryableStatus(response.status) || attempt === IMAGE_RETRIES) {
        return response;
      }
      await new Promise((resolve) => setTimeout(resolve, 750 * (attempt + 1)));
    } catch (error) {
      lastError = error;
      if (attempt === IMAGE_RETRIES) break;
      await new Promise((resolve) => setTimeout(resolve, 750 * (attempt + 1)));
    }
  }

  throw lastError instanceof Error ? lastError : new Error('Image provider request failed.');
}

router.post('/generate', async (req: Request, res: ExpressResponse) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';

  if (!prompt) {
    return res.status(400).json({ success: false, message: 'Please enter an image description.' });
  }
  if (prompt.length > 2000) {
    return res.status(400).json({ success: false, message: 'Please keep your prompt under 2000 characters.' });
  }
  if (config.imageProvider.toLowerCase() !== 'pollinations') {
    return res.status(503).json({
      success: false,
      message: 'The configured image provider is not supported. Set IMAGE_PROVIDER=pollinations.',
      code: 'IMAGE_PROVIDER_UNSUPPORTED',
    });
  }

  try {
    const baseUrl = config.pollinationsApiUrl.replace(/\/+$/, '');
    const url = new URL(`${baseUrl}/${encodeURIComponent(prompt)}`);
    url.searchParams.set('width', '1024');
    url.searchParams.set('height', '1024');
    url.searchParams.set('model', 'flux');
    url.searchParams.set('nologo', 'true');

    const headers: Record<string, string> = { Accept: 'image/*' };
    if (config.pollinationsApiKey) {
      headers.Authorization = `Bearer ${config.pollinationsApiKey}`;
    }

    const response = await fetchWithRetry(url.toString(), { headers });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        return res.status(502).json({
          success: false,
          message: 'The image provider rejected authentication. Check POLLINATIONS_API_KEY and restart the backend.',
          code: 'IMAGE_PROVIDER_AUTH_ERROR',
        });
      }
      if (response.status === 429) {
        return res.status(429).json({
          success: false,
          message: 'The image provider rate limit was reached. Please wait and try again.',
          code: 'IMAGE_PROVIDER_RATE_LIMIT',
        });
      }
      return res.status(502).json({
        success: false,
        message: 'The image provider could not generate the image. Please try again.',
        code: 'IMAGE_PROVIDER_ERROR',
      });
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      return res.status(502).json({
        success: false,
        message: 'The image provider returned an invalid response.',
        code: 'IMAGE_PROVIDER_INVALID_RESPONSE',
      });
    }

    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length) {
      return res.status(502).json({
        success: false,
        message: 'The image provider returned empty image data.',
        code: 'IMAGE_EMPTY',
      });
    }
    if (bytes.length > 15 * 1024 * 1024) {
      return res.status(502).json({
        success: false,
        message: 'The generated image is too large to process.',
        code: 'IMAGE_TOO_LARGE',
      });
    }

    const mimeType = contentType.split(';')[0].trim();
    return res.json({
      success: true,
      image: `data:${mimeType};base64,${bytes.toString('base64')}`,
      provider: 'pollinations',
      providerLabel: 'Pollinations',
      message: 'Image generated successfully.',
    });
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.message.toLowerCase().includes('timed out') ||
        error.message.toLowerCase().includes('timeout'));
    console.error('Pollinations image generation error:', error);
    return res.status(timedOut ? 504 : 503).json({
      success: false,
      message: timedOut
        ? 'Image generation timed out. Please try again.'
        : 'Unable to reach the image provider. Please try again.',
      code: timedOut ? 'IMAGE_TIMEOUT' : 'IMAGE_PROVIDER_UNAVAILABLE',
    });
  }
});

export default router;
