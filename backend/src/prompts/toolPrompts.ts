import { z } from 'zod';

export const examPlannerSchema = z.object({
  examDate: z.string().min(1, 'Exam date is required'),
  subjects: z.string().min(2, 'Please enter at least one subject'),
  chapters: z.union([z.number(), z.string()]).transform((v) => String(v).trim()).refine((v) => v.length > 0, 'Number of chapters is required'),
  hoursPerDay: z.union([z.number(), z.string()]).transform((v) => Number(v)).refine((v) => Number.isFinite(v) && v >= 0.5 && v <= 18, 'Hours per day must be between 0.5 and 18'),
  preferredTime: z.string().min(1, 'Preferred study time is required'),
});

export const tamilExplainerSchema = z.object({
  topic: z.string().min(2, 'Topic name is required'),
  subject: z.string().min(2, 'Subject is required'),
  educationLevel: z.string().min(2, 'Education level is required'),
  language: z.enum(['Tamil', 'English', 'Tanglish']),
});

export const promptImproverSchema = z.object({
  originalPrompt: z.string().min(3, 'Original prompt is required'),
  intendedTask: z.string().min(3, 'Intended AI task is required'),
});

export const interviewPartnerSchema = z.object({
  jobRole: z.string().min(2, 'Job role is required'),
  experienceLevel: z.string().min(2, 'Experience level is required'),
  interviewType: z.string().min(2, 'Interview type is required'),
  language: z.string().min(2, 'Preferred language is required'),
});

export const hostelFoodSchema = z.object({
  dailyBudget: z.union([z.number(), z.string()]).transform((v) => Number(v)).refine((v) => Number.isFinite(v) && v >= 30 && v <= 2000, 'Daily budget must be between ₹30 and ₹2000'),
  foodPreferences: z.string().min(2, 'Food preference is required'),
  dietaryRestrictions: z.string().optional().default('None'),
  cookingFacilities: z.string().min(2, 'Available cooking facilities are required'),
});

export const aiCategorySchema = z.object({
  goal: z.string().min(3, 'Goal is required'),
  details: z.string().min(3, 'Details are required'),
  audience: z.string().min(2, 'Audience is required'),
  language: z.enum(['Tamil', 'English']),
});

export type ToolId =
  | 'exam-study-planner'
  | 'tamil-topic-explainer'
  | 'prompt-improver'
  | 'interview-partner'
  | 'hostel-food-planner'
  | 'full-stack-ai'
  | 'generative-ai'
  | 'data-science'
  | 'data-analytics'
  | 'digital-marketing'
  | 'business-analytics';

export interface ToolPromptBundle {
  systemInstruction: string;
  userPrompt: string;
}

export function buildAiCategoryPrompt(
  category: string,
  input: z.infer<typeof aiCategorySchema>
): ToolPromptBundle {
  const languageRule =
    input.language === 'Tamil'
      ? 'Write the complete response in clear, natural Tamil script.'
      : 'Write the complete response in clear English.';
  return {
    systemInstruction: `You are an expert ${category} advisor. ${languageRule} Return ONLY valid JSON. No markdown fences.`,
    userPrompt: `Category: ${category}
Goal: ${input.goal}
Details / requirements: ${input.details}
Target audience: ${input.audience}

Produce practical, actionable guidance tailored to this category and audience. Return a JSON object with these fields:
{
  "title": "A concise response title",
  "summary": "A brief overview",
  "recommendations": ["Actionable recommendation"],
  "implementationPlan": ["Concrete step"],
  "deliverables": ["Expected deliverable"],
  "risks": ["Relevant risk or limitation"],
  "nextSteps": ["Immediate next action"]
}`,
  };
}

