import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { ToolMeta } from '../data/tools';

interface ToolCardProps {
  tool: ToolMeta;
  index?: number;
}

export const ToolCard: React.FC<ToolCardProps> = ({ tool, index = 0 }) => {
  const Icon = tool.icon;

  return (
    <Link
      to={`/tools/${tool.id}`}
      className={`group glass-card rounded-3xl p-6 flex flex-col h-full relative overflow-hidden ${tool.borderGlow} hover:-translate-y-1`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Subtle gradient glow wash */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${tool.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none`}
      />

      <div className="relative z-10 flex items-start justify-between gap-3 mb-5">
        <div
          className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${tool.gradient} border border-white/15 flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105`}
        >
          <Icon className={`w-6 h-6 ${tool.accentText}`} />
        </div>

        <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/5 border border-white/10 text-slate-300">
          {tool.badge}
        </span>
      </div>

      <div className="relative z-10 flex-1">
        <p className={`text-xs font-semibold uppercase tracking-wider mb-1.5 ${tool.accentText}`}>
          {tool.category}
        </p>
        <h3 className="text-lg font-bold text-white leading-snug group-hover:text-indigo-100 transition-colors">
          {tool.title}
        </h3>
        <p className="mt-2.5 text-sm text-slate-400 leading-relaxed">
          {tool.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {tool.highlights.map((chip) => (
            <span
              key={chip}
              className="text-[11px] px-2.5 py-1 rounded-lg bg-[#070c21]/70 border border-indigo-200/10 text-slate-300"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-sm font-semibold text-indigo-200 group-hover:text-white transition-colors">
        <span>Open Tool</span>
        <span className="w-8 h-8 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-indigo-500/30 group-hover:border-indigo-400/40 transition-all">
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
};
