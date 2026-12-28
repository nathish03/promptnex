# PromptNax

> **Gen AI with Prompts – Better Prompts, Better Answers.**

A full-stack, modern AI SaaS platform powered by **Google Gemini AI**, combining a live conversational AI chat workspace with five specialized AI productivity tools.

## Features

- **Live AI Chat Workspace** — Enter to send, Shift + Enter for new line, suggested prompts, markdown rendering, copy, regenerate, clear chat, loading animation, and persistent chat history.
- **Five Specialized AI Tools**:
  1. **My Exam Study Planner** — Daily timetable, subject-wise schedule, chapter completion plan, revision schedule, practice sessions, and exam tips.
  2. **Explain a Hard Topic in Simple Tamil** — Supports **Tamil**, **English**, and **Tanglish** with step-by-step breakdown, real-life examples, important points, summary, and practice questions.
  3. **Weak Prompt vs Strong Prompt** — Score comparison, weak prompt analysis, ready-to-copy strong prompt, explanation of improvements, and example expected output.
  4. **My Interview Practice Partner** — Role-specific questions, sample answers, self-practice prompts, answer improvement suggestions, and preparation tips.
  5. **Healthy Hostel Food Planner on a Small Budget** — Budget-constrained INR meal plan (breakfast, lunch, snacks, dinner), cost breakdown, nutrition highlights, and hostel-friendly prep tips.
- **Authentication & History** — Email/password Sign Up & Login with validation and password visibility toggles. Automatically uses **Firebase Auth + Cloud Firestore** when configured, with seamless **Local Account & Local Storage** fallback.
- **Premium Dark SaaS Design** — Dark navy theme, purple & electric-blue gradients, glassmorphism panels, custom PromptNax geometric logo, and responsive layouts across mobile, tablet, and desktop.

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS v4, React Router, Lucide React, React Markdown, Firebase (optional)
- **Backend:** Node.js, Express.js, TypeScript, `@google/genai` (Google Gemini API), Zod, Helmet, CORS, Express Rate Limit

## Quick Start

### 1. Install Dependencies

```powershell
cd backend
npm install

cd ..\frontend
npm install
```

### 2. Configure Environment Variables

**Backend (`backend/.env`):** Copy `backend/.env.example` to `backend/.env` and add your Gemini API key:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
```

Get a Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey).

**Frontend (`frontend/.env`, optional):** Copy `frontend/.env.example` to `frontend/.env` only if you want to enable Firebase Authentication & Cloud Firestore history sync.

### 3. Run Locally

```powershell
# Start both servers in separate windows (Windows)
.\start.ps1
```

Or run them manually:

```powershell
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Health Check: `http://localhost:5000/api/health`
