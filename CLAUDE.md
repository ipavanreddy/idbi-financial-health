# Health Score — MSME Business Passport · APP RULES

> ✅ **KICKED OFF 2026-07-13.** Design system defined, stack confirmed, app
> scaffolded and building. This file is self-contained so the folder works if
> transferred alone; it copies in the governing rules from `../../CLAUDE.md`.

## What this app is

A **credit passport for the credit-invisible MSME**. It fuses seven alternate-data
sources (GST · UPI · Account Aggregator · EPFO · electricity · work orders ·
supply chain) into:

1. **The Business Passport** — six earned "visas" (Cash-Flow, Trust, Supply-Chain,
   Visibility, Compliance, Resilience), each *stamped* granted / provisional /
   not-earned from real performance, and each decomposing into named signals.
   Plus a composite **300–900 passport score** and a **Year Wrapped** recap.
2. **The Digital Twin** — an AI virtual copy that learns the business (customers,
   sales, cash flow, seasonality, obligations) and **simulates future resilience**:
   propose a loan → projected EMI, DSCR coverage, post-loan runway, stress verdict.
3. **Credit-officer decision** — go / conditional / no-go band, suggested ceiling
   and rate, conditions, and a "look beyond the credit score" contrast vs the bureau.

Three added surfaces (new tabs, do not intersect the above):

4. **Real-time Trust Graph** — a continuously-updating trust index from five
   behavioural factors (consistency · spending discipline · repayment · saving
   trends · account activity), blended **80% behaviour / 20% CIBIL** (100%
   behaviour when there's no bureau file). The line ticks live client-side.
5. **Business Remix** — last year's data remixed into a timing playbook: a
   monthly cash-strength calendar plus when to invest, when to borrow (ahead of
   the seasonal trough), and where to place idle surplus.
6. **Compliance & Legal** — a dedicated column: KYC (PAN, GSTIN, bank account,
   Udyam), every approved data consent (validity, DPDP), and government notices
   / statutory actions derived from the data (GST gaps, EPFO delays, NI-Act flags).

**Thesis:** a disciplined 681 can be safer than an undisciplined 843. Keep the
bureau score, but look beyond it. Explainability is the product.

Track brief: `../../docs/tracks/track-3-financial-health-score.md`

## Demo path (what to click on demo day)

`/` portfolio (spread of GO/CONDITIONAL/NO-GO) → **`/apply`** pick Sharda Kirana →
AA-style DPDP consent → adapters fetch → **`/msme/sharda-kirana`**:
Passport (817, all stamped) → Year Wrapped → Digital Twin (drag the loan sliders) →
Credit Decision (GO, ceiling + rate) → then open **`/msme/bharat-auto`** for the
NO-GO contrast (843 bureau, but the fundamentals fail).

## Stack (confirmed at kickoff)

| Layer | Choice |
|---|---|
| Framework | Next.js 14.2 (App Router) + TypeScript **strict** |
| Styling | TailwindCSS + CSS custom properties (tokens) |
| Charts | Recharts (radar, trend, projection) + custom SVG score dial |
| Icons | lucide-react |
| Data | Synthetic JSON fixtures behind typed data services — **no DB** in stage 1 |
| Scoring | Deterministic TypeScript engine (`src/lib/scoring.ts`) — auditable, no ML black box |
| Deploy | Vercel / Netlify (static; all pages prerender) |

**AWS production mapping (mandatory deck slide):** Amplify/ECS (Next.js) ·
API Gateway + Lambda (adapter + scoring APIs) · Aurora/RDS (passport store) ·
S3 (raw source snapshots) · Bedrock (Claude — narrative/explanations only, never
the score) · SageMaker (optional future ML on top of the deterministic base).

## Architecture

- `src/lib/types.ts` — domain model. Raw **sources** vs derived **decisions**.
- `src/lib/data.ts` — synthetic portfolio (8 MSMEs), deterministic generator.
- `src/lib/scoring.ts` — sources → 6 visas → composite → band → decision. **Domain
  weights + thresholds live here; Shristi signs them off.**
- `src/lib/twin.ts` — digital-twin vitals + `simulateLoan()`.
- `src/lib/wrapped.ts` — Year-Wrapped derivation.
- `src/lib/trust.ts` — real-time trust (5 factors, CIBIL de-weighted to 20%).
- `src/lib/remix.ts` — seasonal timing playbook (invest / borrow / deploy).
- `src/lib/compliance.ts` — KYC, consents, government notices (fixed ref date).
- `src/components/…` — `ui/` primitives, `charts/`, `passport/`, `twin/`,
  `wrapped/`, `decision/`, `msme/`, `layout/`.
- `src/app/…` — `/` portfolio, `/apply` onboarding wizard, `/msme/[id]` hub.

The raw-sources / engine split is deliberate: production replaces a fixture with
a real GST/UPI/AA adapter of the **same shape** and nothing downstream changes.

## Design system

Tokens: `design-system.json` ↔ CSS variables in `src/app/globals.css`.
IDBI deep teal-green primary `--color-primary`, amber `--color-accent`, "stamp
ink" for earned visas, six per-dimension colors, light theme. **Never hardcode
hex in components — Tailwind token classes or `var(--…)` only.**

## Coding rules (inherited from workspace CLAUDE.md)

- TypeScript strict; no `any`; named exports; props interfaces; components < ~200 lines.
- Business logic in `src/lib/*`, not page components.
- Every data path handles loading / error / empty (fixtures are synchronous, but
  keep the discipline when real adapters land).
- Secrets server-side only; `.env*.local` gitignored, never committed.

## Data & compliance — HARD RULES

- **Synthetic data ONLY** (`src/lib/data.ts`). No real business, PII, GSTIN, or
  financials — ever. IDBI confirmed stage 1 runs on our own data.
- **Consent-first**: `/apply` shows a DPDP-style Account-Aggregator consent screen
  before any data is "fetched".
- **Auditable scoring**: deterministic dimension math decides; Claude/Bedrock may
  narrate but never sets the score. Every number traces to named signals.

## Process

- Every change goes through **`/ship <task>`**. Submission artifacts via **`/submit health-score`**.
- Driver: **Kushvanth** (frontend) + **Aman** (data/scoring/AWS slide). Domain
  sign-off: **Shristi**. Approve & submit: **Pavan**. (See `../../TEAM.md`.)

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export of all pages
```
