
export type ToolId =
  | 'exam-study-planner'
  | 'tamil-topic-explainer'
  | 'prompt-improver'
  | 'interview-partner'
  | 'hostel-food-planner'
  | 'image-generation'
  | 'full-stack-ai'
  | 'generative-ai'
  | 'data-science'
  | 'data-analytics'
  | 'digital-marketing'
  | 'business-analytics';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  model?: string;
  isError?: boolean;
}

export interface HealthStatus {
  status: string;
  service: string;
  geminiConfigured: boolean;
  model: string;
  timestamp: string;
}

export interface ToolRunResponse<T = Record<string, unknown>> {
  toolId: ToolId;
  data: T | null;
  rawText?: string;
  model: string;
  provider: string;
  timestamp: string;
}

export interface HistoryItem {
  id: string;
  type: 'chat' | 'tool';
  toolId?: ToolId;
  title: string;
  summary: string;
  payload: unknown;
  createdAt: string;
  userId?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  provider: 'firebase' | 'local';
  createdAt: string;
}

/* Tool-specific structured output shapes */

export interface ExamStudyOutput {
  overview: string;
  daysRemaining?: string;
  dailyTimetable: Array<{
    timeSlot: string;
    activity: string;
    focus: string;
    breakNote?: string;
  }>;
  subjectWiseSchedule: Array<{
    subject: string;
    allocatedHoursPerWeek: string;
    priority: string;
    focusAreas: string;
  }>;
  chapterCompletionPlan: Array<{
    phase: string;
    target: string;
    milestones: string;
  }>;
  revisionSchedule: Array<{
    when: string;
    method: string;
    details: string;
  }>;
  practiceSessions: string[];
  examTips: string[];
}

export interface TamilTopicOutput {
  title: string;
  language: string;
  simpleExplanation: string;
  stepByStepBreakdown: Array<{
    step: number;
    heading: string;
    explanation: string;
  }>;
  realLifeExamples: Array<{
    title: string;
    description: string;
  }>;
  importantPoints: string[];
  shortSummary: string;
  practiceQuestions: Array<{
    question: string;
    hint: string;
  }>;
}

export interface PromptImproverOutput {
  weakScore?: number;
  strongScore?: number;
  weakPromptAnalysis: {
    summary: string;
    issues: string[];
  };
  improvedStrongPrompt: string;
  explanationOfImprovements: Array<{
    change: string;
    whyItHelps: string;
  }>;
  exampleExpectedOutput: string;
  quickTips?: string[];
}

export interface InterviewPartnerOutput {
  roleOverview: string;
  interviewQuestions: Array<{
    question: string;
    category: string;
    whatTheyLookFor: string;
    sampleAnswer: string;
  }>;
  practiceQuestions: Array<{
    question: string;
    angle: string;
  }>;
  answerImprovementSuggestions: Array<{
    commonMistake: string;
    betterApproach: string;
  }>;
  preparationTips: string[];
}

export interface HostelMeal {
  name: string;
  items: string[];
  costInr: number;
  nutritionHighlights: string;
  quickPrep: string;
}

export interface HostelFoodOutput {
  summary: string;
  totalEstimatedCostInr: number;
  budgetRemainingInr: number;
  meals: {
    breakfast: HostelMeal;
    lunch: HostelMeal;
    eveningSnacks: HostelMeal;
    dinner: HostelMeal;
  };
  budgetBreakdown: Array<{
    category: string;
    amountInr: number;
    percentage: number;
    notes: string;
  }>;
  nutritiousSuggestions: string[];
  preparationTips: string[];
}

/* Image Generation Types */

export type ImageProvider = 'gemini' | 'free';

export interface ImageGenerationRequest {
  prompt: string;
  provider: ImageProvider;
}

export interface ImageGenerationResponse {
  success: boolean;
  image?: string;
  provider?: ImageProvider;
  message?: string;
  timestamp?: string;
}

export interface GeneratedImage {
  id: string;
  prompt: string;
  imageUrl: string;
  provider: ImageProvider;
  createdAt: string;
}
