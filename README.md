# AFTERIMAGE — AI-Powered Digital Identity Recovery System

> **"Your digital identity deserves a recovery plan."**

AFTERIMAGE is a privacy-first, AI-assisted cybersecurity platform that helps individuals respond calmly and systematically after a digital identity compromise. It combines deterministic recovery triage rules, an interactive React Flow identity dependency map, a bilingual (English & Hindi) Gemini-powered explanation copilot, a recovery task tracker, and a printable zero-secret Emergency Kit.

---

## Core Capabilities

1. **Overview Dashboard** — Live session recovery status, active incident summary, progress metrics, top priority actions, identity dependency count, readiness score, and a one-click **Try Interactive Demo** walkthrough.
2. **Emergency Center** — Supports 6 incident types (*Primary email compromised*, *Social media account takeover*, *Phone stolen*, *Credentials exposed*, *Online impersonation*, *Financial account at risk*) and 5 triage questions to generate a deterministic, rule-prioritized recovery plan with official portal links and rationale.
3. **Digital Identity Map (React Flow)** — Interactive dependency graph allowing users to manually add/remove account categories (*Primary Email*, *Banking*, *Social Media*, *Messaging*, *Cloud Storage*, *Shopping*, *Other*), connect dependencies, mark accounts at risk, and identify root trust anchors.
4. **AI Recovery Copilot** — Uses Google's `@google/genai` (`gemini-4-hydrogen`) on the server side (`POST /api/copilot/explain`) for plain-language explanations and progress summaries in **English** and **Hindi**, with client- and server-side secret filtering and automatic predefined deterministic fallback guidance if AI is unavailable.
5. **Recovery Tracker** — Interactive task management across `Pending`, `In Progress`, `Completed`, and `Needs Assistance` states with status filters and a Next Recommended Action prompt.
6. **Emergency Kit** — Printable and downloadable `.txt` recovery summary containing affected categories, prioritized actions, completed/pending statuses, official India cyber safety links, and future prevention steps—without ever storing passwords, OTPs, or recovery codes.
7. **Readiness Assessment** — Transparent weighted preparedness checklist with clear disclosure that checklist completion is not a guarantee of account security.
8. **Privacy Center & India Cyber Safety Resources** — Clear data-handling disclosures, ephemeral session reset, and verified Indian reporting channels (`https://cybercrime.gov.in/`, helpline `1930`, emergency `112`).

---

## Responsible Design Boundaries

- **No fake scanning or breach detection**: Accounts and dependencies are manually entered by the user.
- **Zero credential collection**: Never requests passwords, OTPs, PINs, tokens, or recovery codes.
- **Deterministic safety priorities**: Critical recovery order comes from vetted TypeScript rules, never AI guesswork.
- **No automated reporting**: AFTERIMAGE never submits cybercrime reports or contacts authorities automatically.
- **Server-side Gemini integration**: `GEMINI_API_KEY` stays strictly on the server (`/server/geminiCopilot.ts`), never in browser bundles.

---

## Local Setup

### Prerequisites

- Node.js 20+ (Node 22 recommended)
- npm
- Optional: A `GEMINI_API_KEY` for live AI explanations in the Recovery Copilot (if omitted, AFTERIMAGE automatically provides vetted predefined guidance in English and Hindi).

### Install & Run

```bash
npm install
cp .env.example .env
# Add your GEMINI_API_KEY to .env if testing live Gemini explanations
npm run dev
```

The Express + Vite server runs on `http://localhost:3000`.

### Build & Lint

```bash
npm run lint
npm run build
npm start
```

---

## GitHub & Vercel Deployment

This repository includes `api/copilot.ts` and `vercel.json` for zero-config Vercel deployment alongside `server.ts` for Node/Cloud Run hosting.

1. Push the project to a GitHub repository.
2. Import the repository in **Vercel**.
3. Framework Preset: **Vite** (`npm run build`, output directory `dist`).
4. Add `GEMINI_API_KEY` under **Project Settings → Environment Variables**.
5. Deploy. Requests to `/api/copilot/explain` are routed to the serverless function in `/api/copilot.ts`.
