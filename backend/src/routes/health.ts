import { Router } from 'express';
import { config } from '../config.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'PromptPro API',
    geminiConfigured: config.isGeminiConfigured,
    model: config.geminiModel,
    timestamp: new Date().toISOString(),
  });
});
