/**
 * Deterministic scoring engine.
 *
 * Given raw alternate-data sources for an MSME, derive the six visas, the
 * composite passport score (300..900), the go/no-go band, and a credit
 * recommendation — all as pure functions with NO randomness. Every visa
 * exposes the named `Signal`s that produced it, so a credit officer can audit
 * exactly why a stamp landed where it did.
 *
 * DIMENSION WEIGHTS + THRESHOLDS BELOW ARE THE DOMAIN-TUNABLE PARAMETERS.
 * Shristi owns these values (TEAM.md) and must sign them off before submission.
 */

import type {
  CreditDecision,
  DecisionBand,
  Msme,
  MsmeRecord,
  MsmeSources,
  Passport,
  Signal,
  StampStatus,
  Visa,
  VisaKey,
} from "./types";

// ── Tunable parameters (Shristi to sign off) ─────────────────────────────────

/** Composite weights across the six visas. Must sum to 1. */
export const VISA_WEIGHTS: Record<VisaKey, number> = {
  cashflow: 0.22,
  trust: 0.2,
  compliance: 0.18,
  resilience: 0.15,
  supplyChain: 0.13,
  visibility: 0.12,
};

/** A stamp is GRANTED at/above this, CONDITIONAL down to `STAMP_CONDITIONAL`. */
const STAMP_GRANTED = 65;
const STAMP_CONDITIONAL = 45;

/** Composite-band cutoffs on the 300..900 scale. */
const BAND_GO = 720;
const BAND_CONDITIONAL = 620;

export const VISA_META: Record<VisaKey, { name: string; tagline: string }> = {
  cashflow: { name: "Cash-Flow Visa", tagline: "Money moves in, steadily" },
  trust: { name: "Trust Visa", tagline: "Keeps its word to lenders & clients" },
  supplyChain: { name: "Supply-Chain Visa", tagline: "Delivers, sources reliably" },
  visibility: { name: "Visibility Visa", tagline: "A documented, digital business" },
  compliance: { name: "Compliance Visa", tagline: "Statutory discipline" },
  resilience: { name: "Resilience Visa", tagline: "Absorbs shocks & seasons" },
};

// ── Small numeric helpers ────────────────────────────────────────────────────

const clamp = (n: number, lo = 0, hi = 100): number => Math.max(lo, Math.min(hi, n));
const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** Coefficient of variation (std / mean); 0 = perfectly steady. */
function coeffVar(xs: number[]): number {
  const m = mean(xs);
  if (m === 0) return 0;
  const variance = mean(xs.map((x) => (x - m) ** 2));
  return Math.sqrt(variance) / m;
}

function gradeFor(score: number): string {
  if (score >= 90) return "A+";
  if (score >= 80) return "A";
  if (score >= 70) return "B+";
  if (score >= 60) return "B";
  if (score >= 50) return "C+";
  if (score >= 40) return "C";
  return "D";
}

function statusFor(score: number): StampStatus {
  if (score >= STAMP_GRANTED) return "granted";
  if (score >= STAMP_CONDITIONAL) return "conditional";
  return "denied";
}

/** Order signals by weight and keep the strongest few for display. */
function topSignals(signals: Signal[], n = 4): Signal[] {
  return [...signals].sort((a, b) => b.weight - a.weight).slice(0, n);
}

const inr = (n: number): string => {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`;
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(0)}k`;
  return `₹${Math.round(n)}`;
};

// ── Per-visa computations ────────────────────────────────────────────────────