export function buildExamPlannerPrompt(input: z.infer<typeof examPlannerSchema>): ToolPromptBundle {
  const today = new Date().toISOString().split('T')[0];
  return {
    systemInstruction: `You are an expert academic coach and study strategist. Return ONLY valid JSON matching the exact schema requested. No markdown fences, no commentary outside JSON.`,
    userPrompt: `Create a realistic, motivating, and actionable exam study plan.

Today's Date: ${today}
Exam Date: ${input.examDate}
Subjects: ${input.subjects}
Total Chapters / Chapters per Subject: ${input.chapters}
Available Study Hours Per Day: ${input.hoursPerDay}
Preferred Study Time: ${input.preferredTime}

Return a JSON object with this exact shape:
{
  "overview": "Short summary noting days remaining, total study hours, and strategy.",
  "daysRemaining": "e.g., 18 days",
  "dailyTimetable": [
    { "timeSlot": "6:00 AM - 7:30 AM", "activity": "Concept learning", "focus": "Core difficult chapters", "breakNote": "10 min walk/hydration" }
  ],
  "subjectWiseSchedule": [
    { "subject": "Subject name", "allocatedHoursPerWeek": "6 hrs", "priority": "High | Medium | Low", "focusAreas": "Key topics and approach" }
  ],
  "chapterCompletionPlan": [
    { "phase": "Days 1-5", "target": "Chapters to complete", "milestones": "What must be finished" }
  ],
  "revisionSchedule": [
    { "when": "End of Week 1", "method": "Active recall / flashcards / summary sheets", "details": "How to revise" }
  ],
  "practiceSessions": [
    "Specific mock test, past paper, or timed quiz suggestion"
  ],
  "examTips": [
    "Practical, memorable exam preparation tip"
  ]
}`,
  };
}

export function buildTamilExplainerPrompt(input: z.infer<typeof tamilExplainerSchema>): ToolPromptBundle {
  const langRule =
    input.language === 'Tamil'
      ? 'Write ALL explanations, examples, points, summary, and practice questions in clear, simple, natural Tamil script (தமிழ்). Keep essential technical keywords in English inside parentheses when helpful.'
      : input.language === 'Tanglish'
      ? 'Write in friendly, natural Tanglish (Tamil words written in English letters mixed smoothly with simple English technical terms), like a helpful senior student explaining to a friend.'
      : 'Write in crisp, beginner-friendly simple English with clear analogies.';

  return {
    systemInstruction: `You are a beloved teacher known for making hard topics effortless to understand. ${langRule} Return ONLY valid JSON matching the exact schema requested. No markdown fences outside JSON.`,
    userPrompt: `Explain this topic clearly for a student.

Topic Name: ${input.topic}
Subject: ${input.subject}
Education Level: ${input.educationLevel}
Output Language: ${input.language}

Return a JSON object with this exact shape:
{
  "title": "Friendly title for the topic",
  "language": "${input.language}",
  "simpleExplanation": "A warm, jargon-free 3-5 sentence explanation anyone at this level can grasp immediately.",
  "stepByStepBreakdown": [
    { "step": 1, "heading": "Short step title", "explanation": "Clear explanation of this step." }
  ],
  "realLifeExamples": [
    { "title": "Everyday example name", "description": "How it connects directly to the topic." }
  ],
  "importantPoints": [
    "Key takeaway or exam-worthy point"
  ],
  "shortSummary": "A crisp 2-3 sentence recap to remember quickly.",
  "practiceQuestions": [
    { "question": "Practice question to test understanding", "hint": "Short helpful hint or answer idea" }
  ]
}`,
  };
}

export function buildPromptImproverPrompt(input: z.infer<typeof promptImproverSchema>): ToolPromptBundle {
  return {
    systemInstruction: `You are a world-class prompt engineer who transforms weak, vague prompts into crystal-clear, high-performing prompts for Google Gemini and modern LLMs. Return ONLY valid JSON matching the exact schema requested.`,
    userPrompt: `Analyze and upgrade this user prompt.

Original User Prompt:
"${input.originalPrompt}"

Intended AI Task:
"${input.intendedTask}"

Return a JSON object with this exact shape:
{
  "weakScore": 35,
  "strongScore": 94,
  "weakPromptAnalysis": {
    "summary": "Brief diagnosis of why the original prompt underperforms.",
    "issues": [
      "Specific weakness (e.g., Missing target audience, vague output format, no constraints)"
    ]
  },
  "improvedStrongPrompt": "A complete, ready-to-copy, structured strong prompt using role, context, task, constraints, and desired output format.",
  "explanationOfImprovements": [
    { "change": "What was added or improved", "whyItHelps": "Why Gemini gives a much better answer because of it" }
  ],
  "exampleExpectedOutput": "A realistic, well-formatted sample excerpt showing the higher quality output the improved prompt produces.",
  "quickTips": [
    "Short reusable prompting tip"
  ]
}`,
  };
}

