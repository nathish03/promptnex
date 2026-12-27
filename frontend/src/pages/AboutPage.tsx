import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Code2, Cpu, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';

export const AboutPage: React.FC = () => {
  const pillars = [
    {
      icon: Sparkles,
      title: 'Better Prompts, Better Answers',
      desc: 'Great AI results start with structured instructions. PromptPro teaches and automates prompt engineering so anyone can get expert-level responses.',
      color: 'text-violet-300',
    },
    {
      icon: Target,
      title: 'Built for Real Student & Career Goals',
      desc: 'From Tamil concept explanations and exam timetables to interview prep and INR hostel food budgeting, every tool solves a tangible everyday need.',
      color: 'text-cyan-300',
    },
    {
      icon: ShieldCheck,
      title: 'Secure Full-Stack Architecture',
      desc: 'Your Google Gemini API key stays strictly on the Node.js/Express backend behind rate limiting and input validation—never exposed in browser code.',
      color: 'text-emerald-300',
    },
    {
      icon: Code2,
      title: 'Modern AI SaaS Stack',
      desc: 'Engineered with React, TypeScript, Vite, Tailwind CSS, Express.js, the official Google GenAI SDK, and optional Firebase Auth & Cloud Firestore.',
      color: 'text-sky-300',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-5">
        <div className="flex justify-center">
          <BrandLogo size="lg" showTagline />
        </div>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Empowering Smarter Thinking with <span className="gradient-text">PromptPro</span>
        </h1>
        <p className="text-base text-slate-300 leading-relaxed">
          PromptPro is a modern generative AI workspace built to bridge the gap between raw ideas
          and structured, reliable answers powered by Google Gemini AI.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="glass-card rounded-3xl p-6 space-y-3">
              <div className="w-11 h-11 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                <Icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <h2 className="text-xl font-bold text-white">{item.title}</h2>
              <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="glass-panel rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
            <Cpu className="w-4 h-4" />
            Powered by Google Gemini AI
          </div>
          <h2 className="text-2xl font-bold text-white">Ready to experience PromptPro?</h2>
          <p className="text-sm text-slate-400">
            Jump into the live AI chat workspace or explore all five specialized prompt tools.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/" className="px-5 py-3 rounded-xl text-sm font-semibold text-white bg-white/10 hover:bg-white/15 border border-white/10 transition">
            Try AI Chat
          </Link>
          <Link to="/tools" className="gradient-btn inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white">
            Explore AI Tools
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
