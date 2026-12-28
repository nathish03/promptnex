
import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Copy,
  Download,
  RefreshCw,
  Sparkles,
  Wand2,
} from 'lucide-react';

import { getToolById } from '../data/tools';
import { runAiTool } from '../lib/api';
import { saveHistoryItem } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import { ToolOutputView } from '../components/ToolOutputView';
import ImageGenerator from '../components/ImageGenerator';

import type { ToolId, ToolRunResponse } from '../types';

type FormState = Record<string, string>;

const DEFAULT_DATE = () => {
  const d = new Date();
  d.setDate(d.getDate() + 21);
  return d.toISOString().split('T')[0];
};

const INITIAL_FORMS: Record<ToolId, FormState> = {
  'exam-study-planner': {
    examDate: DEFAULT_DATE(),
    subjects: '',
    chapters: '',
    hoursPerDay: '4',
    preferredTime: 'Morning (6 AM - 10 AM)',
  },

  'tamil-topic-explainer': {
    topic: '',
    subject: '',
    educationLevel: 'College / Undergraduate',
    language: 'Tamil',
  },

  'prompt-improver': {
    originalPrompt: '',
    intendedTask: '',
  },

  'interview-partner': {
    jobRole: '',
    experienceLevel: 'Fresher / Entry-Level',
    interviewType: 'Technical + Behavioral',
    language: 'English',
  },

  'hostel-food-planner': {
    dailyBudget: '150',
    foodPreferences: 'Vegetarian',
    dietaryRestrictions: 'None',
    cookingFacilities: 'Electric Kettle Only',
  },

  'image-generation': {
    prompt: '',
  },
  'full-stack-ai': { goal: '', details: '', audience: '', language: 'English' },
  'generative-ai': { goal: '', details: '', audience: '', language: 'English' },
  'data-science': { goal: '', details: '', audience: '', language: 'English' },
  'data-analytics': { goal: '', details: '', audience: '', language: 'English' },
  'digital-marketing': { goal: '', details: '', audience: '', language: 'English' },
  'business-analytics': { goal: '', details: '', audience: '', language: 'English' },
};

const SAMPLE_FORMS: Record<ToolId, FormState> = {
  'exam-study-planner': {
    examDate: DEFAULT_DATE(),
    subjects: 'Data Structures, DBMS, Operating Systems, Computer Networks',
    chapters: '5 chapters per subject (20 total)',
    hoursPerDay: '5',
    preferredTime: 'Morning (6 AM - 10 AM) + Evening Revision',
  },

  'tamil-topic-explainer': {
    topic: 'Recursion in Python',
    subject: 'Computer Science / Programming',
    educationLevel: 'College / Undergraduate',
    language: 'Tamil',
  },

  'prompt-improver': {
    originalPrompt: 'Write a resume summary for me.',
    intendedTask:
      'Generate an ATS-friendly resume summary for a fresher React & Node.js developer applying to product startups.',
  },

  'interview-partner': {
    jobRole: 'Full-Stack Web Developer (React & Node.js)',
    experienceLevel: 'Fresher / Entry-Level',
    interviewType: 'Technical + Behavioral',
    language: 'English',
  },

  'hostel-food-planner': {
    dailyBudget: '140',
    foodPreferences: 'Eggetarian (Veg + Eggs)',
    dietaryRestrictions: 'No peanuts',
    cookingFacilities: 'Electric Kettle + Hostel Mess',
  },

  'image-generation': {
    prompt:
      'A beautiful futuristic city with flying cars and cinematic lighting',
  },
  'full-stack-ai': { goal: 'Build an AI customer support assistant', details: 'React, Node.js, Gemini API, authentication', audience: 'Product teams', language: 'English' },
  'generative-ai': { goal: 'Create a product launch campaign', details: 'Social posts, email sequence, landing headline', audience: 'Startup professionals', language: 'English' },
  'data-science': { goal: 'Predict customer churn', details: 'Customer transactions and support history', audience: 'Analytics team', language: 'English' },
  'data-analytics': { goal: 'Understand declining regional sales', details: 'Sales, region, product and marketing spend', audience: 'Sales leaders', language: 'English' },
  'digital-marketing': { goal: 'Increase qualified leads', details: 'LinkedIn, search ads and webinars', audience: 'Mid-market leaders', language: 'English' },
  'business-analytics': { goal: 'Decide whether to expand regionally', details: 'Market size, unit economics and demand forecast', audience: 'Executives', language: 'English' },
};

