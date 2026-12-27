import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Copy,
  History,
  MessageSquare,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  clearAllLocalHistory,
  deleteHistoryItem,
  loadHistoryItems,
} from '../lib/storage';
import { getToolById } from '../data/tools';
import type { HistoryItem } from '../types';
import { MarkdownView } from '../components/MarkdownView';

export const HistoryPage: React.FC = () => {
  const { user, isFirebaseMode } = useAuth();
  const [items, setItems] = useState<HistoryItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'chat' | 'tool'>('all');
  const [selected, setSelected] = useState<HistoryItem | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    loadHistoryItems(user?.uid).then(setItems);
  }, [user?.uid]);

  const filtered = items.filter((item) => filter === 'all' || item.type === filter);

  const handleDelete = async (id: string) => {
    await deleteHistoryItem(id, user?.uid);
    setItems((prev) => prev.filter((item) => item.id !== id));
    if (selected?.id === id) setSelected(null);
  };

  const handleClearAll = () => {
    clearAllLocalHistory();
    setItems([]);
    setSelected(null);
  };

  const handleCopy = async (item: HistoryItem) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(item.payload, null, 2));
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-xs font-semibold text-indigo-200 mb-3">
            <History className="w-3.5 h-3.5 text-cyan-300" />
            {isFirebaseMode && user ? 'Synced with Cloud Firestore' : 'Saved Locally on This Device'}
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Prompt <span className="gradient-text">History</span>
          </h1>
          <p className="text-sm text-slate-400 mt-1.5">
            Review, copy, or clean up your past AI chats and specialized tool generations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {(['all', 'chat', 'tool'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize transition cursor-pointer ${
                filter === tab
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {tab}
            </button>
          ))}
          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 transition cursor-pointer"
            >
              Clear Local
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center space-y-4">
          <Sparkles className="w-10 h-10 text-indigo-300 mx-auto" />
          <h2 className="text-xl font-bold text-white">No saved history yet</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Start chatting on the Home page or run one of the five AI tools—your results will appear right here.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link to="/" className="gradient-btn px-5 py-2.5 rounded-xl text-sm font-semibold text-white">
              Start AI Chat
            </Link>
            <Link
              to="/tools"
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-200 bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              Explore Tools
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-3">
            {filtered.map((item) => {
              const meta = getToolById(item.toolId);
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelected(item)}
                  className={`w-full text-left glass-card rounded-2xl p-4 space-y-1.5 cursor-pointer transition ${
                    isSelected ? 'border-indigo-400/60 bg-indigo-500/15' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-300">
                      {item.type === 'chat' ? (
                        <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-violet-300" />
                      )}
                      {item.type === 'chat' ? 'AI Chat' : meta?.shortTitle || 'AI Tool'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.summary}</p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            {selected ? (
              <div className="glass-panel rounded-3xl p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                      {selected.type === 'chat' ? 'Saved Chat Turn' : getToolById(selected.toolId)?.title}
                    </p>
                    <h2 className="text-lg font-bold text-white mt-0.5">{selected.title}</h2>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(selected)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/10 hover:bg-white/15 text-slate-100 transition cursor-pointer"
                    >
                      {copiedId === selected.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copiedId === selected.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selected.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-200 border border-rose-500/20 transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                {selected.type === 'chat' ? (
                  <div className="space-y-4">
                    <div className="rounded-xl p-4 bg-violet-600/15 border border-violet-400/20">
                      <p className="text-[11px] uppercase tracking-wider font-semibold text-violet-300 mb-1">
                        Prompt
                      </p>
                      <p className="text-sm text-white whitespace-pre-wrap">
                        {(selected.payload as { question?: string })?.question}
                      </p>
                    </div>
                    <div className="rounded-xl p-4 bg-[#050814]/80 border border-white/10">
                      <p className="text-[11px] uppercase tracking-wider font-semibold text-cyan-300 mb-2">
                        Gemini Response
                      </p>
                      <MarkdownView
                        content={(selected.payload as { answer?: string })?.answer || ''}
                      />
                    </div>
                  </div>
                ) : (
                  <pre className="rounded-xl p-4 bg-[#050814] border border-white/10 text-xs text-slate-200 overflow-x-auto max-h-[520px] font-mono">
                    {JSON.stringify(selected.payload, null, 2)}
                  </pre>
                )}
              </div>
            ) : (
              <div className="glass-card rounded-3xl p-12 text-center text-slate-400 text-sm">
                Select any saved item on the left to inspect its full prompt and AI output.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
