# MSME Business Passport — Track 3 (Financial Health Score)

**A credit passport for the credit-invisible MSME.** IDBI Innovate 2026, Track 3.

Fuses seven alternate-data sources — GST returns, UPI settlements, Account
Aggregator bank statements, EPFO, electricity, work orders, supply chain — into a
multidimensional financial health score for New-to-Credit / New-to-Bank
enterprises that lack traditional financials. Two headline features:

- **The Business Passport** — six earned "visas" (Cash-Flow · Trust · Supply-Chain
  · Visibility · Compliance · Resilience), a **300–900 composite score**, a
  go / conditional / no-go band with suggested loan ceiling & rate, and a
  Spotify-style **Year Wrapped** recap. Every score decomposes into named signals.
- **The Digital Twin** — an AI virtual copy of the business that simulates future
  resilience: propose a loan and see the projected EMI, DSCR coverage, post-loan
  runway, and stress verdict across the year.

**The thesis:** look *beyond* the credit score. A disciplined 681 can be safer
than an undisciplined 843 — the passport shows the lender the difference, with
receipts.

## Run it

```bash
npm install
npm run dev      # → http://localhost:3000
```

Build for the deployment link:

```bash
npm run build && npm start
```

## Demo path

1. **`/`** — the assessed portfolio (a realistic spread of GO / CONDITIONAL / NO-GO).
2. **`/apply`** — pick *Sharda Kirana Stores* → Account-Aggregator (DPDP) consent →
   watch the seven adapters fetch → open the passport.
3. **`/msme/sharda-kirana`** — Passport (817, all six visas stamped) → **Year
   Wrapped** → **Digital Twin** (drag the loan sliders) → **Credit Decision** (GO).
4. **`/msme/bharat-auto`** — the contrast: an 843 bureau score that the passport
   correctly calls **NO-GO** on weak fundamentals.

## Stack

Next.js 14 (App Router) · TypeScript strict · Tailwind + CSS-variable tokens ·
Recharts · lucide-react · deterministic scoring engine · synthetic fixtures (no DB).
See `CLAUDE.md` for architecture, the AWS production mapping, and the rules.

## Data

**Synthetic only** — `src/lib/data.ts` generates 8 realistic MSMEs deterministically.
No real customer data, PII, or financials anywhere.

## Placeholders to replace before submission

- Business **logos** — currently emoji (🛒 ⚙️ 🧵 …). Swap for supplied brand marks.
- **App / IDBI logo** in the header (`src/components/layout/Header.tsx`) — currently
  a lucide icon.
- **Dimension weights & thresholds** in `src/lib/scoring.ts` — pending Shristi's
  domain sign-off.

## Team

Frontend: **Kushvanth** · Data / scoring / AWS: **Aman** · Domain sign-off:
**Shristi** · Approve & submit: **Pavan**. See `../../TEAM.md`.
