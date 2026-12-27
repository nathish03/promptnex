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

  throw lastError instanceof Error ? lastError : new Error('Gemini image request failed.');
}

function findImageInResponse(value: unknown): { data: string; mimeType: string } | null {
  if (!value || typeof value !== 'object') return null;
  const object = value as Record<string, unknown>;

  const directImage =
    object.output_image ?? object.outputImage ??
    (object.type === 'image' ? object : undefined);
  if (directImage && typeof directImage === 'object') {
    const image = directImage as Record<string, unknown>;
    const data = image.data;
    if (typeof data === 'string' && data) {
      const mimeType =
        (typeof image.mime_type === 'string' && image.mime_type) ||
        (typeof image.mimeType === 'string' && image.mimeType) ||
        'image/png';
      return { data, mimeType };
    }
  }

  for (const nested of Object.values(object)) {
    if (typeof nested === 'object' && nested !== null) {
      const result = findImageInResponse(nested);
      if (result) return result;
    }
  }

  return null;
}

router.post('/generate', async (req: Request, res: ExpressResponse) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';

  if (!prompt) {
    return res.status(400).json({ success: false, message: 'Please enter an image description.' });
  }
  if (prompt.length > 2000) {
    return res.status(400).json({ success: false, message: 'Please keep your prompt under 2000 characters.' });
  }
  if (!config.isGeminiConfigured) {
    return res.status(503).json({
      success: false,
      message: 'Google Gemini is not configured. Add GEMINI_API_KEY to backend/.env and restart the backend.',
      code: 'GEMINI_NOT_CONFIGURED',
    });
  }

  try {
    const response = await fetchWithRetry('https://generativelanguage.googleapis.com/v1beta/interactions', {
      method: 'POST',
      headers: {
        'x-goog-api-key': config.geminiApiKey,
        'Content-Type': 'application/json',
        'Api-Revision': '2026-05-20',
      },
      body: JSON.stringify({
        model: config.geminiImageModel,
        input: [{ type: 'text', text: prompt }],
      }),
    });

    const responseText = await response.text();
    let payload: unknown = null;
    try {
      payload = responseText ? JSON.parse(responseText) : null;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const errorPayload = payload as { error?: { message?: string; code?: number } } | null;
      const providerMessage = errorPayload?.error?.message || responseText || 'Gemini image generation failed.';
      if (response.status === 401 || response.status === 403 ||
          /api[_ ]key|permission|unauth/i.test(providerMessage)) {
        return res.status(401).json({
          success: false,
          message: 'Gemini rejected the API key or its permissions. Verify GEMINI_API_KEY in backend/.env.',
          code: 'GEMINI_AUTH_ERROR',
        });
      }
      if (response.status === 429 || /quota|rate limit|resource exhausted/i.test(providerMessage)) {
        return res.status(429).json({
          success: false,
          message: 'Gemini image quota or rate limit reached. Please wait and try again.',
          code: 'GEMINI_RATE_LIMIT',
        });
      }
      if (response.status === 404 || /model.*not found|not supported/i.test(providerMessage)) {
        return res.status(502).json({
          success: false,
          message: `The configured Gemini image model (${config.geminiImageModel}) is unavailable to this API key or region.`,
          code: 'GEMINI_IMAGE_MODEL_UNAVAILABLE',
        });
      }
      return res.status(response.status === 503 || response.status === 502 ? 503 : 502).json({
        success: false,
        message: providerMessage,
        code: 'GEMINI_API_ERROR',
      });
    }

    const image = findImageInResponse(payload);
    if (!image) {
      return res.status(502).json({
        success: false,
        message: 'Gemini completed the request but did not return image data.',
        code: 'GEMINI_NO_IMAGE',
      });
    }

    const bytes = Buffer.from(image.data, 'base64');
    if (!bytes.length) {
      return res.status(502).json({
        success: false,
        message: 'Gemini returned empty image data.',
        code: 'GEMINI_EMPTY_IMAGE',
      });
    }
    if (bytes.length > 15 * 1024 * 1024) {
      return res.status(502).json({
        success: false,
        message: 'Gemini generated an image that is too large to process.',
        code: 'GEMINI_IMAGE_TOO_LARGE',
      });
    }

    const mimeType = image.mimeType.startsWith('image/') ? image.mimeType : 'image/png';
    return res.json({
      success: true,
      image: `data:${mimeType};base64,${bytes.toString('base64')}`,
      provider: 'gemini',
      providerLabel: 'Google Gemini',
      model: config.geminiImageModel,
      message: 'Image generated successfully with Google Gemini.',
    });
  } catch (error) {
    const timedOut =
      error instanceof Error &&
      (error.name === 'TimeoutError' ||
        error.message.toLowerCase().includes('timed out') ||
        error.message.toLowerCase().includes('timeout'));
    console.error('Gemini image generation error:', error);
    return res.status(timedOut ? 504 : 503).json({
      success: false,
      message: timedOut
        ? 'Gemini image generation timed out. Please try again.'
        : 'Unable to reach Gemini for image generation. Please try again.',
      code: timedOut ? 'GEMINI_TIMEOUT' : 'GEMINI_UNAVAILABLE',
    });
  }
});

export default router;
