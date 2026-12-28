import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Layers, Search, Sparkles } from 'lucide-react';
import { AI_CATEGORY_IDS, AI_TOOLS, getToolById } from '../data/tools';
import { ToolCard } from '../components/ToolCard';
import { StatusBanner } from '../components/StatusBanner';
import { fetchHealth } from '../lib/api';
import { loadHistoryItems } from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import { AI_CATEGORIES } from '../data/categories';
import type { HealthStatus, HistoryItem } from '../types';

export const ToolsPage: React.FC = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [recentTools, setRecentTools] = useState<HistoryItem[]>([]);

  useEffect(() => {
    fetchHealth()
      .then((res) => {
        setHealth(res);
        setHealthError(false);
      })
      .catch(() => setHealthError(true));

    loadHistoryItems(user?.uid).then((items) => {
      setRecentTools(items.filter((i) => i.type === 'tool').slice(0, 4));
    });
  }, [user?.uid]);

  const categories = ['All', ...Array.from(new Set(AI_TOOLS.map((t) => t.category)))];
  const registeredCategories = AI_CATEGORIES.filter((category) =>
    AI_CATEGORY_IDS.includes(category.id)
  );

  const filtered = AI_TOOLS.filter((tool) => {
    const matchesCat = category === 'All' || tool.category === category;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      tool.title.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      tool.category.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-xs font-semibold text-indigo-200">
          <Layers className="w-3.5 h-3.5 text-cyan-300" />
          AI Productivity Dashboard
        </div>
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Explore Specialized <span className="gradient-text">AI Tools</span>
            </h1>
            <p className="mt-2 text-slate-400 max-w-2xl text-sm sm:text-base">
              Pick a tool below to launch an interactive, prompt-engineered workspace powered by Google Gemini AI.
            </p>
          </div>
          <StatusBanner health={health} error={healthError} />
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-white">AI Categories</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {registeredCategories.map((category) => (
            <Link
              key={category.id}
              to={`/categories/${category.id}`}
              className="glass-card rounded-2xl p-5 border border-white/10 hover:border-cyan-400/40 transition"
            >
              <h3 className="font-bold text-white">{category.title}</h3>
              <p className="text-sm text-slate-400 mt-2">{category.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Filter Toolbar */}
      <div className="glass-card rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
                category === cat
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-indigo-500/25'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search AI tools..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#070c21] border border-indigo-200/15 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/50"
          />
        </div>
      </div>

      {/* Tool Cards Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((tool, index) => (
            <ToolCard key={tool.id} tool={tool} index={index} />
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-3xl p-10 text-center space-y-2">
          <Sparkles className="w-8 h-8 text-indigo-300 mx-auto" />
          <p className="text-white font-semibold">No tools matched your search.</p>
          <p className="text-sm text-slate-400">Try clearing the filter to view all five AI tools.</p>
        </div>
      )}

      {/* Recent Runs */}
      {recentTools.length > 0 && (
        <div className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-cyan-300" />
              Recent Tool Generations
            </h2>
            <Link to="/history" className="text-sm font-medium text-indigo-300 hover:text-white transition">
              View All History →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recentTools.map((item) => {
              const meta = getToolById(item.toolId);
              return (
                <Link
                  key={item.id}
                  to={meta ? `/tools/${meta.id}` : '/history'}
                  className="glass-card rounded-2xl p-4 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-indigo-300">
                      {meta?.shortTitle || 'AI Tool'}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white truncate">{item.title}</p>
                  <p className="text-xs text-slate-400 line-clamp-2">{item.summary}</p>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
