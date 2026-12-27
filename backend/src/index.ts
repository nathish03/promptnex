
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { config } from './config.js';

import { healthRouter } from './routes/health.js';
import { chatRouter } from './routes/chat.js';
import { toolsRouter } from './routes/tools.js';
import imageRoutes from './routes/image.js';

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || config.corsOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(
        new Error(`Origin ${origin} is not allowed by CORS policy.`)
      );
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '25mb' }));

const apiLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.rateLimitMax,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: 'Too many AI requests in a short window. Please pause briefly and try again.',
    code: 'RATE_LIMITED',
  },
});

// Existing APIs
app.use('/api/health', healthRouter);
app.use('/api/chat', apiLimiter, chatRouter);
app.use('/api/tools', apiLimiter, toolsRouter);

// Image Generator API
app.use('/api/image', apiLimiter, imageRoutes);

app.get('/', (_req, res) => {
  res.json({
    name: 'PromptPro API',
    tagline: 'Gen AI with Prompts – Better Prompts, Better Answers.',
    health: '/api/health',
    image: '/api/image/generate',
  });
});

app.use((_req, res) => {
  res.status(404).json({
    error: 'API endpoint not found.',
  });
});

app.listen(config.port, () => {
  console.log(
    `\n🚀 PromptPro API running at http://localhost:${config.port}`
  );

  console.log(
    `   Gemini AI: ${
      config.isGeminiConfigured
        ? `Configured (${config.geminiModel})`
        : 'NOT CONFIGURED — set GEMINI_API_KEY in backend/.env'
    }`
  );

  console.log('   Image Generator: /api/image/generate\n');
});