function scoreCashflow(s: MsmeSources): Visa {
  const inflows = s.upi.map((m) => m.inflow);
  const steadiness = clamp(100 - coeffVar(inflows) * 180); // low variance → high
  const buffer = clamp((s.bank.bufferDays / 90) * 100); // 90 days buffer → full
  const bounce = clamp(100 - s.bank.chequeBounces12m * 22);
  const margin = clamp(((s.bank.monthlyInflow - s.bank.monthlyOutflow) / Math.max(s.bank.monthlyInflow, 1)) * 320);

  const score = clamp(steadiness * 0.34 + buffer * 0.28 + bounce * 0.22 + margin * 0.16);
  const signals: Signal[] = [
    {
      label: "Steady UPI revenue rhythm",
      value: `${(coeffVar(inflows) * 100).toFixed(0)}% month-to-month swing`,
      impact: steadiness >= 60 ? "positive" : "negative",
      weight: 0.34,
      detail: "Lower swing = more predictable collections.",
    },
    {
      label: "Operating cash buffer",
      value: `${s.bank.bufferDays} days of expenses`,
      impact: buffer >= 50 ? "positive" : "negative",
      weight: 0.28,
    },
    {
      label: "Cheque bounces (12m)",
      value: `${s.bank.chequeBounces12m}`,
      impact: s.bank.chequeBounces12m === 0 ? "positive" : "negative",
      weight: 0.22,
    },
    {
      label: "Net cash margin",
      value: inr(s.bank.monthlyInflow - s.bank.monthlyOutflow) + "/mo",
      impact: margin >= 50 ? "positive" : "negative",
      weight: 0.16,
    },
  ];
  return buildVisa("cashflow", score, signals,
    steadiness >= 60 && bounce >= 60
      ? "Predictable inflows and a healthy buffer — collections are reliable."
      : "Cash rhythm is uneven; buffer and bounces need watching.");
}

function scoreTrust(s: MsmeSources): Visa {
  const prepay = clamp(50 + s.loans.prepayments12m * 18);
  const missed = clamp(100 - s.loans.missedPayments12m * 40);
  const bounce = clamp(100 - s.bank.chequeBounces12m * 20);
  const repeat = clamp(s.workOrders.repeatClientRate * 100);

  const score = clamp(missed * 0.34 + repeat * 0.26 + prepay * 0.22 + bounce * 0.18);
  const signals: Signal[] = [
    {
      label: "Missed EMI payments (12m)",
      value: `${s.loans.missedPayments12m}`,
      impact: s.loans.missedPayments12m === 0 ? "positive" : "negative",
      weight: 0.34,
    },
    {
      label: "Repeat clients",
      value: `${Math.round(s.workOrders.repeatClientRate * 100)}%`,
      impact: repeat >= 50 ? "positive" : "neutral",
      weight: 0.26,
      detail: "Clients coming back is a market vote of trust.",
    },
    {
      label: "Voluntary prepayments (12m)",
      value: `${s.loans.prepayments12m}`,
      impact: s.loans.prepayments12m > 0 ? "positive" : "neutral",
      weight: 0.22,
    },
    {
      label: "Payment instrument bounces",
      value: `${s.bank.chequeBounces12m}`,
      impact: s.bank.chequeBounces12m === 0 ? "positive" : "negative",
      weight: 0.18,
    },
  ];
  return buildVisa("trust", score, signals,
    s.loans.missedPayments12m === 0
      ? "Clean repayment record and loyal clients — keeps its word."
      : "Repayment slips on record; trust is not yet fully earned.");
}

