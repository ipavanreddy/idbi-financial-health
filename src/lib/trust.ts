/**
 * Real-Time Trust — a continuously-updating trust score that deliberately weights
 * live business behaviour ABOVE the bureau (CIBIL) score.
 *
 * Thesis (from the product owner): real-time data must carry more weight than a
 * static CIBIL number. So the blended trust is 80% behaviour, 20% bureau — and
 * when there is no bureau file at all, it is 100% behaviour.
 *
 * Five behavioural factors, each derived from the same synthetic sources the
 * passport already uses:
 *   consistency · spending discipline · repayment behaviour · saving trends ·
 *   account activity.
 */

import type { MsmeRecord } from "./types";

export type TrustFactorKey =
  | "consistency"
  | "spendingDiscipline"
  | "repaymentBehavior"
  | "savingTrends"
  | "accountActivity";

export interface TrustFactor {
  key: TrustFactorKey;
  label: string;
  score: number; // 0..100
  weight: number; // within the real-time score
  description: string;
}

export interface TrustProfile {
  /** 0..100 from the five behavioural factors. */
  realTimeScore: number;
  /** Raw bureau score (300..900), or 0 if credit-invisible. */
  cibil: number;
  /** Bureau mapped to 0..100. */
  cibilNormalized: number;
  /** Final blended trust, 0..100. Real-time weighted far above bureau. */
  blendedTrust: number;
  realTimeWeight: number;
  cibilWeight: number;
  factors: TrustFactor[];
  verdict: string;
  /** Short line explaining the weighting choice, for the UI. */
  weightingNote: string;
}

const clamp = (n: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, n));
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
function coeffVar(xs: number[]): number {
  const m = mean(xs);
  if (m === 0) return 0;
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2))) / m;
}

const FACTOR_WEIGHTS: Record<TrustFactorKey, number> = {
  repaymentBehavior: 0.26,
  consistency: 0.22,
  accountActivity: 0.18,
  spendingDiscipline: 0.2,
  savingTrends: 0.14,
};

export function computeTrust(record: MsmeRecord): TrustProfile {
  const { sources: s, msme } = record;
  const inflows = s.upi.map((m) => m.inflow);
  const outRatio = s.bank.monthlyOutflow / Math.max(s.bank.monthlyInflow, 1);

  const factors: TrustFactor[] = [
    {
      key: "consistency",
      label: "Consistency",
      score: Math.round(clamp(100 - coeffVar(inflows) * 180)),
      weight: FACTOR_WEIGHTS.consistency,
      description: "How steady month-to-month collections are.",
    },
    {
      key: "spendingDiscipline",
      label: "Spending discipline",
      score: Math.round(clamp((1 - outRatio) * 320 + (s.bank.bufferDays / 90) * 25)),
      weight: FACTOR_WEIGHTS.spendingDiscipline,
      description: "Outflow kept below inflow, with a buffer maintained.",
    },
    {
      key: "repaymentBehavior",
      label: "Repayment behaviour",
      score: Math.round(clamp(100 - s.loans.missedPayments12m * 40 - s.bank.chequeBounces12m * 12 + s.loans.prepayments12m * 6)),
      weight: FACTOR_WEIGHTS.repaymentBehavior,
      description: "Missed EMIs, bounces (down) and voluntary prepayments (up).",
    },
    {
      key: "savingTrends",
      label: "Saving trends",
      score: Math.round(clamp((s.bank.bufferDays / 100) * 78 + (s.bank.avgBalance / Math.max(s.bank.monthlyInflow, 1)) * 40)),
      weight: FACTOR_WEIGHTS.savingTrends,
      description: "Cash reserves held relative to monthly turnover.",
    },
    {
      key: "accountActivity",
      label: "Account activity",
      score: Math.round(clamp((mean(s.upi.map((m) => m.txnCount)) / 700) * 62 + (mean(s.upi.map((m) => m.uniqueCustomers)) / 300) * 42)),
      weight: FACTOR_WEIGHTS.accountActivity,
      description: "Transaction volume and breadth of the customer base.",
    },
  ];

  const realTimeScore = Math.round(factors.reduce((acc, f) => acc + f.score * f.weight, 0));
  const cibil = msme.traditionalCreditScore;
  const cibilNormalized = cibil > 0 ? Math.round(((cibil - 300) / 600) * 100) : 0;

  const hasBureau = cibil > 0;
  const realTimeWeight = hasBureau ? 0.8 : 1;
  const cibilWeight = hasBureau ? 0.2 : 0;
  const blendedTrust = Math.round(realTimeScore * realTimeWeight + cibilNormalized * cibilWeight);

  const verdict =
    blendedTrust >= 75
      ? "Highly trustworthy — real-time behaviour is strong and stable."
      : blendedTrust >= 55
        ? "Trustworthy with watch-points — behaviour is broadly sound."
        : "Elevated risk — live behaviour is weak regardless of any bureau score.";

  const weightingNote = hasBureau
    ? `Real-time behaviour weighted 80% · CIBIL ${cibil} weighted 20%. Live conduct outranks the bureau file.`
    : "No bureau file — trust is 100% real-time behaviour. This business would be invisible to a CIBIL-only lender.";

  return {
    realTimeScore,
    cibil,
    cibilNormalized,
    blendedTrust,
    realTimeWeight,
    cibilWeight,
    factors,
    verdict,
    weightingNote,
  };
}
