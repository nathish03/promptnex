import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { AI_TOOLS } from '../data/tools';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-indigo-200/10 bg-[#050814]/85 backdrop-blur-lg mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <BrandLogo showTagline />
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Gen AI with Prompts – Better Prompts, Better Answers. An intelligent
              workspace combining live AI chat with five purpose-built productivity tools.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-xs font-medium text-indigo-200">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              Powered by Google Gemini AI
            </div>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/" className="hover:text-white transition">Home & AI Chat</Link></li>
              <li><Link to="/tools" className="hover:text-white transition">AI Tools Dashboard</Link></li>
              <li><Link to="/history" className="hover:text-white transition">Saved History</Link></li>
              <li><Link to="/about" className="hover:text-white transition">About PromptNax</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">Contact & FAQ</Link></li>
            </ul>
          </div>

          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Specialized AI Tools
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              {AI_TOOLS.map((tool) => (
                <li key={tool.id}>
                  <Link
                    to={`/tools/${tool.id}`}
                    className="hover:text-white transition"
                  >
                    {tool.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} PromptNax. All rights reserved.</p>
          <p>Built with React, TypeScript, Express & Google Gemini API.</p>
        </div>
      </div>
    </footer>
  );
};
