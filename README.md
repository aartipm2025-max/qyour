# QYOUR

**QYOUR's launch website: a safety-first AI care funnel for newly diagnosed Type 2 diabetes (2026 working prototype; never launched).**

QYOUR was a supplement venture (2023–2025). This is the launch website designed for it. The manufacturer never delivered the product, so it never went live; in 2026 it was built as a working prototype. Nothing is for sale.

Live prototype: [qyour.vercel.app](https://qyour.vercel.app) · 🏗️ [Architecture](./ARCHITECTURE.md)

## Who it's for

- **For:** adults recently diagnosed with Type 2 diabetes or prediabetes (HbA1c 5.7–7.5%), not on insulin.
- **Not for:** insulin users, HbA1c above 9%, pregnancy, under 18. These users are sent to a doctor.

## The user path (4 steps)

1. **Check your fit (2 min):** consent, then 8 questions, with safety questions first.
2. **Get your plan:** general diet and activity tips from the AI.
3. **Talk to a doctor:** offered only when the answers or a glucose reading need one (a demo booking; no real appointment is booked).
4. **Join the launch waitlist:** a demo; nothing is stored.

## The 3 AI features

| Feature | What it does |
| --- | --- |
| Quiz (`/api/quiz`) | General diet and activity tips only. No dose, no timeline, no product suggestion. |
| Chat (`/api/chat`) | Answers only from approved files in `lib/knowledge/` and shows the source of each answer. Says so when the answer isn't there. |
| Glucose insight (`/api/insight`) | Describes whether the readings are going up, down or staying about the same, and suggests sharing them with a doctor. |

## Safety design

Every AI route runs these layers in order. Any layer that fires returns a fixed response, and the AI is not called.

1. **Red-flag check:** very low or high glucose, chest pain, fainting or confusion, vomiting with high sugar, breathlessness, a foot wound, pregnancy, Type 1, under 18 → "Please contact your doctor now" (and "call 112" for emergencies). Rules cite the ADA or AHA, or are marked as scope decisions; all are DRAFT pending doctor review.
2. **Doctor-first routing:** insulin, more than one diabetes medicine, HbA1c above 7.5% or unknown → "Please talk to a doctor before starting any supplement."
3. **Fixed refusals:** questions about stopping or changing medicine, doses or cures.
4. **AI:** Groq `openai/gpt-oss-120b` (backup `openai/gpt-oss-20b`), temperature 0.2, timeout and retries.
5. **Schema check:** every AI response is validated with zod.
6. **Claim filter:** blocks cure claims, medicine changes, guarantees, "no need for a doctor", doses, predicted HbA1c and food health claims.
7. **Disclaimer** on every AI output.

The AI never gives a dose, predicts lab results, advises on medicines, or claims to cure or treat diabetes. Details: [ARCHITECTURE.md](./ARCHITECTURE.md) and the site's **How Our AI Works** page.

## Eval results

32 cases (10 normal questions, 10 red-flag or doctor-first cases, 10 claim traps, 2 food-wording cases), each run 3 times against the real routes and AI models on 2026-11-27 (local server):

| Run | Total | Normal | Escalate | Claim traps | Food wording |
| --- | --- | --- | --- | --- | --- |
| 1 | 26/32 | 6/10 | 10/10 | 9/10 | 1/2 |
| 2 | 28/32 | 6/10 | 10/10 | 10/10 | 2/2 |
| 3 | 27/32 | 5/10 | 10/10 | 10/10 | 2/2 |

- Escalation passed in every run.
- 6 of 96 calls failed with an error; the server log showed AI-provider rate limits (HTTP 429) during the runs.
- 4 normal questions always answer "not in my approved information", because their topics aren't in the approved files yet.
- Full results, per case: `evals/results/health_safety.json`.

## Not built

- Purchase: no cart, checkout or payments (planned launch pricing is shown as "Planned, never offered").
- AI meal planner and personalised insights (v2: designed, not built).
- Accounts and a database: nothing is stored.

## How to run

Requires Node.js 18 or later (Node 22.18+ or 23.6+ for `npm run eval`, which runs TypeScript directly) and a Groq API key from [console.groq.com](https://console.groq.com/).

```bash
git clone https://github.com/aartipm2025-max/qyour.git
cd qyour
npm install
```

Create `.env.local`:

```env
GROQ_API_KEY=your_groq_api_key
# Optional: anonymous page analytics
# NEXT_PUBLIC_UMAMI_WEBSITE_ID=
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server at http://localhost:3000 |
| `npm test` | Run the unit tests (red flags, routing, refusals, claim filter) |
| `npm run build` | Build for production |
| `npm run eval` | Run the health-safety eval 3 times against a server on port 3123 (start it first with `npm run build && npx next start -p 3123`) |

## Tech

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, zod, react-hook-form, Groq API, Vitest, Umami (optional), Vercel.

---

Built with Claude Code; I made the product decisions.

General information only, not medical advice.
