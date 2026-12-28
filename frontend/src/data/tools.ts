
import type { LucideIcon } from 'lucide-react';

import {
  Briefcase,
  CalendarClock,
  Languages,
  Sparkles,
  Utensils,
  Image,
} from 'lucide-react';

import type { ToolId } from '../types';
import { AI_CATEGORIES } from './categories';

export const AI_CATEGORY_IDS: ToolId[] = AI_CATEGORIES.map(
  (category) => category.id
);

export const isAiCategoryId = (
  id: string | undefined
): id is ToolId =>
  !!id && AI_CATEGORY_IDS.includes(id as ToolId);

export interface ToolMeta {
  id: ToolId;
  shortTitle: string;
  title: string;
  category: string;
  description: string;
  icon: LucideIcon;
  gradient: string;
  accentText: string;
  borderGlow: string;
  highlights: string[];
  badge: string;
}

export const AI_TOOLS: ToolMeta[] = [
  {
    id: 'exam-study-planner',
    shortTitle: 'Exam Study Planner',
    title: 'My Exam Study Planner',
    category: 'Academics',
    badge: 'Smart Schedule',
    description:
      'Turn your exam date, subjects, chapters, and daily hours into a personalized timetable with revision blocks and practice goals.',
    icon: CalendarClock,
    gradient: 'from-violet-600/25 via-indigo-600/15 to-blue-600/25',
    accentText: 'text-violet-300',
    borderGlow: 'hover:border-violet-400/50',
    highlights: ['Daily Timetable', 'Subject Priority', 'Revision & Mock Plan'],
  },
  {
    id: 'tamil-topic-explainer',
    shortTitle: 'Tamil Topic Explainer',
    title: 'Explain a Hard Topic in Simple Tamil',
    category: 'Learning',
    badge: 'Tamil • English • Tanglish',
    description:
      'Break down complex science, coding, or college concepts into simple Tamil, English, or Tanglish with real-life examples.',
    icon: Languages,
    gradient: 'from-cyan-500/20 via-blue-600/15 to-indigo-600/25',
    accentText: 'text-cyan-300',
    borderGlow: 'hover:border-cyan-400/50',
    highlights: ['Step-by-Step Guide', 'Real-Life Analogies', 'Practice Questions'],
  },
  {
    id: 'prompt-improver',
    shortTitle: 'Prompt Improver',
    title: 'Weak Prompt vs Strong Prompt',
    category: 'Prompt Engineering',
    badge: 'Most Popular',
    description:
      'Paste any rough idea and let Gemini diagnose weak spots, engineer a high-performing prompt, and show the improved output.',
    icon: Sparkles,
    gradient: 'from-fuchsia-600/25 via-purple-600/15 to-blue-500/25',
    accentText: 'text-fuchsia-300',
    borderGlow: 'hover:border-fuchsia-400/50',
    highlights: ['Weakness Analysis', 'Score Comparison', 'One-Click Copy'],
  },
  {
    id: 'interview-partner',
    shortTitle: 'Interview Partner',
    title: 'My Interview Practice Partner',
    category: 'Career',
    badge: 'Mock Coach',
    description:
      'Get role-specific interview questions, STAR-style sample answers, self-practice prompts, and actionable improvement tips.',
    icon: Briefcase,
    gradient: 'from-blue-600/25 via-sky-500/15 to-indigo-600/25',
    accentText: 'text-sky-300',
    borderGlow: 'hover:border-sky-400/50',
    highlights: ['Role Questions', 'Sample Answers', 'Answer Upgrades'],
  },
  {
    id: 'hostel-food-planner',
    shortTitle: 'Hostel Food Planner',
    title: 'Healthy Hostel Food Planner on a Small Budget',
    category: 'Lifestyle',
    badge: 'INR Budget',
    description:
      'Build a nutritious daily hostel meal plan across breakfast, lunch, snacks, and dinner while staying strictly within your ₹ budget.',
    icon: Utensils,
    gradient: 'from-emerald-500/20 via-teal-500/15 to-blue-600/20',
    accentText: 'text-emerald-300',
    borderGlow: 'hover:border-emerald-400/50',
    highlights: ['₹ Cost Breakdown', 'Balanced Nutrition', 'Hostel-Friendly Prep'],
  },

  // NEW TOOL: AI IMAGE GENERATION
  {
    id: 'image-generation',
    shortTitle: 'AI Image Generator',
    title: 'Create Images Using AI',
    category: 'Image Generation',
    badge: 'Gemini + Free AI',
    description:
      'Generate creative images from text prompts using Gemini AI or a free image generation service. Preview and download your images.',
    icon: Image,
    gradient: 'from-pink-600/25 via-purple-600/15 to-indigo-600/25',
    accentText: 'text-pink-300',
    borderGlow: 'hover:border-pink-400/50',
    highlights: [
      'Gemini AI Generation',
      'Free Image Generation',
      'Image Preview & Download',
    ],
  },
];

export const SUGGESTED_PROMPTS = [
  'Help me prepare for my exams.',
  'Explain Python in simple Tamil.',
  'Improve my AI prompt.',
  'Prepare me for an interview.',
  'Create a beautiful futuristic city image.',
];

export function getToolById(
  id: string | undefined
): ToolMeta | undefined {
  return AI_TOOLS.find((t) => t.id === id);
}
