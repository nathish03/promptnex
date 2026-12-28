import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  HelpCircle,
  IndianRupee,
  Lightbulb,
  MessageSquare,
  Sparkles,
  Target,
  TrendingUp,
  Utensils,
} from 'lucide-react';
import type {
  ExamStudyOutput,
  HostelFoodOutput,
  InterviewPartnerOutput,
  PromptImproverOutput,
  TamilTopicOutput,
  ToolId,
} from '../types';
import { MarkdownView } from './MarkdownView';
import { TypingResponse } from './TypingResponse';

interface ToolOutputViewProps {
  toolId: ToolId;
  data: unknown;
  rawText?: string;
}

const CopyBtn: React.FC<{ text: string; label?: string }> = ({ text, label = 'Copy' }) => {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };
  return (
    <button
      type="button"
      onClick={onCopy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-indigo-500/25 border border-white/10 text-slate-100 transition cursor-pointer"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      {copied ? 'Copied!' : label}
    </button>
  );
};

const SectionCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  accent?: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}> = ({ icon, title, accent = 'text-indigo-300', children, action }) => (
  <div className="glass-card rounded-2xl p-5 space-y-4">
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5">
        <span className={accent}>{icon}</span>
        <h3 className="text-base font-bold text-white">{title}</h3>
      </div>
      {action}
    </div>
    {children}
  </div>
);

