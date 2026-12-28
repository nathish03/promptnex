import { Router } from 'express';
import {
  buildExamPlannerPrompt,
  buildHostelFoodPrompt,
  buildInterviewPartnerPrompt,
  buildPromptImproverPrompt,
  buildTamilExplainerPrompt,
  examPlannerSchema,
  hostelFoodSchema,
  interviewPartnerSchema,
  promptImproverSchema,
  tamilExplainerSchema,
  aiCategorySchema,
  buildAiCategoryPrompt,
  type ToolId,
  type ToolPromptBundle,
} from '../prompts/toolPrompts.js';
import { generateToolJson, GeminiApiError, GeminiConfigError } from '../services/gemini.js';

export const toolsRouter = Router();

function buildBundle(
  toolId: ToolId,
  body: unknown
): { bundle: ToolPromptBundle } | { error: string; details: unknown } {
  switch (toolId) {
    case 'exam-study-planner': {
      const parsed = examPlannerSchema.safeParse(body);
      if (!parsed.success) return { error: 'Please complete all exam planner fields correctly.', details: parsed.error.flatten() };
      return { bundle: buildExamPlannerPrompt(parsed.data) };
    }
    case 'tamil-topic-explainer': {
      const parsed = tamilExplainerSchema.safeParse(body);
      if (!parsed.success) return { error: 'Please provide topic, subject, level, and language.', details: parsed.error.flatten() };
      return { bundle: buildTamilExplainerPrompt(parsed.data) };
    }
    case 'prompt-improver': {
      const parsed = promptImproverSchema.safeParse(body);
      if (!parsed.success) return { error: 'Please enter both your original prompt and intended task.', details: parsed.error.flatten() };
      return { bundle: buildPromptImproverPrompt(parsed.data) };
    }
    case 'interview-partner': {
      const parsed = interviewPartnerSchema.safeParse(body);
      if (!parsed.success) return { error: 'Please fill in job role, experience level, interview type, and language.', details: parsed.error.flatten() };
      return { bundle: buildInterviewPartnerPrompt(parsed.data) };
    }
    case 'hostel-food-planner': {
      const parsed = hostelFoodSchema.safeParse(body);
      if (!parsed.success) return { error: 'Please enter a valid INR budget, food preferences, and hostel facilities.', details: parsed.error.flatten() };
      return { bundle: buildHostelFoodPrompt(parsed.data) };
    }
    case 'full-stack-ai':
    case 'generative-ai':
    case 'data-science':
    case 'data-analytics':
    case 'digital-marketing':
    case 'business-analytics': {
      const parsed = aiCategorySchema.safeParse(body);
      if (!parsed.success) return { error: 'Please complete the goal, details, audience, and language fields.', details: parsed.error.flatten() };
      const labels: Record<string, string> = {
        'full-stack-ai': 'Full Stack AI',
        'generative-ai': 'Generative AI',
        'data-science': 'Data Science',
        'data-analytics': 'Data Analytics',
        'digital-marketing': 'Digital Marketing',
        'business-analytics': 'Business Analytics',
      };
      return { bundle: buildAiCategoryPrompt(labels[toolId], parsed.data) };
    }
  }
}

const VALID_TOOLS = new Set<ToolId>([
  'exam-study-planner',
  'tamil-topic-explainer',
  'prompt-improver',
  'interview-partner',
  'hostel-food-planner',
  'full-stack-ai',
  'generative-ai',
  'data-science',
  'data-analytics',
  'digital-marketing',
  'business-analytics',
]);

toolsRouter.post('/:toolId', async (req, res) => {
  const toolId = req.params.toolId as ToolId;
  if (!VALID_TOOLS.has(toolId)) {
    res.status(404).json({ error: `Unknown AI tool: ${toolId}` });
    return;
  }

  const built = buildBundle(toolId, req.body);
  if ('error' in built) {
    res.status(400).json({ error: built.error, details: built.details });
    return;
  }

  try {
    const result = await generateToolJson(
      built.bundle.systemInstruction,
      built.bundle.userPrompt
    );
    res.json({
      toolId,
      data: result.data,
      rawText: result.data ? undefined : result.rawText,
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
    console.error(`[toolsRouter:${toolId}] Unexpected error:`, error);
    res.status(500).json({
      error: 'An unexpected error occurred while running this AI tool.',
    });
  }
});
