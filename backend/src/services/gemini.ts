import { GoogleGenAI } from '@google/genai';
import { config } from '../config.js';

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export class GeminiConfigError extends Error {
  statusCode = 503;
  code = 'GEMINI_NOT_CONFIGURED';
  constructor() {
    super(
      'Google Gemini API key is not configured yet. Add GEMINI_API_KEY to backend/.env and restart the server to generate live AI responses.'
    );
    this.name = 'GeminiConfigError';
  }
}

export class GeminiApiError extends Error {
  statusCode: number;
  code = 'GEMINI_API_ERROR';
  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = 'GeminiApiError';
    this.statusCode = statusCode;
  }
}

let client: GoogleGenAI | null = null;

function getClient(): GoogleGenAI {
  if (!config.isGeminiConfigured) {
    throw new GeminiConfigError();
  }
  if (!client) {
    client = new GoogleGenAI({ apiKey: config.geminiApiKey });
  }
  return client;
}

function normalizeGeminiError(error: unknown): never {
  if (error instanceof GeminiConfigError || error instanceof GeminiApiError) {
    throw error;
  }
  const err = error as { status?: number; message?: string };
  const msg = err?.message || 'Failed to get a response from Google Gemini AI.';

  if (msg.includes('API_KEY_INVALID') || msg.toLowerCase().includes('api key')) {
    throw new GeminiApiError(
      'Your Google Gemini API key appears to be invalid. Please verify GEMINI_API_KEY in backend/.env.',
      401
    );
  }
  if (err?.status === 429 || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('rate limit')) {
    throw new GeminiApiError(
      'Gemini API rate limit or quota reached. Please wait a moment and try again.',
      429
    );
  }
  throw new GeminiApiError(`Gemini AI error: ${msg}`, 502);
}

const DEFAULT_CHAT_SYSTEM_PROMPT = `You are PromptNax AI, a smart, friendly, and practical AI assistant powered by Google Gemini.
Your tagline is "Gen AI with Prompts – Better Prompts, Better Answers."

Guidelines:
- Give clear, accurate, well-structured answers using clean Markdown (headings, bullet points, bold terms, tables, and fenced code blocks where helpful).
- When the user asks for something in Tamil, respond in natural, easy-to-understand Tamil script (தமிழ்), keeping essential technical terms in English inside parentheses when helpful.
- When the user asks for something in Tanglish (or writes Tamil using English letters), respond strictly in Tanglish (Tamil words written ONLY in English/Latin letters mixed smoothly with simple English terms—do NOT use Tamil script).
- When asked to improve a prompt, show the weak points, give a stronger ready-to-copy prompt, and briefly explain why it works better.
- Keep answers concise, actionable, and easy to read.`;

export async function generateChatResponse(
  messages: ChatTurn[],
  customSystemPrompt?: string
): Promise<{ text: string; model: string }> {
  const ai = getClient();

  const contents = messages.map((turn) => ({
    role: turn.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: turn.content }],
  }));

  try {
    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents,
      config: {
        systemInstruction: customSystemPrompt || DEFAULT_CHAT_SYSTEM_PROMPT,
        temperature: 0.7,
        maxOutputTokens: 2048,
      },
    });

    const text = response.text?.trim();
    if (!text) {
      throw new GeminiApiError('Gemini returned an empty response. Please try rephrasing your prompt.', 502);
    }

    return { text, model: config.geminiModel };
  } catch (error) {
    normalizeGeminiError(error);
  }
}

export async function generateToolJson<T = Record<string, unknown>>(
  systemInstruction: string,
  userPrompt: string
): Promise<{ data: T | null; rawText: string; model: string }> {
  const ai = getClient();

  try {
    const response = await ai.models.generateContent({
      model: config.geminiModel,
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.6,
        maxOutputTokens: 3500,
      },
    });

    const rawText = response.text?.trim() || '';
    if (!rawText) {
      throw new GeminiApiError('Gemini returned an empty response. Please try again.', 502);
    }

    // Attempt to parse clean JSON (stripping accidental markdown fences if any)
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/i, '')
      .trim();

    try {
      const parsed = JSON.parse(cleaned) as T;
      return { data: parsed, rawText, model: config.geminiModel };
    } catch {
      return { data: null, rawText, model: config.geminiModel };
    }
  } catch (error) {
    normalizeGeminiError(error);
  }
}
