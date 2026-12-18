# AI Tutor for Question Sets — Prototype

A Vite + React + TypeScript + Tailwind CSS v4 prototype inspired by the supplied participation-activity screenshot.

## Features

- Recreated question-set layout with a code block, multiple-choice answers, and feedback panel.
- Three selectable student profiles:
  - **Alex Morgan — Experienced:** 18 months, 142 completed activities, broad prior topic exposure.
  - **Jamie Chen — New:** first session, no platform history or assumed prior knowledge.
  - **Taylor Brooks — Regular:** four months, 36 activities, intermediate familiarity.
- Four sample programming questions across while loops and for loops.
- Correct answers show brief positive feedback. The authored explanation stays inside **Explain more**.
- Incorrect answers immediately request a profile-aware explanation from OpenRouter. The explanation remains hidden until **Explain more** is expanded.
- If no API key is configured or the API request fails, a clearly labelled local demo explanation is used so the prototype remains explorable.

## Run locally

Requirements: Node.js 20+ and npm.

```bash
npm install
cp .env.example .env
```

Open `.env` and add your OpenRouter key:

```env
OPENROUTER_API_KEY=your_key_here
OPENROUTER_MODEL=deepseek/deepseek-v4.1-flash-1214
PORT=3001
```

Then run:

```bash
npm run dev
```

Open http://localhost:5173.

The Vite development server proxies `/api` requests to the Express server on port 3001. The OpenRouter key is only read by the server; it is never exposed through a `VITE_` variable or sent to the browser.

## Model and API

The default model is `deepseek/deepseek-v4.1-flash-1214`. You can change it using `OPENROUTER_MODEL` in `.env`.

The server sends the model:
- The selected answer and correct answer.
- The current question and answer choices.
- The question's authored explanation.
- The active student's learning history and preferred teaching approach.

The model is instructed to produce a short Markdown explanation, focus on the misconception, and use the authored explanation as its source of truth.

## Important prototype boundaries

- The profile histories and question content are sample data in `src/data.ts`, not connected to a real student account or LMS.
- The API is called when an incorrect answer is submitted, not when the student opens **Explain more**. This lets the tutor prepare the explanation while keeping it visually collapsed.
- Correct answers do not trigger an AI call; their authored explanation is revealed on demand.
- The local fallback is for demonstration only. It is not an AI response and is explicitly labelled as such.
- For production, add authentication, request rate limits, server-side logging/monitoring, privacy review, content/version identifiers, and an evaluation set reviewed by the pedagogy/content team. Avoid sending unnecessary personal data to the model.

## Project structure

```text
src/
  App.tsx       Main question-set experience and profile switching
  data.ts       Sample questions and student profiles
  styles.css    Tailwind v4 import plus custom interface styling
  types.ts      Shared TypeScript types
server/
  index.js      Express API proxy for OpenRouter
```