export function buildInterviewPartnerPrompt(input: z.infer<typeof interviewPartnerSchema>): ToolPromptBundle {
  return {
    systemInstruction: `You are a senior hiring manager and supportive interview coach. Tailor all content in ${input.language}. Return ONLY valid JSON matching the exact schema requested.`,
    userPrompt: `Build a complete interview preparation pack for this candidate.

Job Role: ${input.jobRole}
Experience Level: ${input.experienceLevel}
Interview Type: ${input.interviewType}
Preferred Language: ${input.language}

Return a JSON object with this exact shape:
{
  "roleOverview": "Short overview of what interviewers evaluate most for this role and level.",
  "interviewQuestions": [
    {
      "question": "Realistic interview question",
      "category": "Technical | Behavioral | Situational | System Design | HR",
      "whatTheyLookFor": "Brief note on what a strong answer signals",
      "sampleAnswer": "A strong, structured sample answer (use STAR format for behavioral questions)."
    }
  ],
  "practiceQuestions": [
    {
      "question": "Self-practice question for the candidate to answer aloud",
      "angle": "Hint on how to approach answering this question"
    }
  ],
  "answerImprovementSuggestions": [
    {
      "commonMistake": "Frequent mistake candidates make",
      "betterApproach": "How to upgrade the answer to stand out"
    }
  ],
  "preparationTips": [
    "Actionable tip tailored to this role, level, and interview type"
  ]
}`,
  };
}

export function buildHostelFoodPrompt(input: z.infer<typeof hostelFoodSchema>): ToolPromptBundle {
  return {
    systemInstruction: `You are a practical Indian student nutritionist who specializes in tasty, nutritious, ultra-affordable hostel meals using realistic Indian prices in INR (₹). Return ONLY valid JSON matching the exact schema requested.`,
    userPrompt: `Design a healthy, realistic daily hostel meal plan strictly within the student's budget.

Daily Food Budget: ₹${input.dailyBudget} INR
Food Preferences: ${input.foodPreferences}
Dietary Restrictions: ${input.dietaryRestrictions || 'None'}
Available Hostel Cooking Facilities: ${input.cookingFacilities}

Make sure the sum of all meal costs is less than or equal to ₹${input.dailyBudget}!

Return a JSON object with this exact shape:
{
  "summary": "Brief motivating overview of how this plan hits nutrition and budget goals.",
  "totalEstimatedCostInr": ${Math.max(30, Math.round(input.dailyBudget * 0.95))},
  "budgetRemainingInr": ${Math.max(0, Math.round(input.dailyBudget * 0.05))},
  "meals": {
    "breakfast": { "name": "Meal name", "items": ["item 1", "item 2"], "costInr": 30, "nutritionHighlights": "Protein, fiber, energy info", "quickPrep": "How to make/source with the listed facilities" },
    "lunch": { "name": "Meal name", "items": ["item 1", "item 2"], "costInr": 50, "nutritionHighlights": "Nutrition highlights", "quickPrep": "Preparation or smart mess tip" },
    "eveningSnacks": { "name": "Snack name", "items": ["item 1"], "costInr": 15, "nutritionHighlights": "Nutrition highlights", "quickPrep": "Quick prep note" },
    "dinner": { "name": "Meal name", "items": ["item 1", "item 2"], "costInr": 45, "nutritionHighlights": "Nutrition highlights", "quickPrep": "Preparation tip" }
  },
  "budgetBreakdown": [
    { "category": "Breakfast / Lunch / Snacks / Dinner / Bulk Staples", "amountInr": 30, "percentage": 22, "notes": "Money-saving note" }
  ],
  "nutritiousSuggestions": [
    "High-protein or micronutrient-rich budget food swap popular in India"
  ],
  "preparationTips": [
    "Hostel-friendly hygiene, storage, or bulk-buying tip"
  ]
}`,
  };
}
