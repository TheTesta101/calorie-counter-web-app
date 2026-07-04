# SnapCal 📸🍽️

A mobile-first web app for tracking calories and macros from photos. Snap a picture of your food, Claude estimates the calories, protein, carbs, and fat, and the app logs it and tracks your intake over time. A one-tap **Advice** feature has Claude review your recent logs and give personalized, practical suggestions.

## Features

- **Photo analysis** — take a photo (or pick one from your gallery); Claude Opus identifies the food, estimates portions, and returns calories + macros as structured JSON. You can tweak the numbers before saving.
- **Daily log** — running totals for today with a protein/carbs/fat breakdown bar, plus per-meal entries you can delete.
- **History** — a 7-day calorie chart and day-by-day totals with macro breakdowns.
- **Personalized advice** — sends your last two weeks of logs to Claude, which responds as a supportive nutrition coach with specific, actionable tips (not medical advice).

Logs are stored in your browser's `localStorage` — no account, no database. The Anthropic API key stays server-side in Next.js API routes and never reaches the browser.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` with your Anthropic API key (get one at [platform.claude.com](https://platform.claude.com)):

   ```bash
   cp .env.example .env.local
   # then edit .env.local:
   # ANTHROPIC_API_KEY=sk-ant-...
   ```

3. Run the dev server:

   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000). To use it from your phone on the same network, open `http://<your-computer-ip>:3000` — the camera button opens your phone's camera directly.

## Deploying

Any Next.js host works (e.g. Vercel). Set the `ANTHROPIC_API_KEY` environment variable in your hosting dashboard. Since logs live in the browser, each device keeps its own history.

## Tech

- Next.js (App Router) + TypeScript + Tailwind CSS
- `@anthropic-ai/sdk` calling `claude-opus-4-8` with vision input and structured outputs
- Client-side image compression (canvas, ≤1568px JPEG) to keep uploads fast

## API routes

| Route | Method | Purpose |
|---|---|---|
| `/api/analyze` | POST `{ image: base64, mediaType }` | Returns `{ dishName, items[], totalCalories, protein_g, carbs_g, fat_g, confidence, notes }` |
| `/api/advice` | POST `{ days[], recentEntries[] }` | Returns `{ advice }` — markdown-formatted coaching based on your logs |