function scoreSupplyChain(s: MsmeSources): Visa {
  const onTime = clamp(s.workOrders.onTimeDeliveryRate * 100);
  const diversity = clamp(100 - s.supplyChain.supplierConcentration * 110);
  const payDelay = clamp(100 - s.supplyChain.avgSupplierPaymentDelayDays * 2.2);
  const fulfilled = clamp((s.workOrders.count12m / 60) * 100);

  const score = clamp(onTime * 0.36 + diversity * 0.24 + payDelay * 0.22 + fulfilled * 0.18);
  const signals: Signal[] = [
    {
      label: "On-time delivery rate",
      value: `${Math.round(s.workOrders.onTimeDeliveryRate * 100)}%`,
      impact: onTime >= 70 ? "positive" : "negative",
      weight: 0.36,
    },
    {
      label: "Supplier diversification",
      value: `${s.supplyChain.suppliers} suppliers, ${Math.round(s.supplyChain.supplierConcentration * 100)}% top`,
      impact: diversity >= 55 ? "positive" : "negative",
      weight: 0.24,
    },
    {
      label: "Avg supplier payment delay",
      value: `${s.supplyChain.avgSupplierPaymentDelayDays} days`,
      impact: payDelay >= 60 ? "positive" : "negative",
      weight: 0.22,
    },
    {
      label: "Fulfilled work orders (12m)",
      value: `${s.workOrders.count12m}`,
      impact: fulfilled >= 40 ? "positive" : "neutral",
      weight: 0.18,
    },
  ];
  return buildVisa("supplyChain", score, signals,
    onTime >= 70
      ? "Delivers on time and sources from a diversified base."
      : "Delivery reliability or supplier concentration is a concern.");
}

function scoreVisibility(s: MsmeSources): Visa {
  const custBase = clamp((mean(s.upi.map((m) => m.uniqueCustomers)) / 400) * 100);
  const digital = clamp((mean(s.upi.map((m) => m.txnCount)) / 900) * 100);
  const documented = clamp((mean(s.gst.map((g) => g.turnover)) / Math.max(mean(s.upi.map((m) => m.inflow)), 1)) * 90);
  const filedRate = clamp((s.gst.filter((g) => g.filed).length / Math.max(s.gst.length, 1)) * 100);

  const score = clamp(custBase * 0.3 + digital * 0.28 + filedRate * 0.24 + documented * 0.18);
  const signals: Signal[] = [
    {
      label: "Unique customers / month",
      value: `${Math.round(mean(s.upi.map((m) => m.uniqueCustomers)))}`,
      impact: custBase >= 50 ? "positive" : "neutral",
      weight: 0.3,
      detail: "A broad customer base is durable, visible demand.",
    },
    {
      label: "Digital transactions / month",
      value: `${Math.round(mean(s.upi.map((m) => m.txnCount)))}`,
      impact: digital >= 45 ? "positive" : "neutral",
      weight: 0.28,
    },
    {
      label: "GST-documented turnover",
      value: `${Math.round((s.gst.filter((g) => g.filed).length / Math.max(s.gst.length, 1)) * 100)}% of months`,
      impact: filedRate >= 60 ? "positive" : "negative",
      weight: 0.24,
    },
    {
      label: "Documented vs actual revenue",
      value: `${Math.round(clamp((mean(s.gst.map((g) => g.turnover)) / Math.max(mean(s.upi.map((m) => m.inflow)), 1)) * 100))}%`,
      impact: documented >= 55 ? "positive" : "neutral",
      weight: 0.18,
    },
  ];
  return buildVisa("visibility", score, signals,
    custBase >= 50
      ? "A well-documented, digitally-visible business with real demand."
      : "Thin digital footprint — the business is hard for a lender to see.");
}

function scoreCompliance(s: MsmeSources): Visa {
  const filed = s.gst.filter((g) => g.filed).length;
  const onTime = s.gst.filter((g) => g.filedOnTime).length;
  const filedScore = clamp((filed / Math.max(s.gst.length, 1)) * 100);
  const onTimeScore = clamp((onTime / Math.max(s.gst.length, 1)) * 100);
  const epfoScore = clamp((s.epfo.monthsContributed12m / 12) * 100 * (s.epfo.onTimeContribution ? 1 : 0.7));

  const score = clamp(onTimeScore * 0.4 + filedScore * 0.32 + epfoScore * 0.28);
  const signals: Signal[] = [
    {
      label: "GST returns filed on time",
      value: `${onTime} / ${s.gst.length} months`,
      impact: onTimeScore >= 65 ? "positive" : "negative",
      weight: 0.4,
    },
    {
      label: "GST returns filed at all",
      value: `${filed} / ${s.gst.length} months`,
      impact: filedScore >= 75 ? "positive" : "negative",
      weight: 0.32,
    },
    {
      label: "EPFO contributions",
      value: `${s.epfo.monthsContributed12m}/12 mo${s.epfo.onTimeContribution ? ", on time" : ", delayed"}`,
      impact: epfoScore >= 60 ? "positive" : "neutral",
      weight: 0.28,
      detail: "Regular EPFO = a real, employing enterprise.",
    },
  ];
  return buildVisa("compliance", score, signals,
    onTimeScore >= 65
      ? "Files statutory returns regularly and on time — low regulatory risk."
      : "Filing gaps flagged — statutory discipline needs to improve.");
}

