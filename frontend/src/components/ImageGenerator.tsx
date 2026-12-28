import { useState } from 'react';
import './ImageGenerator.css';

interface ImageResponse {
  success: boolean;
  image?: string;
  seed?: number;
  provider?: 'pollinations';
  providerLabel?: string;
  message?: string;
}

type Provider = 'pollinations';

const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export default function ImageGenerator() {
  const [prompt, setPrompt] = useState('');
  const [image, setImage] = useState('');
  const [seed, setSeed] = useState<number | undefined>();
  const [provider] = useState<Provider>('pollinations');
  const [providerLabel, setProviderLabel] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateImage = async (regenerate = false) => {
    if (!prompt.trim()) {
      setError('Please enter an image description.');
      return;
    }

    setLoading(true);
    setError('');
    setSeed(undefined);
    if (!regenerate) setImage('');
    if (!regenerate) setProviderLabel('');

    try {
      const response = await fetch(`${API_BASE}/api/image/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim(), provider }),
      });

      let data: ImageResponse;
      try {
        data = await response.json();
      } catch {
        throw new Error('The image server returned an unreadable response.');
      }

      if (!response.ok || !data.success || !data.image) {
        throw new Error(data.message || 'Image generation failed. Please try again.');
      }

      setImage(data.image);
      setSeed(data.seed);
      setProviderLabel(data.providerLabel || data.provider || '');
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to generate image. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!image) return;
    const link = document.createElement('a');
    link.href = image;
    link.download = `promptpro-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="image-generator">
      <div className="image-heading">
        <div className="image-kicker">AI IMAGE STUDIO</div>
        <h1><span>Imagine.</span> Create. Download.</h1>
        <p>Generate images through the secure backend image provider.</p>
      </div>

      <div className="image-layout">
        <section className="image-card prompt-card" aria-label="Image prompt">
          <label htmlFor="image-provider">Image provider</label>
          <select
            id="image-provider"
            className="provider-select"
            value={provider}
            disabled
          >
            <option value="pollinations">Pollinations</option>
          </select>
          <label htmlFor="image-prompt">Describe your image</label>
          <textarea
            id="image-prompt"
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="A glass library floating above the clouds, golden sunrise, cinematic, ultra detailed..."
            rows={7}
            maxLength={2000}
            disabled={loading}
          />
          <div className="prompt-count">{prompt.length}/2000 characters</div>

          <button
            className="generate-btn"
            onClick={() => void generateImage(false)}
            disabled={loading || !prompt.trim()}
          >
            {loading ? <><span className="spinner" />Generating...</> : 'Generate Image'}
          </button>
          {error && <div className="image-error" role="alert">⚠ {error}</div>}
        </section>

        <section className="image-card result-card" aria-live="polite">
          {loading ? (
            <div className="image-loading">
              <div className="loading-spinner" />
              <h3>Creating your image</h3>
              <p>This can take a minute. Your prompt is being transformed into artwork.</p>
            </div>
          ) : image ? (
            <div className="image-result">
              <div className="result-title-row">
                <h2>Generated artwork</h2>
                {providerLabel && <span className="provider-badge">{providerLabel}</span>}
              </div>
              <img
                src={image}
                alt={`AI generated artwork for: ${prompt}`}
                onError={() => {
                  setImage('');
                  setError('Unable to load the generated image. Please try again.');
                }}
              />
              <div className="image-actions">
                <button className="download-btn" onClick={downloadImage}>Download Image</button>
                <button
                  className="regenerate-btn"
                  onClick={() => void generateImage(true)}
                  disabled={loading}
                >
                  Regenerate Image
                </button>
              </div>
            </div>
          ) : (
            <div className="empty-result">
              <div className="empty-icon">✦</div>
              <h2>Your artwork will appear here</h2>
              <p>Enter a detailed prompt and generate your first image.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
