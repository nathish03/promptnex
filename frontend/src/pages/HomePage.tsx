import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Layers,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { ChatWidget } from '../components/ChatWidget';
import { ToolCard } from '../components/ToolCard';
import { StatusBanner } from '../components/StatusBanner';
import { AI_TOOLS } from '../data/tools';
import { fetchHealth } from '../lib/api';
import type { HealthStatus } from '../types';

export const HomePage: React.FC = () => {
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState(false);

  useEffect(() => {
    fetchHealth()
      .then((res) => {
        setHealth(res);
        setHealthError(false);
      })
      .catch(() => {
        setHealthError(true);
      });
  }, []);

  return (
    <div className="relative overflow-hidden">
      {/* Decorative ambient gradient orbs */}
      <div className="pointer-events-none absolute top-[-120px] left-1/2 -translate-x-1/2 w-[900px] h-[520px] rounded-full bg-gradient-to-r from-violet-600/20 via-indigo-600/20 to-cyan-500/20 blur-[110px]" />
      <div className="pointer-events-none absolute inset-0 bg-grid-pattern opacity-45" />

      {/* HERO SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-16">
        <div className="text-center max-w-3xl mx-auto space-y-5 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-indigo-200/15 text-xs font-medium text-indigo-200">
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            <span>Gen AI with Prompts – Better Prompts, Better Answers.</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-[1.1]">
            Start Chatting with{' '}
            <span className="gradient-text">AI</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Your ideas. Your prompts. Smarter answers. Experience the power of AI with PromptPro.
          </p>

          <div className="flex justify-center pt-1">
            <StatusBanner health={health} error={healthError} />
          </div>
        </div>

        {/* Center AI Chat Interface */}
        <div className="mt-8 sm:mt-10 animate-fade-up" style={{ animationDelay: '100ms' }}>
          <ChatWidget />
        </div>

        {/* Explore AI Tools CTA */}
        <div className="mt-8 flex justify-center">
          <Link
            to="/tools"
            className="gradient-btn inline-flex items-center gap-2.5 px-7 py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-white"
          >
            <Layers className="w-4 h-4" />
            Explore AI Tools
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* FIVE SPECIALIZED AI TOOLS SECTION */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-cyan-300 mb-2">
              Specialized Productivity Suite
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Five AI Tools Built for <span className="gradient-text">Real Results</span>
            </h2>
            <p className="mt-2.5 text-slate-400 max-w-2xl text-sm sm:text-base">
              Purpose-engineered prompt workflows for exam preparation, Tamil concept explanations,
              prompt engineering, interview coaching, and budget-friendly hostel meals.
            </p>
          </div>
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 text-sm font-semibold text-indigo-300 hover:text-white transition shrink-0"
          >
            View All Tools
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {AI_TOOLS.map((tool, index) => (
            <ToolCard key={tool.id} tool={tool} index={index} />
          ))}
        </div>
      </section>

      {/* PLATFORM HIGHLIGHTS */}
      <section className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="glass-panel rounded-3xl p-8 sm:p-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-violet-500/15 border border-violet-400/25 flex items-center justify-center">
                <Zap className="w-5 h-5 text-violet-300" />
              </div>
              <h3 className="text-lg font-bold text-white">Structured Prompt Architecture</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Every tool transforms your simple inputs into carefully crafted Gemini instructions
                that produce consistent, actionable SaaS-grade outputs.
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-cyan-500/15 border border-cyan-400/25 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-300" />
              </div>
              <h3 className="text-lg font-bold text-white">Multilingual & Student-First</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Learn difficult topics effortlessly in Tamil, English, or Tanglish, plan exams
                around real schedules, and budget meals in INR.
              </p>
            </div>
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-300" />
              </div>
              <h3 className="text-lg font-bold text-white">Secure API & Persistent History</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                Your Gemini API key stays safely on the Express backend with rate limiting, while
                optional Firebase Auth & Firestore keep your history synced.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
