import { Router } from 'express';
import { z } from 'zod';
import { generateChatResponse, GeminiConfigError, GeminiApiError } from '../services/gemini.js';

export const chatRouter = Router();

const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().trim().min(1).max(8000),
});

const chatRequestSchema = z.object({
  messages: z.array(messageSchema).min(1).max(40),
});

chatRouter.post('/', async (req, res) => {
  const parsed = chatRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: 'Invalid chat request payload.',
      details: parsed.error.flatten(),
    });
    return;
  }

  try {
    const result = await generateChatResponse(parsed.data.messages);
    res.json({
      reply: result.text,
      model: result.model,
      provider: 'Google Gemini AI',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    if (error instanceof GeminiConfigError || error instanceof GeminiApiError) {
      res.status(error.statusCode).json({
        error: error.message,
        code: error.code,
      });
      return;
    }
    console.error('[chatRouter] Unexpected error:', error);
    res.status(500).json({
      error: 'An unexpected error occurred while generating the AI response.',
    });
  }
});
