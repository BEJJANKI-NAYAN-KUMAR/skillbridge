# SkillBridge — AI-Powered Personalised Learning Gap Identifier

SkillBridge is a full-stack EdTech SaaS web application built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Prisma ORM**, and **SQLite** (no Supabase anywhere).

It provides a complete, data-grounded workflow for students to assess technical skills using a **verified local question bank (550 MCQs + 110 coding problems across 11 domains)**, analyze real career gaps against job descriptions, generate a personalised learning roadmap synced with an interactive calendar, and track progress with Recharts analytics.

---

## Features

- **Authentication & Isolation**: Registration, login, logout, `bcryptjs` password hashing, signed `HttpOnly` JWT sessions (`jose`), server-side route protection, and strict ownership checks on every API endpoint.
- **Verified Predefined Question Bank**: Stored in SQLite via Prisma across **11 domains** (`Programming`, `Web Development`, `Data Structures & Algorithms`, `DBMS & SQL`, `Artificial Intelligence`, `Machine Learning`, `Data Science`, `Cybersecurity`, `Cloud Computing`, `Operating Systems`, `Computer Networks`) — **50 verified MCQs and 10 coding questions per domain (660 total items)**.
- **Assessment Engine**:
  - Multi-domain selection with subtopic previews and configurable timer (minimum 30 minutes).
  - Always generates **exactly 10 unique MCQs and 2 unique coding problems** from the local question bank with zero AI dependency.
  - One-question-at-a-time MCQ UI with Previous/Next, question palette, flag for review, auto-save, refresh recovery, and automatic submit on timer expiry.
  - Answer keys and hidden test cases are stripped on the backend during active attempts.
- **Monaco Coding Editor + Honest Judge0 Integration**:
  - Multi-language editor (Python, JavaScript, Java, C++, C) with starter code and sample test cases.
  - Remote code execution via Judge0 when `JUDGE0_API_URL` is configured.
  - **Never executes untrusted code on the main web server.** When Judge0 is unconfigured, code submissions are saved honestly with `UNVERIFIED_NO_EXECUTOR` status and results do not fabricate a tested score.
- **Assessment Evaluation & Skill Classification**:
  - 50% MCQ + 50% Coding weighting when coding execution is verified (clearly flagged otherwise).
  - Tiers: **Bot / Beginner (0–39%)**, **Average (40–59%)**, **Good (60–79%)**, **Pro (80–100%)**.
  - Strong/weak topic breakdown, explanations, domain chart, and `StudentSkill` updates.
- **Career Gap Analysis**: Paste any job role and description to extract requirements and classify them into **Skills You Have**, **Skills to Improve**, and **Missing Skills** based strictly on verified assessment records. Unassessed skills are never marked mastered.
- **Personalised Learning Roadmap & Interactive Calendar**: 3-phase action plans with edit, delete, complete, reschedule, and regenerate workflows synced bidirectionally with Month/Week/Day calendar views.
- **SkillBridge AI Assistant**: Conversational mentor backed by real student database context (using Gemini API when `GEMINI_API_KEY` is configured, or honest database-fact responses when unset).
- **Progress Analytics**: Recharts visualizations (score history, domain performance, weekly study minutes) backed exclusively by real database records with clear empty states.

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | SQLite file path for local dev (`file:./dev.db`) |
| `AUTH_SECRET` | Yes | Random secret for signing JWT session cookies |
| `GEMINI_API_KEY` | Optional | Enables Google Gemini AI for career extraction, roadmap design, evaluation summaries, and chatbot |
| `GEMINI_MODEL` | Optional | Gemini model ID (default: `gemini-2.5-flash`) |
| `JUDGE0_API_URL` | Optional | Judge0 CE endpoint URL (RapidAPI or self-hosted) for remote code execution |
| `JUDGE0_API_KEY` | Optional | RapidAPI key if using hosted Judge0 |
| `JUDGE0_API_HOST` | Optional | RapidAPI host header if using hosted Judge0 |
| `GOOGLE_CLIENT_ID` | Optional | Placeholder for optional Google OAuth integration |
| `GOOGLE_CLIENT_SECRET` | Optional | Placeholder for optional Google OAuth integration |

### 3. Setup and seed the database

```bash
npm run db:setup
```

This runs `prisma generate`, `prisma db push`, and `tsx prisma/seed.ts` (idempotent) to populate all 11 domains, 66 skills, 550 MCQs, and 110 coding problems.

### 4. Start the development server

```bash
npm run dev
```

Open `http://localhost:3000`.

---

## Deployment Option A: Render Blueprint (Easiest — Zero Terminal Commands)

1. Sign in at [dashboard.render.com](https://dashboard.render.com).
2. Click **New → Blueprint**.
3. Select your GitHub repository **`BEJJANKI-NAYAN-KUMAR/skillbridge`**.
4. Render automatically reads [`render.yaml`](render.yaml), creates a **Render Postgres** database (`skillbridge-db`), generates `AUTH_SECRET`, builds the app, pushes the schema, seeds all **11 domains, 66 skills, 550 MCQs, and 110 coding problems**, and starts the live HTTPS web service.
5. Click **Apply** and wait a few minutes for your live `*.onrender.com` URL.

> **Free-tier notes:** Render Free web services spin down after 15 minutes of inactivity (first load after idle takes ~1 minute), and Free Render Postgres databases expire after 30 days.
> To enable optional AI or code execution later, add `GEMINI_API_KEY`, `JUDGE0_API_URL`, `JUDGE0_API_KEY`, and `JUDGE0_API_HOST` under **Environment** in your Render Web Service settings.

---

## Deployment Option B: Vercel + Neon PostgreSQL

Local development continues to use SQLite (`prisma/schema.prisma`), while Vercel production automatically uses PostgreSQL via **`prisma/schema.postgresql.prisma`** and **`vercel.json`**.

1. **Create a Neon PostgreSQL database**
   - Sign in at [neon.tech](https://neon.tech), create a new free project, and copy the PostgreSQL connection string (`DATABASE_URL`).

2. **Push schema & seed the question bank (run once)**
   From your local machine (pointing `DATABASE_URL` at your Neon database):
   ```bash
   DATABASE_URL="postgresql://YOUR_NEON_URL" npm run db:setup:pg
   ```
   This pushes all 18 relational models and seeds **11 domains, 66 skills, 550 MCQs, and 110 coding problems**.

   *(Run `npm run db:generate` afterward if you want to switch your local generated client back to SQLite.)*

3. **Import and deploy on Vercel**
   - Go to [vercel.com/new](https://vercel.com/new) and import `BEJJANKI-NAYAN-KUMAR/skillbridge`.
   - Vercel detects `vercel.json` automatically and runs `npm run build:vercel` (`prisma generate --schema=prisma/schema.postgresql.prisma && next build`).
   - Add these **Environment Variables** in Vercel:
     - `DATABASE_URL` — your Neon PostgreSQL connection string
     - `AUTH_SECRET` — strong random string (`openssl rand -base64 32`)
     - `GEMINI_API_KEY` *(optional)* — enables Gemini AI personalisation, gap analysis, roadmap generation, and chatbot
     - `JUDGE0_API_URL` *(optional)*, `JUDGE0_API_KEY` *(optional)*, `JUDGE0_API_HOST` *(optional)* — enables remote coding execution
   - Click **Deploy**.

