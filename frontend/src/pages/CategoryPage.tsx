import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Copy, Download, RefreshCw, Sparkles } from 'lucide-react';
import { getCategoryById } from '../data/categories';
import { runAiTool } from '../lib/api';
import { TypingResponse } from '../components/TypingResponse';
import type { ToolRunResponse } from '../types';

const inputCls =
  'w-full rounded-xl bg-[#070c21]/90 border border-indigo-200/18 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/20 transition';
const labelCls = 'block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5';

export const CategoryPage: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = getCategoryById(categoryId);
  const [goal, setGoal] = useState('');
  const [details, setDetails] = useState('');
  const [audience, setAudience] = useState('');
  const [language, setLanguage] = useState<'Tamil' | 'English'>('English');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ToolRunResponse | null>(null);
  const [copied, setCopied] = useState(false);

  if (!category) {
    return <div className="max-w-3xl mx-auto px-4 py-20 text-center text-white">Category not found.</div>;
  }

  const outputText = () => {
    if (!result) return '';
    return JSON.stringify(result.data ?? result.rawText, null, 2);
  };

  const generate = async (sample = false) => {
    const inputGoal = sample ? category.sampleGoal : goal;
    const inputDetails = sample ? category.sampleDetails : details;
    const inputAudience = sample ? 'Teams and decision-makers' : audience;
    if (!inputGoal.trim() || !inputDetails.trim() || !inputAudience.trim()) {
      setError('Please complete all input fields.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await runAiTool(category.id, {
        goal: inputGoal,
        details: inputDetails,
        audience: inputAudience,
        language,
      });
      setResult(res);
      if (sample) {
        setGoal(inputGoal);
        setDetails(inputDetails);
        setAudience(inputAudience);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate AI output.');
    } finally {
      setLoading(false);
    }
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(outputText());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([outputText()], { type: 'text/plain;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${category.id}-promptnax.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to="/tools" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white">
        <ArrowLeft className="w-4 h-4" /> Back to AI Tools
      </Link>
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-300">AI Category</span>
        <h1 className="text-3xl font-extrabold text-white mt-1">{category.title}</h1>
        <p className="text-sm text-slate-300 mt-2">{category.description}</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 glass-panel rounded-3xl p-6 space-y-4">
          <h2 className="text-base font-bold text-white border-b border-white/10 pb-3">Category Inputs</h2>
          <div>
            <label className={labelCls}>{category.goalLabel}</label>
            <textarea rows={3} value={goal} onChange={(e) => setGoal(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>{category.detailsLabel}</label>
            <textarea rows={4} value={details} onChange={(e) => setDetails(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Target audience</label>
            <input value={audience} onChange={(e) => setAudience(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Output language</label>
            <div className="grid grid-cols-2 gap-2">
              {(['English', 'Tamil'] as const).map((lang) => (
                <button key={lang} type="button" onClick={() => setLanguage(lang)} className={`py-2.5 rounded-xl text-xs font-semibold ${language === lang ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white' : 'bg-white/5 text-slate-300 border border-white/10'}`}>
                  {lang}
                </button>
              ))}
            </div>
          </div>
          {error && <div role="alert" className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-3 text-xs text-rose-100">{error}</div>}
          <button type="button" onClick={() => generate(false)} disabled={loading} className="w-full gradient-btn py-3.5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2">
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Generating...' : 'Generate with AI'}
          </button>
          <button type="button" onClick={() => generate(true)} className="w-full py-2.5 rounded-xl text-xs font-semibold bg-white/5 border border-indigo-200/15 text-indigo-100">
            Fill Sample Data & Generate
          </button>
        </div>
        <div className="lg:col-span-7 space-y-4">
          {result && (
            <div className="glass-card rounded-2xl px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs text-emerald-300">Generated by {result.provider} ({result.model})</span>
              <div className="flex gap-2">
                <button type="button" onClick={copy} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-slate-200">
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy'}
                </button>
                <button type="button" onClick={download} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-white/5 border border-white/10 text-slate-200">
                  <Download className="w-3.5 h-3.5" /> Download
                </button>
              </div>
            </div>
          )}
          <div className="glass-panel rounded-3xl p-6 min-h-64">
            {loading ? (
              <div className="text-center text-slate-300 py-16">Crafting your response...</div>
            ) : result ? (
              <TypingResponse
                key={outputText()}
                text={outputText()}
                className="whitespace-pre-wrap break-words text-sm text-slate-100 font-sans"
              />
            ) : (
              <div className="text-center text-slate-400 py-16">Complete the form or use sample data to generate an AI response.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