function scoreResilience(s: MsmeSources): Visa {
  const bufferMonths = clamp((s.bank.bufferDays / 120) * 100);
  const concentration = clamp(100 - mean(s.upi.map((m) => m.topCustomerShare)) * 160);
  const seasonSwing = clamp(100 - coeffVar(s.electricity.map((e) => e.units)) * 150);
  const headcount = s.epfo.headcountTrend === "growing" ? 90 : s.epfo.headcountTrend === "stable" ? 70 : 40;

  const score = clamp(bufferMonths * 0.32 + concentration * 0.26 + seasonSwing * 0.22 + headcount * 0.2);
  const signals: Signal[] = [
    {
      label: "Runway from cash buffer",
      value: `${(s.bank.bufferDays / 30).toFixed(1)} months`,
      impact: bufferMonths >= 50 ? "positive" : "negative",
      weight: 0.32,
    },
    {
      label: "Revenue concentration",
      value: `${Math.round(mean(s.upi.map((m) => m.topCustomerShare)) * 100)}% from top customer`,
      impact: concentration >= 55 ? "positive" : "negative",
      weight: 0.26,
      detail: "One dominant customer = fragile revenue.",
    },
    {
      label: "Seasonal stability (electricity proxy)",
      value: `${(coeffVar(s.electricity.map((e) => e.units)) * 100).toFixed(0)}% swing`,
      impact: seasonSwing >= 55 ? "positive" : "neutral",
      weight: 0.22,
    },
    {
      label: "Headcount trend",
      value: s.epfo.headcountTrend,
      impact: s.epfo.headcountTrend === "growing" ? "positive" : s.epfo.headcountTrend === "shrinking" ? "negative" : "neutral",
      weight: 0.2,
    },
  ];
  return buildVisa("resilience", score, signals,
    bufferMonths >= 50 && concentration >= 55
      ? "Diversified revenue and a real runway — can ride out a bad quarter."
      : "Thin runway or concentrated revenue — vulnerable to shocks.");
}

function buildVisa(key: VisaKey, rawScore: number, signals: Signal[], summary: string): Visa {
  const score = Math.round(clamp(rawScore));
  return {
    key,
    name: VISA_META[key].name,
    tagline: VISA_META[key].tagline,
    score,
    status: statusFor(score),
    grade: gradeFor(score),
    signals: topSignals(signals),
    summary,
  };
}

// ── Composite passport ───────────────────────────────────────────────────────

function bandFor(score900: number): DecisionBand {
  if (score900 >= BAND_GO) return "GO";
  if (score900 >= BAND_CONDITIONAL) return "CONDITIONAL";
  return "NO_GO";
}

/** Deterministic 12-month score trend derived from GST turnover momentum. */
function deriveTrend(finalScore: number, s: MsmeSources): { month: string; score: number }[] {
  const turnovers = s.gst.map((g) => g.turnover);
  const avg = mean(turnovers) || 1;
  return s.gst.map((g, i) => {
    const momentum = (g.turnover - avg) / avg; // -x..+x
    // Ramp toward the final score across the year, modulated by monthly momentum.
    const ramp = finalScore - 40 + (i / Math.max(s.gst.length - 1, 1)) * 40;
    const score = Math.round(Math.max(300, Math.min(900, ramp + momentum * 45)));
    return { month: g.month, score };
  });
}

