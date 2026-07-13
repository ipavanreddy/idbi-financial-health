/**
 * The Digital Twin — an AI virtual copy of the MSME.
 *
 * It "learns" the business from the same synthetic sources (customers, sales,
 * cash flow, seasonality, existing obligations) and can simulate the future:
 * given a proposed loan, project EMI coverage, post-loan runway, and a stress
 * verdict. Deterministic — the same inputs always yield the same projection.
 */

import type { MsmeRecord, Passport } from "./types";

export interface TwinVitals {
  learnedCustomers: number;
  monthlySales: number;
  netMonthlyCash: number;
  bufferMonths: number;
  existingEmi: number;
  peakMonth: string;
  troughMonth: string;
  /** Normalised 0..1 seasonality curve by month (electricity proxy). */
  seasonality: { month: string; index: number }[];
  /** Plain-English facts the twin "learned". */
  learned: string[];
}

export type StressVerdict = "strong" | "adequate" | "thin" | "stressed";

export interface LoanScenario {
  amount: number;
  tenureMonths: number;
  rate: number;
}

export interface SimulationResult {
  scenario: LoanScenario;
  emi: number;
  totalMonthlyObligation: number;
  /** Debt-service coverage ratio = net monthly cash / total obligation. */
  dscr: number;
  verdict: StressVerdict;
  /** Months of runway after taking on the new EMI. Infinity → self-sustaining. */
  postLoanRunwayMonths: number;
  headline: string;
  recommendation: string;
  /** 12-month projected surplus cash after the new EMI, with seasonality. */
  projection: { month: string; withoutLoan: number; withLoan: number }[];
}

const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function computeTwin(record: MsmeRecord): TwinVitals {
  const { sources: s } = record;
  const netMonthlyCash = s.bank.monthlyInflow - s.bank.monthlyOutflow;
  const units = s.electricity.map((e) => e.units);
  const maxU = Math.max(...units, 1);
  const seasonality = s.electricity.map((e) => ({ month: e.month, index: +(e.units / maxU).toFixed(2) }));
  const peak = s.electricity.reduce((a, b) => (b.units > a.units ? b : a), s.electricity[0]);
  const trough = s.electricity.reduce((a, b) => (b.units < a.units ? b : a), s.electricity[0]);

  return {
    learnedCustomers: Math.round(mean(s.upi.map((m) => m.uniqueCustomers))),
    monthlySales: Math.round(mean(s.upi.map((m) => m.inflow))),
    netMonthlyCash,
    bufferMonths: +(s.bank.bufferDays / 30).toFixed(1),
    existingEmi: s.loans.existingMonthlyEmi,
    peakMonth: peak.month,
    troughMonth: trough.month,
    seasonality,
    learned: [
      `Serves ~${Math.round(mean(s.upi.map((m) => m.uniqueCustomers)))} unique customers each month`,
      `Peaks in ${peak.month.split("-")[1]} and dips in ${trough.month.split("-")[1]} (seasonal business)`,
      `Runs on ${(s.bank.bufferDays / 30).toFixed(1)} months of cash buffer`,
      s.loans.existingMonthlyEmi > 0
        ? `Already services an EMI of ₹${s.loans.existingMonthlyEmi.toLocaleString("en-IN")}/month`
        : `Carries no existing loan obligation`,
    ],
  };
}

function emiFor(principal: number, annualRatePct: number, months: number): number {
  const r = annualRatePct / 12 / 100;
  if (r === 0) return principal / months;
  const f = Math.pow(1 + r, months);
  return (principal * r * f) / (f - 1);
}

function verdictFor(dscr: number): StressVerdict {
  if (dscr >= 1.75) return "strong";
  if (dscr >= 1.25) return "adequate";
  if (dscr >= 1.0) return "thin";
  return "stressed";
}

export function simulateLoan(record: MsmeRecord, twin: TwinVitals, scenario: LoanScenario): SimulationResult {
  const emi = Math.round(emiFor(scenario.amount, scenario.rate, scenario.tenureMonths));
  const totalMonthlyObligation = emi + twin.existingEmi;
  const dscr = +(twin.netMonthlyCash / Math.max(totalMonthlyObligation, 1)).toFixed(2);
  const verdict = verdictFor(dscr);

  const surplusAfter = twin.netMonthlyCash - totalMonthlyObligation;
  const bufferCash = (record.sources.bank.bufferDays / 30) * twin.netMonthlyCash;
  const postLoanRunwayMonths =
    surplusAfter >= 0 ? Infinity : Math.max(0, +(bufferCash / Math.abs(surplusAfter)).toFixed(1));

  const projection = twin.seasonality.map((sMonth) => {
    const seasonal = 0.6 + sMonth.index * 0.7; // 0.6..1.3 modulation
    const base = twin.netMonthlyCash * seasonal;
    return {
      month: sMonth.month,
      withoutLoan: Math.round(base - twin.existingEmi),
      withLoan: Math.round(base - totalMonthlyObligation),
    };
  });

  const headline =
    verdict === "strong"
      ? `Comfortably serviceable — ${dscr}× coverage`
      : verdict === "adequate"
        ? `Serviceable with headroom — ${dscr}× coverage`
        : verdict === "thin"
          ? `Tight but possible — ${dscr}× coverage`
          : `Over-leveraged — only ${dscr}× coverage`;

  const recommendation =
    verdict === "strong"
      ? "The twin projects healthy surplus every month even at seasonal troughs. Full ticket is safe."
      : verdict === "adequate"
        ? "Surplus stays positive across the year. Approvable at this ticket; monitor the trough months."
        : verdict === "thin"
          ? "Surplus turns negative in trough months. Reduce the ticket or extend tenure to lift coverage above 1.25×."
          : "Net cash cannot service this EMI. Cut the amount, lengthen tenure, or pair with a working-capital line first.";

  return { scenario, emi, totalMonthlyObligation, dscr, verdict, postLoanRunwayMonths, headline, recommendation, projection };
}
