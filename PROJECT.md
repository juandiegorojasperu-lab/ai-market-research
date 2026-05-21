# AI Market Research Assistant

A Next.js MVP that fires parallel market research calls to three leading AI models and synthesizes the results into a single cross-validated recommendation.

---

## What Was Built

### API Route — `app/api/research/route.js`

Accepts a `POST /api/research` request with `{ idea: string }`.

1. Fires **3 parallel calls** via `Promise.all()` to:
   - **Claude 3.5 Sonnet** (Anthropic SDK)
   - **GPT-4o** (OpenAI SDK)
   - **Gemini 1.5 Pro** (Google Generative AI SDK)
2. Each model returns a JSON report with: `targetCustomer`, `competitors` (3 items), `gtmStrategy`, `confidenceNote`.
3. Makes a **4th synthesis call** to Claude, passing all three reports and requesting: `customerConsensus`, `customerAgreement`, `competitorNote`, `gtmConsensus`, `gtmAgreement`, `conflicts`, `recommendation`.
4. Returns all 4 results to the frontend in a single response.

Error handling: if any individual model returns malformed JSON or fails, that card shows an isolated error — the rest of the app continues unaffected.

### Frontend — `app/page.jsx`

- Dark UI built with Tailwind CSS
- Textarea input for the business idea + **Run Research** button
- Live progress bar and per-agent status indicators while loading
- **3 side-by-side agent cards** — color-coded by model:
  - Orange top border → Claude
  - Green top border → GPT-4o
  - Blue top border → Gemini
- **Synthesis section** below the cards with:
  - Consensus badges: `✓ Consensus` / `⚡ Diverges` / `✗ No Agreement`
  - Conflict/contradiction list (yellow callout box)
  - Final recommendation in a highlighted box

### Supporting Files

| File | Purpose |
|------|---------|
| `.env.example` | Placeholder API key names to copy into `.env.local` |
| `app/layout.tsx` | Root layout with correct page title and Geist font |
| `app/globals.css` | Tailwind base styles |

---

## How to Access It

### Prerequisites

- Node.js 18+ installed
- API keys for Anthropic, OpenAI, and Google AI

### Setup

```bash
# 1. Navigate to the project folder
cd "AI Applications for Business/ai-market-research"

# 2. Copy the env example and fill in your keys
copy .env.example .env.local
```

Open `.env.local` and replace the placeholders:

```env
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...
GOOGLE_AI_API_KEY=AIza...
```

### Run in Development

```bash
npm run dev
```

Open your browser at: **http://localhost:3000**

### Build for Production

```bash
npm run build
npm start
```

---

## Project Structure

```
ai-market-research/
├── app/
│   ├── api/
│   │   └── research/
│   │       └── route.js       # Parallel API calls + synthesis
│   ├── globals.css
│   ├── layout.tsx
│   └── page.jsx               # Main UI
├── .env.example               # Key names — copy to .env.local
├── package.json
└── PROJECT.md                 # This file
```

---

## API Keys Required

| Variable | Where to get it |
|----------|----------------|
| `ANTHROPIC_API_KEY` | console.anthropic.com |
| `OPENAI_API_KEY` | platform.openai.com/api-keys |
| `GOOGLE_AI_API_KEY` | aistudio.google.com/apikey |