const inputCls =
  'w-full rounded-xl bg-[#070c21]/90 border border-indigo-200/18 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20 transition';

const labelCls =
  'block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5';

export const ToolDetailPage: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>();
  const { user } = useAuth();
  const tool = getToolById(toolId);

  const validToolId = (tool?.id ?? 'exam-study-planner') as ToolId;

  const [formValues, setFormValues] =
    useState<Record<ToolId, FormState>>(INITIAL_FORMS);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ToolRunResponse | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const form = useMemo(
    () => formValues[validToolId],
    [formValues, validToolId]
  );

  if (!tool) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-extrabold text-white">
          Tool Not Found
        </h1>

        <p className="text-slate-400">
          The AI tool you requested does not exist.
        </p>

        <Link
          to="/tools"
          className="gradient-btn inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to AI Tools
        </Link>
      </div>
    );
  }

  // IMAGE GENERATION TOOL
  // This tool uses its own component.
  if (tool.id === 'image-generation') {
    return <ImageGenerator />;
  }

  const Icon = tool.icon;

  const updateField = (key: string, value: string) => {
    setFormValues((prev) => ({
      ...prev,
      [tool.id]: {
        ...prev[tool.id],
        [key]: value,
      },
    }));
  };

  const handleFillSample = () => {
    setFormValues((prev) => ({
      ...prev,
      [tool.id]: { ...SAMPLE_FORMS[tool.id] },
    }));

    setError(null);
  };

  const validate = (): string | null => {
    switch (tool.id) {
      case 'exam-study-planner':
        if (!form.examDate) return 'Please choose your exam date.';
        if (!form.subjects.trim()) return 'Please enter your subject names.';
        if (!form.chapters.trim()) return 'Please enter the number of chapters.';
        if (!form.hoursPerDay || Number(form.hoursPerDay) <= 0) {
          return 'Please enter valid daily study hours.';
        }
        return null;

      case 'tamil-topic-explainer':
        if (!form.topic.trim()) return 'Please enter the topic name.';
        if (!form.subject.trim()) return 'Please enter the subject.';
        return null;

      case 'prompt-improver':
        if (!form.originalPrompt.trim()) {
          return 'Please enter your original prompt.';
        }
        if (!form.intendedTask.trim()) {
          return 'Please describe your intended AI task.';
        }
        return null;

      case 'interview-partner':
        if (!form.jobRole.trim()) return 'Please enter the target job role.';
        return null;

      case 'hostel-food-planner':
        if (!form.dailyBudget || Number(form.dailyBudget) < 30) {
          return 'Please enter a daily budget of at least ₹30 INR.';
        }
        return null;

      case 'image-generation':
        return null;

      default:
        return 'Invalid tool selected.';
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const res = await runAiTool(tool.id, form);

      setResult(res);

      const title =
        tool.id === 'exam-study-planner'
          ? `Study Plan: ${form.subjects.slice(0, 45)}`
          : tool.id === 'tamil-topic-explainer'
            ? `${form.topic} (${form.language})`
            : tool.id === 'prompt-improver'
              ? `Prompt Upgrade: ${form.originalPrompt.slice(0, 42)}`
              : tool.id === 'interview-partner'
                ? `Interview Prep: ${form.jobRole}`
                : `Hostel Menu: ₹${form.dailyBudget}/day (${form.foodPreferences})`;

      saveHistoryItem(
        {
          type: 'tool',
          toolId: tool.id,
          title,
          summary: `${tool.shortTitle} generated via ${res.model}`,
          payload: {
            input: form,
            output: res.data ?? res.rawText,
          },
        },
        user?.uid
      ).catch(() => {});
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to generate AI output. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getPlainTextExport = () => {
    if (!result) return '';

    return `# ${tool.title}
Generated by PromptNax (Powered by Google Gemini AI - ${result.model})

${JSON.stringify(result.data ?? result.rawText, null, 2)}`;
  };

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(getPlainTextExport());
      setCopiedAll(true);

      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleDownload = () => {
    const blob = new Blob([getPlainTextExport()], {
      type: 'text/plain;charset=utf-8',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download = `promptpro-${tool.id}.txt`;
    a.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">

      {/* BREADCRUMB & TOOL HEADER */}

      <div className="space-y-4">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to AI Tools
        </Link>

        <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">

          <div className="flex items-start gap-4">
            <div
              className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${tool.gradient} border border-white/15 flex items-center justify-center shrink-0 shadow-lg`}
            >
              <Icon className={`w-7 h-7 ${tool.accentText}`} />
            </div>

            <div>
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${tool.accentText}`}
              >
                {tool.category} • {tool.badge}
              </span>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
                {tool.title}
              </h1>

              <p className="text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
                {tool.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleFillSample}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-indigo-500/20 border border-indigo-200/15 text-indigo-100 transition shrink-0 cursor-pointer"
          >
            <Wand2 className="w-4 h-4 text-cyan-300" />
            Fill Sample Data
          </button>
        </div>
      </div>

      {/* MAIN WORKSPACE */}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* INPUT FORM */}

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-base font-bold text-white">
              Tool Inputs
            </h2>

            <span className="text-[11px] text-slate-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-cyan-300" />
              Gemini AI
            </span>
          </div>

          {/* TOOL 1: EXAM STUDY PLANNER */}

          {tool.id === 'exam-study-planner' && (
            <>
              <div>
                <label className={labelCls}>Exam Date</label>
                <input
                  type="date"
                  value={form.examDate}
                  onChange={(e) => updateField('examDate', e.target.value)}
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Subject Names</label>
                <textarea
                  rows={2}
                  value={form.subjects}
                  onChange={(e) => updateField('subjects', e.target.value)}
                  placeholder="e.g., Mathematics, Physics, Computer Science"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Number of Chapters</label>
                <input
                  type="text"
                  value={form.chapters}
                  onChange={(e) => updateField('chapters', e.target.value)}
                  placeholder="e.g., 12 total or 4 per subject"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Study Hours / Day</label>
                  <input
                    type="number"
                    min="0.5"
                    max="18"
                    step="0.5"
                    value={form.hoursPerDay}
                    onChange={(e) => updateField('hoursPerDay', e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div>
                  <label className={labelCls}>Preferred Time</label>
                  <select
                    value={form.preferredTime}
                    onChange={(e) => updateField('preferredTime', e.target.value)}
                    className={inputCls}
                  >
                    <option value="Early Morning (5 AM - 9 AM)">Early Morning</option>
                    <option value="Morning (6 AM - 10 AM)">Morning</option>
                    <option value="Afternoon (1 PM - 5 PM)">Afternoon</option>
                    <option value="Evening (5 PM - 9 PM)">Evening</option>
                    <option value="Night Owl (8 PM - 12 AM)">Night Owl</option>
                    <option value="Morning (6 AM - 10 AM) + Evening Revision">
                      Morning + Evening
                    </option>
                  </select>
                </div>
              </div>
            </>
          )}

          {/* TOOL 2: TAMIL TOPIC EXPLAINER */}

          {tool.id === 'tamil-topic-explainer' && (
            <>
              <div>
                <label className={labelCls}>Topic Name</label>
                <input
                  type="text"
                  value={form.topic}
                  onChange={(e) => updateField('topic', e.target.value)}
                  placeholder="e.g., Recursion, Quantum Entanglement, GST"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Subject</label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) => updateField('subject', e.target.value)}
                  placeholder="e.g., Python Programming, Physics, Economics"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Education Level</label>
                <select
                  value={form.educationLevel}
                  onChange={(e) => updateField('educationLevel', e.target.value)}
                  className={inputCls}
                >
                  <option value="School (Class 6–10)">School (Class 6–10)</option>
                  <option value="Higher Secondary (Class 11–12)">
                    Higher Secondary (Class 11–12)
                  </option>
                  <option value="College / Undergraduate">
                    College / Undergraduate
                  </option>
                  <option value="Postgraduate / Competitive Exams">
                    Postgraduate / Competitive Exams
                  </option>
                  <option value="Complete Beginner">Complete Beginner</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Output Language</label>

                <div className="grid grid-cols-3 gap-2">
                  {['Tamil', 'English', 'Tanglish'].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      aria-pressed={form.language === lang}
                      onClick={() => updateField('language', lang)}
                      className={`py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                        form.language === lang
                          ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-md shadow-indigo-500/25'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* TOOL 3: PROMPT IMPROVER */}

          {tool.id === 'prompt-improver' && (
            <>
              <div>
                <label className={labelCls}>Original User Prompt</label>
                <textarea
                  rows={4}
                  value={form.originalPrompt}
                  onChange={(e) => updateField('originalPrompt', e.target.value)}
                  placeholder="Paste your rough or weak prompt here..."
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Intended AI Task</label>
                <textarea
                  rows={3}
                  value={form.intendedTask}
                  onChange={(e) => updateField('intendedTask', e.target.value)}
                  placeholder="Describe what you actually want the AI to produce..."
                  className={inputCls}
                />
              </div>
            </>
          )}

          {/* TOOL 4: INTERVIEW PARTNER */}

          {tool.id === 'interview-partner' && (
            <>
              <div>
                <label className={labelCls}>Job Role</label>
                <input
                  type="text"
                  value={form.jobRole}
                  onChange={(e) => updateField('jobRole', e.target.value)}
                  placeholder="e.g., Frontend Developer, Data Analyst, Java Engineer"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Experience Level</label>
                <select
                  value={form.experienceLevel}
                  onChange={(e) => updateField('experienceLevel', e.target.value)}
                  className={inputCls}
                >
                  <option value="Internship / Student">Internship / Student</option>
                  <option value="Fresher / Entry-Level">Fresher / Entry-Level</option>
                  <option value="1–3 Years Experience">1–3 Years Experience</option>
                  <option value="3–6 Years Experience">3–6 Years Experience</option>
                  <option value="Senior / Lead (6+ Years)">Senior / Lead (6+ Years)</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Interview Type</label>
                <select
                  value={form.interviewType}
                  onChange={(e) => updateField('interviewType', e.target.value)}
                  className={inputCls}
                >
                  <option value="Technical">Technical</option>
                  <option value="Behavioral & HR">Behavioral & HR</option>
                  <option value="Technical + Behavioral">
                    Technical + Behavioral
                  </option>
                  <option value="System Design">System Design</option>
                  <option value="Campus Placement">Campus Placement</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Preferred Language</label>
                <select
                  value={form.language}
                  onChange={(e) => updateField('language', e.target.value)}
                  className={inputCls}
                >
                  <option value="English">English</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Tanglish">Tanglish</option>
                  <option value="Hindi">Hindi</option>
                </select>
              </div>
            </>
          )}

          {/* TOOL 5: HOSTEL FOOD PLANNER */}

          {tool.id === 'hostel-food-planner' && (
            <>
              <div>
                <label className={labelCls}>Daily Food Budget (INR ₹)</label>
                <input
                  type="number"
                  min="30"
                  max="2000"
                  value={form.dailyBudget}
                  onChange={(e) => updateField('dailyBudget', e.target.value)}
                  placeholder="e.g., 150"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>Food Preferences</label>
                <select
                  value={form.foodPreferences}
                  onChange={(e) => updateField('foodPreferences', e.target.value)}
                  className={inputCls}
                >
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Eggetarian (Veg + Eggs)">Eggetarian (Veg + Eggs)</option>
                  <option value="Non-Vegetarian">Non-Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="South Indian Preference">South Indian Preference</option>
                  <option value="North Indian Preference">North Indian Preference</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Dietary Restrictions</label>
                <input
                  type="text"
                  value={form.dietaryRestrictions}
                  onChange={(e) => updateField('dietaryRestrictions', e.target.value)}
                  placeholder="e.g., None, Gluten-free, Lactose-free"
                  className={inputCls}
                />
              </div>

              <div>
                <label className={labelCls}>
                  Available Hostel Cooking Facilities
                </label>
                <select
                  value={form.cookingFacilities}
                  onChange={(e) => updateField('cookingFacilities', e.target.value)}
                  className={inputCls}
                >
                  <option value="No Cooking (Mess + Outside Only)">
                    No Cooking (Mess + Outside Only)
                  </option>
                  <option value="Electric Kettle Only">Electric Kettle Only</option>
                  <option value="Electric Kettle + Hostel Mess">
                    Electric Kettle + Hostel Mess
                  </option>
                  <option value="Induction Stove + Basic Utensils">
                    Induction Stove + Basic Utensils
                  </option>
                  <option value="Shared Kitchen with Fridge">
                    Shared Kitchen with Fridge
                  </option>
                </select>
              </div>
            </>
          )}

          {/* ERROR MESSAGE */}

          {error && (
            <div
              role="alert"
              className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-3 flex items-start gap-2.5 text-xs text-rose-100"
            >
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* GENERATE BUTTON */}

          <button
            type="submit"
            disabled={loading}
            className="w-full gradient-btn py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Generating with Gemini AI...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate with AI
              </>
            )}
          </button>
        </form>

        {/* OUTPUT PANEL */}

        <div className="lg:col-span-7 space-y-4">

          {result && !loading && (
            <div className="glass-card rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-emerald-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Generated by {result.provider} ({result.model})
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSubmit()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-indigo-500/20 border border-white/10 text-slate-200 transition cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Regenerate
                </button>

                <button
                  type="button"
                  onClick={handleCopyAll}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition cursor-pointer"
                >
                  {copiedAll ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}

                  {copiedAll ? 'Copied' : 'Copy'}
                </button>

                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save
                </button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="glass-panel rounded-3xl p-14 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-violet-600/30 to-cyan-500/30 border border-indigo-400/30 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-cyan-300 animate-pulse" />
              </div>

              <div className="flex items-center justify-center gap-1.5">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>

              <div>
                <h3 className="text-lg font-bold text-white">
                  Crafting your response...
                </h3>

                <p className="text-sm text-slate-400 mt-1">
                  PromptNax is structuring your inputs for Google Gemini AI.
                </p>
              </div>
            </div>
          ) : result ? (
            <ToolOutputView
              toolId={tool.id}
              data={result.data}
              rawText={result.rawText}
            />
          ) : (
            <div className="glass-panel rounded-3xl p-10 sm:p-14 text-center space-y-4 border-dashed">
              <div
                className={`w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br ${tool.gradient} border border-white/15 flex items-center justify-center`}
              >
                <Icon className={`w-8 h-8 ${tool.accentText}`} />
              </div>

              <h3 className="text-xl font-bold text-white">
                Ready to Generate
              </h3>

              <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
                Fill out the tool inputs—or click{' '}
                <span className="text-indigo-200 font-medium">
                  Fill Sample Data
                </span>
                —then hit{' '}
                <span className="text-indigo-200 font-medium">
                  Generate with AI
                </span>{' '}
                for a structured Gemini-powered result.
              </p>

              <div className="flex flex-wrap justify-center gap-2 pt-2">
                {tool.highlights.map((chip) => (
                  <span
                    key={chip}
                    className="text-xs px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
