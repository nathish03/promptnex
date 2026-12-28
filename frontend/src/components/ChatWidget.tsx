import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Check,
  Copy,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  User,
} from 'lucide-react';
import { sendChatMessage } from '../lib/api';
import {
  clearChatMessages,
  loadChatMessages,
  saveChatMessages,
  saveHistoryItem,
} from '../lib/storage';
import { useAuth } from '../context/AuthContext';
import type { ChatMessage } from '../types';
import { SUGGESTED_PROMPTS } from '../data/tools';
import { MarkdownView } from './MarkdownView';
import { TypingResponse } from './TypingResponse';

interface ChatWidgetProps {
  externalPrompt?: { text: string; nonce: number } | null;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ externalPrompt }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatMessages());
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [typingMessageId, setTypingMessageId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    saveChatMessages(messages);
    if (messages.length > 0) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [messages, loading]);

  useEffect(() => {
    if (externalPrompt?.text) {
      handleSend(externalPrompt.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalPrompt?.nonce]);

  const resizeTextarea = (el: HTMLTextAreaElement) => {
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  };

  const executeGeminiCall = async (historyForApi: ChatMessage[]) => {
    setLoading(true);
    abortRef.current = new AbortController();
    try {
      const apiMessages = historyForApi
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, content: m.content }));

      const res = await sendChatMessage(apiMessages, abortRef.current.signal);

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content: res.reply,
        model: res.model,
        timestamp: res.timestamp,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      setTypingMessageId(assistantMsg.id);

      const lastUserMsg = [...historyForApi].reverse().find((m) => m.role === 'user');
      if (lastUserMsg) {
        saveHistoryItem(
          {
            type: 'chat',
            title: lastUserMsg.content.slice(0, 70),
            summary: res.reply.replace(/[#*`]/g, '').slice(0, 140),
            payload: {
              question: lastUserMsg.content,
              answer: res.reply,
              model: res.model,
            },
          },
          user?.uid
        ).catch(() => {});
      }
    } catch (error) {
      if (abortRef.current?.signal.aborted) return;
      const message =
        error instanceof Error
          ? error.message
          : 'Something went wrong while contacting Google Gemini AI.';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: message,
          isError: true,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleSend = async (rawText?: string) => {
    const text = (rawText ?? input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }

    await executeGeminiCall(nextHistory);
  };

  const handleRegenerate = async () => {
    if (loading || messages.length === 0) return;

    // Find the last user message and drop trailing assistant replies after it
    let lastUserIdx = -1;
    for (let i = messages.length - 1; i >= 0; i--) {
      if (messages[i].role === 'user') {
        lastUserIdx = i;
        break;
      }
    }
    if (lastUserIdx === -1) return;

    const truncated = messages.slice(0, lastUserIdx + 1);
    setMessages(truncated);
    await executeGeminiCall(truncated);
  };

  const handleClear = () => {
    setMessages([]);
    setTypingMessageId(null);
    clearChatMessages();
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.focus();
    }
  };

  const handleNewChat = () => {
    handleClear();
  };

  const handleStop = () => {
    abortRef.current?.abort();
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const lastAssistantId = [...messages].reverse().find((m) => m.role === 'assistant')?.id;

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="glass-panel rounded-3xl overflow-hidden shadow-2xl shadow-indigo-950/60">
        {/* Top bar */}
        <div className="px-5 py-3.5 border-b border-indigo-200/10 flex items-center justify-between gap-3 bg-white/[0.02]">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-violet-400/90" />
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-400/90" />
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400/90" />
            </div>
            <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5 ml-1">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
              Powered by Google Gemini AI
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-indigo-500/20 border border-white/10 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">New Chat</span>
            </button>
            {messages.length > 0 && (
              <>
                <span className="hidden sm:inline text-[11px] text-slate-400">
                  {messages.filter((m) => m.role === 'user').length} prompt
                  {messages.filter((m) => m.role === 'user').length === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={handleClear}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-rose-200 hover:bg-rose-500/15 border border-white/10 transition cursor-pointer"
                  title="Clear chat history"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Clear Chat
                </button>
              </>
            )}
          </div>
        </div>

        {/* Message History */}
        {messages.length > 0 && (
          <div className="max-h-[420px] overflow-y-auto px-5 py-5 space-y-5 bg-[#050814]/40">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 animate-fade-up ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shrink-0 mt-0.5 shadow-md shadow-indigo-500/25">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-[82%] rounded-2xl px-4 py-3.5 ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-br from-violet-600/85 to-blue-600/85 text-white rounded-tr-sm shadow-lg shadow-indigo-900/30'
                      : msg.isError
                      ? 'bg-rose-500/10 border border-rose-400/30 text-rose-100 rounded-tl-sm'
                      : 'bg-white/[0.045] border border-indigo-200/12 text-slate-100 rounded-tl-sm'
                  }`}
                >
                  {msg.role === 'user' ? (
                    <p className="text-sm sm:text-[15px] whitespace-pre-wrap leading-relaxed">
                      {msg.content}
                    </p>
                  ) : msg.isError ? (
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  ) : (
                    msg.id === typingMessageId ? (
                      <TypingResponse
                        key={msg.id}
                        text={msg.content}
                        className="promptpro-markdown"
                        renderComplete={(text) => <MarkdownView content={text} />}
                      />
                    ) : (
                      <MarkdownView content={msg.content} />
                    )
                  )}

                  {msg.role === 'assistant' && (
                    <div className="mt-3 pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400">
                        {msg.isError ? 'Action required' : `PromptNax • ${msg.model || 'Gemini AI'}`}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {!msg.isError && (
                          <button
                            type="button"
                            onClick={() => handleCopy(msg.id, msg.content)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-400" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                Copy
                              </>
                            )}
                          </button>
                        )}
                        {msg.id === lastAssistantId && (
                          <button
                            type="button"
                            disabled={loading}
                            onClick={handleRegenerate}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium text-indigo-200 hover:text-white hover:bg-indigo-500/20 transition cursor-pointer disabled:opacity-50"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Regenerate
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4 text-slate-200" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-3 items-start animate-fade-up">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-violet-600 to-cyan-500 flex items-center justify-center shrink-0 shadow-md shadow-indigo-500/25">
                  <Sparkles className="w-4 h-4 text-white animate-pulse" />
                </div>
                <div className="rounded-2xl rounded-tl-sm bg-white/[0.045] border border-indigo-200/12 px-4 py-3.5 flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                  <span className="text-xs text-slate-300">Gemini AI is thinking...</span>
                  <button
                    type="button"
                    onClick={handleStop}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium text-rose-200 hover:bg-rose-500/15 transition cursor-pointer"
                  >
                    <Square className="w-3 h-3" />
                    Stop Generating
                  </button>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
        )}

        {/* Prompt Input Area */}
        <div className="p-4 sm:p-5">
          <div className="prompt-input-ring rounded-2xl bg-[#070c21]/90 border border-indigo-200/18 p-3 sm:p-4 transition-all">
            <textarea
              ref={textareaRef}
              rows={messages.length === 0 ? 3 : 2}
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                resizeTextarea(e.target);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything or describe what you want to create..."
              className="w-full resize-none bg-transparent text-slate-100 placeholder:text-slate-400/80 text-sm sm:text-base leading-relaxed focus:outline-none"
              disabled={loading}
            />
            <div className="mt-3 pt-2.5 border-t border-white/5 flex items-center justify-between gap-3">
              <span className="text-[11px] sm:text-xs text-slate-400">
                Press <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 font-mono text-[10px]">Enter</kbd> to send •{' '}
                <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-slate-200 font-mono text-[10px]">Shift + Enter</kbd> for new line
              </span>

              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || loading}
                className="gradient-btn inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold text-white cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed disabled:transform-none"
                aria-label="Send prompt"
              >
                <span className="hidden sm:inline">{loading ? 'Generating...' : 'Send'}</span>
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Suggested Prompts */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {SUGGESTED_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={loading}
                onClick={() => handleSend(prompt)}
                className="px-3.5 py-2 rounded-xl text-xs sm:text-[13px] font-medium text-slate-200 bg-white/[0.04] hover:bg-indigo-500/20 border border-indigo-200/12 hover:border-indigo-400/40 transition-all cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
