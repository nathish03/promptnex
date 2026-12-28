
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({
  path: path.resolve(__dirname, '..', '.env'),
});

const rawKey = (process.env.GEMINI_API_KEY || '').trim();

export const config = {
  port: Number(process.env.PORT) || 5000,

  corsOrigins: (
    process.env.CORS_ORIGIN ||
    'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174'
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),

  geminiApiKey: rawKey,

  geminiModel: (
    process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
  ).trim(),

  imageProvider: (process.env.IMAGE_PROVIDER || 'pollinations').trim(),

  pollinationsApiUrl: (
    process.env.POLLINATIONS_API_URL || 'https://image.pollinations.ai/prompt'
  ).trim(),

  pollinationsApiKey: (process.env.POLLINATIONS_API_KEY || '').trim(),

  isGeminiConfigured:
    rawKey.length > 10 && !rawKey.includes('your_'),

  rateLimitWindowMs:
    Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,

  rateLimitMax:
    Number(process.env.RATE_LIMIT_MAX) || 30,
};
