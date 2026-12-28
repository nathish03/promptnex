import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Mail,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';

const FAQS = [
  {
    q: 'How do I connect my Google Gemini API key?',
    a: 'Copy backend/.env.example to backend/.env, paste your Gemini API key into GEMINI_API_KEY, and restart the backend server. Your key stays secure on the server side.',
  },
  {
    q: 'Is Firebase Authentication required to use PromptNax?',
    a: 'No. If Firebase credentials are configured in frontend/.env, PromptNax automatically uses Firebase Auth and Firestore. Otherwise, it runs in seamless Local Account Mode using browser storage.',
  },
  {
    q: 'Can the Topic Explainer respond in Tamil and Tanglish?',
    a: 'Yes! You can switch cleanly between Tamil (தமிழ் script), Tanglish (Tamil in English letters), and simple English with step-by-step breakdowns and real-life examples.',
  },
  {
    q: 'Where are my chats and tool outputs stored?',
    a: 'By default they are stored locally in your browser via localStorage. When Firebase is configured and you are logged in, tool runs and chats also sync to Cloud Firestore.',
  },
];

export const ContactPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setSubmitted(false);
      setError('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSubmitted(false);
      setError('Please enter a valid email address.');
      return;
    }
    if (message.trim().length < 10) {
      setSubmitted(false);
      setError('Please enter a message of at least 10 characters.');
      return;
    }
    setError(null);
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-xs font-semibold text-indigo-200">
          <Mail className="w-3.5 h-3.5 text-cyan-300" />
          Get in Touch
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
          Contact <span className="gradient-text">PromptNax</span>
        </h1>
        <p className="text-sm sm:text-base text-slate-400">
          Have feedback, a new AI tool idea, or a setup question? Reach out anytime.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form onSubmit={handleSubmit} className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-8 space-y-4" noValidate>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-cyan-300" />
            Send a Message
          </h2>

          {submitted && (
            <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/30 p-4 flex items-start gap-3 text-sm text-emerald-100">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Message received!</p>
                <p className="text-xs text-emerald-200/80 mt-0.5">
                  Thank you for contacting PromptNax. We recorded your message locally (connect an email service like Resend/Nodemailer for production delivery).
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                required
                aria-required="true"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Karthik Raja"
                className="w-full rounded-xl bg-[#070c21]/90 border border-indigo-200/18 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                aria-required="true"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#070c21]/90 border border-indigo-200/18 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Subject
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Feature idea / Setup help / Feedback"
              className="w-full rounded-xl bg-[#070c21]/90 border border-indigo-200/18 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Message
            </label>
            <textarea
              rows={5}
              required
              aria-required="true"
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Tell us how we can help..."
              className="w-full rounded-xl bg-[#070c21]/90 border border-indigo-200/18 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-indigo-400/60"
            />
          </div>

          {error && (
            <div role="alert" className="rounded-xl bg-rose-500/10 border border-rose-400/30 p-3 flex items-start gap-2.5 text-xs text-rose-100">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            className="gradient-btn inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold text-white cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Send Message
          </button>
        </form>

        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card rounded-3xl p-6 space-y-3">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-violet-300" />
              Frequently Asked Questions
            </h2>
            <div className="space-y-2.5 pt-1">
              {FAQS.map((faq, idx) => (
                <div key={idx} className="rounded-xl border border-white/10 bg-white/[0.03] overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-4 py-3 text-left flex items-center justify-between gap-2 text-sm font-semibold text-white cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <div className="px-4 pb-3.5 text-xs text-slate-300 leading-relaxed border-t border-white/5 pt-2.5">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