function decide(msme: Msme, score: number, band: DecisionBand, visas: Visa[]): CreditDecision {
  const worst = [...visas].sort((a, b) => a.score - b.score)[0];
  const conditions: string[] = [];
  let ceiling = 0;
  let rate = 0;

  if (band === "GO") {
    ceiling = Math.round((msme.monthlyRevenue * 6) / 1e5) * 1e5;
    rate = +(12.5 - (score - BAND_GO) / 120).toFixed(2);
  } else if (band === "CONDITIONAL") {
    ceiling = Math.round((msme.monthlyRevenue * 3) / 1e5) * 1e5;
    rate = +(15.0 - (score - BAND_CONDITIONAL) / 120).toFixed(2);
    visas
      .filter((v) => v.status !== "granted")
      .forEach((v) => conditions.push(`Improve ${v.name} (currently ${v.grade}) — ${v.summary.split("—").pop()?.trim() ?? v.summary}`));
    conditions.push("Sanction released in tranches against fulfilled work orders.");
  } else {
    ceiling = 0;
    rate = 0;
    visas
      .filter((v) => v.status === "denied")
      .forEach((v) => conditions.push(`${v.name} failed: ${v.summary}`));
  }

  const rationale =
    band === "GO"
      ? `Passport ${score} clears the go band. Strong ${visas[0].name.toLowerCase()} and clean statutory record support a full-ticket sanction.`
      : band === "CONDITIONAL"
        ? `Passport ${score} lands in the conditional band. Viable with structure — approve a reduced ceiling against the conditions below.`
        : `Passport ${score} is below the lending floor. Named visa failures must be cured before re-assessment; offer guided score-improvement instead of a flat rejection.`;

  return { band, suggestedCeiling: ceiling, suggestedRate: rate, conditions, rationale, passportScore: score };
}

/** The one entry point: raw record → fully derived passport. */
export function computePassport(record: MsmeRecord): Passport {
  const { msme, sources } = record;
  const visas: Visa[] = [
    scoreCashflow(sources),
    scoreTrust(sources),
    scoreSupplyChain(sources),
    scoreVisibility(sources),
    scoreCompliance(sources),
    scoreResilience(sources),
  ];

  const weightedAvg = visas.reduce((acc, v) => acc + v.score * VISA_WEIGHTS[v.key], 0);
  const score = Math.round(300 + weightedAvg * 6); // 0..100 avg → 300..900
  const band = bandFor(score);
  const grade = gradeFor(weightedAvg);

  const ranked = [...visas].sort((a, b) => b.score - a.score);
  const strengths = ranked.filter((v) => v.score >= STAMP_GRANTED).slice(0, 3).map((v) => v.summary);
  const risks = ranked
    .filter((v) => v.score < STAMP_GRANTED)
    .reverse()
    .slice(0, 3)
    .map((v) => v.summary);

  const improvements = ranked
    .filter((v) => v.status !== "granted")
    .slice(0, 3)
    .map((v) => {
      const worstSignal = [...v.signals].filter((sig) => sig.impact === "negative").sort((a, b) => b.weight - a.weight)[0];
      return worstSignal
        ? `Lift ${v.name}: address "${worstSignal.label}" (${worstSignal.value}) → est. +${Math.round((STAMP_GRANTED - v.score) * VISA_WEIGHTS[v.key] * 6)} pts.`
        : `Strengthen ${v.name} toward a granted stamp.`;
    });

  return {
    msme,
    visas,
    score,
    grade,
    band,
    trend: deriveTrend(score, sources),
    decision: decide(msme, score, band, visas),
    strengths: strengths.length ? strengths : ["Passport is early-stage — build a track record across the six visas."],
    risks: risks.length ? risks : ["No material risks flagged across the six visas."],
    improvements: improvements.length ? improvements : ["All six visas granted — maintain the track record."],
  };
}