const ToolOutputContent: React.FC<ToolOutputViewProps> = ({ toolId, data, rawText }) => {
  if (!data && rawText) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <MarkdownView content={rawText} />
      </div>
    );
  }

  if (!data) return null;

  /* TOOL 1: EXAM STUDY PLANNER */
  if (toolId === 'exam-study-planner') {
    const out = data as ExamStudyOutput;
    return (
      <div className="space-y-5 animate-fade-up">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-600/20 via-indigo-600/15 to-blue-600/20 border border-violet-400/25">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-violet-300">
              Study Plan Strategy
            </span>
            {out.daysRemaining && (
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-violet-500/20 border border-violet-400/30 text-violet-100">
                {out.daysRemaining} remaining
              </span>
            )}
          </div>
          <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">{out.overview}</p>
        </div>

        <SectionCard icon={<Clock className="w-5 h-5" />} title="Daily Study Timetable" accent="text-cyan-300">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-4">Time Slot</th>
                  <th className="py-2.5 pr-4">Activity</th>
                  <th className="py-2.5 pr-4">Focus</th>
                  <th className="py-2.5">Break</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {(out.dailyTimetable || []).map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-3 pr-4 font-mono text-xs text-cyan-300 whitespace-nowrap">{row.timeSlot}</td>
                    <td className="py-3 pr-4 font-medium text-white">{row.activity}</td>
                    <td className="py-3 pr-4 text-slate-300">{row.focus}</td>
                    <td className="py-3 text-slate-400 text-xs">{row.breakNote || '5–10 min rest'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard icon={<BookOpen className="w-5 h-5" />} title="Subject-Wise Schedule" accent="text-violet-300">
            <div className="space-y-3">
              {(out.subjectWiseSchedule || []).map((item, idx) => (
                <div key={idx} className="rounded-xl p-3.5 bg-white/[0.03] border border-white/10">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-semibold text-white text-sm">{item.subject}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-200 border border-indigo-400/20">
                      {item.allocatedHoursPerWeek} • {item.priority}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.focusAreas}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard icon={<Target className="w-5 h-5" />} title="Chapter Completion Plan" accent="text-sky-300">
            <div className="space-y-3">
              {(out.chapterCompletionPlan || []).map((phase, idx) => (
                <div key={idx} className="rounded-xl p-3.5 bg-white/[0.03] border border-white/10">
                  <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">{phase.phase}</p>
                  <p className="font-semibold text-white text-sm mt-0.5">{phase.target}</p>
                  <p className="text-xs text-slate-300 mt-1">{phase.milestones}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>

        <SectionCard icon={<Calendar className="w-5 h-5" />} title="Revision Schedule" accent="text-fuchsia-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(out.revisionSchedule || []).map((rev, idx) => (
              <div key={idx} className="rounded-xl p-3.5 bg-white/[0.03] border border-white/10">
                <p className="text-xs font-semibold text-fuchsia-300">{rev.when}</p>
                <p className="text-sm font-semibold text-white mt-0.5">{rev.method}</p>
                <p className="text-xs text-slate-300 mt-1">{rev.details}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard icon={<CheckCircle2 className="w-5 h-5" />} title="Practice Sessions" accent="text-emerald-300">
            <ul className="space-y-2 text-sm text-slate-200">
              {(out.practiceSessions || []).map((tip, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard icon={<Lightbulb className="w-5 h-5" />} title="Exam Preparation Tips" accent="text-amber-300">
            <ul className="space-y-2 text-sm text-slate-200">
              {(out.examTips || []).map((tip, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    );
  }

  /* TOOL 2: EXPLAIN A HARD TOPIC IN SIMPLE TAMIL */
  if (toolId === 'tamil-topic-explainer') {
    const out = data as TamilTopicOutput;
    return (
      <div className="space-y-5 animate-fade-up">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-cyan-500/20 via-blue-600/15 to-indigo-600/20 border border-cyan-400/25 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-lg font-bold text-white">{out.title}</h3>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
              {out.language}
            </span>
          </div>
          <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">{out.simpleExplanation}</p>
        </div>

        <SectionCard icon={<Sparkles className="w-5 h-5" />} title="Step-by-Step Breakdown" accent="text-violet-300">
          <div className="space-y-3">
            {(out.stepByStepBreakdown || []).map((item, idx) => (
              <div key={idx} className="flex gap-3.5 rounded-xl p-4 bg-white/[0.03] border border-white/10">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
                  {item.step || idx + 1}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{item.heading}</h4>
                  <p className="text-sm text-slate-300 mt-1 leading-relaxed">{item.explanation}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard icon={<Lightbulb className="w-5 h-5" />} title="Real-Life Examples" accent="text-amber-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(out.realLifeExamples || []).map((ex, idx) => (
              <div key={idx} className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
                <p className="text-sm font-bold text-amber-200">{ex.title}</p>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed">{ex.description}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard icon={<CheckCircle2 className="w-5 h-5" />} title="Important Points" accent="text-emerald-300">
            <ul className="space-y-2 text-sm text-slate-200">
              {(out.importantPoints || []).map((pt, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </SectionCard>

          <SectionCard icon={<BookOpen className="w-5 h-5" />} title="Short Summary" accent="text-sky-300">
            <p className="text-sm text-slate-200 leading-relaxed bg-sky-500/10 border border-sky-400/20 rounded-xl p-4">
              {out.shortSummary}
            </p>
          </SectionCard>
        </div>

        <SectionCard icon={<HelpCircle className="w-5 h-5" />} title="Practice Questions" accent="text-fuchsia-300">
          <div className="space-y-3">
            {(out.practiceQuestions || []).map((pq, idx) => (
              <div key={idx} className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
                <p className="text-sm font-semibold text-white">
                  Q{idx + 1}. {pq.question}
                </p>
                <p className="text-xs text-slate-400 mt-1.5">
                  <span className="text-fuchsia-300 font-medium">Hint:</span> {pq.hint}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    );
  }

  /* TOOL 3: WEAK PROMPT VS STRONG PROMPT */
  if (toolId === 'prompt-improver') {
    const out = data as PromptImproverOutput;
    return (
      <div className="space-y-5 animate-fade-up">
        {(out.weakScore !== undefined || out.strongScore !== undefined) && (
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-2xl p-4 bg-rose-500/10 border border-rose-400/25">
              <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">Weak Prompt Score</p>
              <p className="text-3xl font-extrabold text-white mt-1">
                {out.weakScore ?? 35}
                <span className="text-base font-medium text-slate-400">/100</span>
              </p>
              <div className="mt-2 h-2 rounded-full bg-black/30 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(5, out.weakScore ?? 35))}%` }}
                />
              </div>
            </div>
            <div className="rounded-2xl p-4 bg-emerald-500/10 border border-emerald-400/25">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Strong Prompt Score</p>
              <p className="text-3xl font-extrabold text-white mt-1">
                {out.strongScore ?? 94}
                <span className="text-base font-medium text-slate-400">/100</span>
              </p>
              <div className="mt-2 h-2 rounded-full bg-black/30 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-cyan-400 rounded-full"
                  style={{ width: `${Math.min(100, Math.max(10, out.strongScore ?? 94))}%` }}
                />
              </div>
            </div>
          </div>
        )}

        <SectionCard
          icon={<AlertTriangle className="w-5 h-5" />}
          title="Weak Prompt Analysis"
          accent="text-rose-300"
        >
          <p className="text-sm text-slate-200 leading-relaxed">{out.weakPromptAnalysis?.summary}</p>
          <ul className="space-y-2 text-sm text-rose-100/90">
            {(out.weakPromptAnalysis?.issues || []).map((issue, idx) => (
              <li key={idx} className="flex gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{issue}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard
          icon={<Sparkles className="w-5 h-5" />}
          title="Improved Strong Prompt"
          accent="text-emerald-300"
          action={<CopyBtn text={out.improvedStrongPrompt || ''} label="Copy Prompt" />}
        >
          <div className="rounded-xl p-4 bg-[#050814] border border-emerald-400/30 text-sm text-slate-100 whitespace-pre-wrap leading-relaxed font-mono">
            {out.improvedStrongPrompt}
          </div>
        </SectionCard>

        <SectionCard
          icon={<TrendingUp className="w-5 h-5" />}
          title="Explanation of Improvements"
          accent="text-violet-300"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(out.explanationOfImprovements || []).map((item, idx) => (
              <div key={idx} className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
                <p className="text-sm font-bold text-indigo-200">{item.change}</p>
                <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">{item.whyItHelps}</p>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard
          icon={<MessageSquare className="w-5 h-5" />}
          title="Example Expected Output"
          accent="text-cyan-300"
        >
          <div className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
            <MarkdownView content={out.exampleExpectedOutput || ''} />
          </div>
        </SectionCard>
      </div>
    );
  }

  /* TOOL 4: INTERVIEW PRACTICE PARTNER */
  if (toolId === 'interview-partner') {
    const out = data as InterviewPartnerOutput;
    return (
      <div className="space-y-5 animate-fade-up">
        <div className="rounded-2xl p-5 bg-gradient-to-br from-blue-600/20 via-sky-500/15 to-indigo-600/20 border border-sky-400/25">
          <p className="text-xs font-semibold uppercase tracking-wider text-sky-300 mb-1.5">
            Interviewer Focus
          </p>
          <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">{out.roleOverview}</p>
        </div>

        <SectionCard
          icon={<MessageSquare className="w-5 h-5" />}
          title="Interview Questions & Sample Answers"
          accent="text-sky-300"
        >
          <div className="space-y-4">
            {(out.interviewQuestions || []).map((q, idx) => (
              <div key={idx} className="rounded-xl p-4 bg-white/[0.03] border border-white/10 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h4 className="text-sm sm:text-[15px] font-bold text-white flex-1">
                    {idx + 1}. {q.question}
                  </h4>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/15 text-sky-200 border border-sky-400/25">
                    {q.category}
                  </span>
                </div>
                <p className="text-xs text-amber-200/90">
                  <span className="font-semibold">What they look for:</span> {q.whatTheyLookFor}
                </p>
                <div className="rounded-xl p-3.5 bg-[#050814]/80 border border-indigo-200/10">
                  <p className="text-[11px] uppercase tracking-wider font-semibold text-emerald-300 mb-1">
                    Sample Answer
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-wrap">{q.sampleAnswer}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        <SectionCard icon={<HelpCircle className="w-5 h-5" />} title="Practice Questions (Say Aloud)" accent="text-violet-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(out.practiceQuestions || []).map((pq, idx) => (
              <div key={idx} className="rounded-xl p-4 bg-white/[0.03] border border-white/10">
                <p className="text-sm font-semibold text-white">{pq.question}</p>
                <p className="text-xs text-slate-400 mt-1.5">
                  <span className="text-violet-300 font-medium">Approach:</span> {pq.angle}
                </p>
              </div>
            ))}
          </div>
        </SectionCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SectionCard icon={<TrendingUp className="w-5 h-5" />} title="Answer Improvement Suggestions" accent="text-fuchsia-300">
            <div className="space-y-3">
              {(out.answerImprovementSuggestions || []).map((item, idx) => (
                <div key={idx} className="rounded-xl p-3.5 bg-white/[0.03] border border-white/10 text-sm">
                  <p className="text-rose-200 text-xs">
                    <span className="font-semibold">Avoid:</span> {item.commonMistake}
                  </p>
                  <p className="text-emerald-200 text-xs mt-1.5">
                    <span className="font-semibold">Instead:</span> {item.betterApproach}
                  </p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard icon={<Lightbulb className="w-5 h-5" />} title="Interview Preparation Tips" accent="text-amber-300">
            <ul className="space-y-2 text-sm text-slate-200">
              {(out.preparationTips || []).map((tip, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </SectionCard>
        </div>
      </div>
    );
  }

  /* TOOL 5: HEALTHY HOSTEL FOOD PLANNER */
  const out = data as HostelFoodOutput;
  const mealEntries = [
    { key: 'breakfast', label: 'Breakfast', color: 'text-amber-300', meal: out.meals?.breakfast },
    { key: 'lunch', label: 'Lunch', color: 'text-emerald-300', meal: out.meals?.lunch },
    { key: 'eveningSnacks', label: 'Evening Snacks', color: 'text-cyan-300', meal: out.meals?.eveningSnacks },
    { key: 'dinner', label: 'Dinner', color: 'text-violet-300', meal: out.meals?.dinner },
  ];

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-500/20 via-teal-500/15 to-blue-600/20 border border-emerald-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Daily Hostel Plan</p>
          <p className="text-sm sm:text-[15px] text-slate-100 leading-relaxed">{out.summary}</p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="rounded-xl px-4 py-2.5 bg-black/25 border border-emerald-400/25 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Est. Cost</p>
            <p className="text-xl font-extrabold text-emerald-300">₹{out.totalEstimatedCostInr}</p>
          </div>
          <div className="rounded-xl px-4 py-2.5 bg-black/25 border border-white/15 text-center">
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Saved</p>
            <p className="text-xl font-extrabold text-white">₹{out.budgetRemainingInr ?? 0}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {mealEntries.map(({ key, label, color, meal }) =>
          meal ? (
            <div key={key} className="glass-card rounded-2xl p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={`text-xs font-semibold uppercase tracking-wider ${color}`}>{label}</p>
                  <h4 className="text-base font-bold text-white mt-0.5">{meal.name}</h4>
                </div>
                <span className="inline-flex items-center gap-0.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-200 border border-emerald-400/25">
                  <IndianRupee className="w-3 h-3" />
                  {meal.costInr}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(meal.items || []).map((item, idx) => (
                  <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-slate-200">
                    {item}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-300">
                <span className="font-semibold text-emerald-300">Nutrition:</span> {meal.nutritionHighlights}
              </p>
              <p className="text-xs text-slate-400">
                <span className="font-semibold text-slate-200">Prep tip:</span> {meal.quickPrep}
              </p>
            </div>
          ) : null
        )}
      </div>

      <SectionCard icon={<IndianRupee className="w-5 h-5" />} title="Budget Breakdown" accent="text-emerald-300">
        <div className="space-y-3">
          {(out.budgetBreakdown || []).map((row, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium text-white">{row.category}</span>
                <span className="text-emerald-300 font-semibold">
                  ₹{row.amountInr} ({row.percentage}%)
                </span>
              </div>
              <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                  style={{ width: `${Math.min(100, Math.max(4, row.percentage || 20))}%` }}
                />
              </div>
              {row.notes && <p className="text-[11px] text-slate-400">{row.notes}</p>}
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SectionCard icon={<Utensils className="w-5 h-5" />} title="Nutritious Food Suggestions" accent="text-cyan-300">
          <ul className="space-y-2 text-sm text-slate-200">
            {(out.nutritiousSuggestions || []).map((item, idx) => (
              <li key={idx} className="flex gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard icon={<Lightbulb className="w-5 h-5" />} title="Simple Preparation Tips" accent="text-amber-300">
          <ul className="space-y-2 text-sm text-slate-200">
            {(out.preparationTips || []).map((tip, idx) => (
              <li key={idx} className="flex gap-2.5">
                <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </SectionCard>
      </div>
    </div>
  );
};

export const ToolOutputView: React.FC<ToolOutputViewProps> = (props) => {
  if (!props.data && props.rawText) {
    return (
      <div className="glass-card rounded-2xl p-6">
        <TypingResponse
          key={props.rawText}
          text={props.rawText}
          className="promptpro-markdown"
          renderComplete={(text) => <MarkdownView content={text} />}
        />
      </div>
    );
  }

  if (props.data) {
    const previewText = JSON.stringify(props.data, null, 2);
    return (
      <TypingResponse
        key={previewText}
        text={previewText}
        className="glass-card block rounded-2xl p-6 whitespace-pre-wrap break-words text-sm text-slate-100 font-sans"
        renderComplete={() => <ToolOutputContent {...props} />}
      />
    );
  }

  return null;
};
