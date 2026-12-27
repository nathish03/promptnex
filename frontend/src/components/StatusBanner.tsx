import React from 'react';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import type { HealthStatus } from '../types';

interface StatusBannerProps {
  health: HealthStatus | null;
  error?: boolean;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({ health, error }) => {
  if (error) {
    return (
      <div className="rounded-2xl border border-amber-400/25 bg-amber-500/10 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-amber-100">
        <AlertCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Backend server offline.</span> Start the Express API on port{' '}
          <code className="px-1.5 py-0.5 rounded bg-black/30 font-mono text-xs">5000</code> using{' '}
          <code className="px-1.5 py-0.5 rounded bg-black/30 font-mono text-xs">npm run dev:backend</code>{' '}
          to connect to Google Gemini AI.
        </div>
      </div>
    );
  }

  if (!health) return null;

  if (!health.geminiConfigured) {
    return (
      <div className="rounded-2xl border border-violet-400/30 bg-violet-500/10 px-4 py-3 flex items-start gap-3 text-xs sm:text-sm text-violet-100">
        <KeyRound className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
        <div>
          <span className="font-semibold">Gemini API key needed for live AI replies.</span> Copy{' '}
          <code className="px-1.5 py-0.5 rounded bg-black/30 font-mono text-xs">backend/.env.example</code>{' '}
          to <code className="px-1.5 py-0.5 rounded bg-black/30 font-mono text-xs">backend/.env</code>, add{' '}
          <code className="px-1.5 py-0.5 rounded bg-black/30 font-mono text-xs">GEMINI_API_KEY</code>, and restart the backend.
        </div>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-xs font-medium text-emerald-200">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
      <span>Google Gemini Live ({health.model})</span>
    </div>
  );
};
