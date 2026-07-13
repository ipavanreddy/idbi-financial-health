/**
 * "Year Wrapped" — a Spotify/Netflix-style recap of the MSME's year, derived
 * from the same sources. Gives the business (and the officer) an at-a-glance
 * story: how it performed, its standout stats, and how it should perform next.
 */

import { inr } from "./format";
import type { MsmeRecord, Passport } from "./types";

export interface WrappedStat {
  label: string;
  value: string;
  sub?: string;
  accent?: "primary" | "accent" | "info" | "success";
}

export interface WrappedStory {
  headline: string;
  subhead: string;
  stats: WrappedStat[];
  bestMonth: { month: string; turnover: number };
  growthPct: number;
  mostImprovedVisa: string;
  topCustomerShare: number;
  filingStreak: number;
  nextYearTip: string;
  personaTitle: string;
}

const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** A memorable persona for the top-line, based on where the business is strong. */
function persona(passport: Passport): string {
  const top = [...passport.visas].sort((a, b) => b.score - a.score)[0];
  const map: Record<string, string> = {
    cashflow: "The Steady Earner",
    trust: "The Reliable Partner",
    supplyChain: "The Dependable Supplier",
    visibility: "The Everywhere Business",
    compliance: "The By-the-Book Operator",
    resilience: "The Weatherproof Business",
  };
  return map[top.key] ?? "The Rising MSME";
}

export function computeWrapped(record: MsmeRecord, passport: Passport): WrappedStory {
  const { sources: s } = record;
  const turnovers = s.gst.map((g) => g.turnover);
  const best = s.gst.reduce((a, b) => (b.turnover > a.turnover ? b : a), s.gst[0]);
  const first = mean(turnovers.slice(0, 3)) || 1;
  const last = mean(turnovers.slice(-3));
  const growthPct = Math.round(((last - first) / first) * 100);

  // Streak of consecutive on-time GST filings ending at the latest month.
  let streak = 0;
  for (let i = s.gst.length - 1; i >= 0; i--) {
    if (s.gst[i].filedOnTime) streak++;
    else break;
  }

  const improved = [...passport.visas].sort((a, b) => b.score - a.score)[1];
  const totalCustomers = Math.round(mean(s.upi.map((m) => m.uniqueCustomers)) * 12 * 0.6);
  const totalTxns = s.upi.reduce((a, m) => a + m.txnCount, 0);
  const topShare = Math.round(mean(s.upi.map((m) => m.topCustomerShare)) * 100);

  const stats: WrappedStat[] = [
    { label: "Revenue booked", value: inr(turnovers.reduce((a, b) => a + b, 0)), sub: "across 12 months", accent: "primary" },
    { label: "Customers served", value: `${totalCustomers.toLocaleString("en-IN")}+`, sub: "unique, via UPI", accent: "accent" },
    { label: "Digital transactions", value: totalTxns.toLocaleString("en-IN"), sub: "collected on time", accent: "info" },
    { label: "Best month", value: best.month.split("-")[1], sub: inr(best.turnover), accent: "success" },
  ];

  const nextYearTip =
    passport.band === "GO"
      ? `You're in the top lending tier. Formalise a working-capital line while rates favour you — your ${improved.name} is trending up.`
      : passport.band === "CONDITIONAL"
        ? `Close your weakest visa (${passport.visas.reduce((a, b) => (a.score < b.score ? a : b)).name}) next quarter to unlock a full-ticket sanction and a lower rate.`
        : `Focus on filing every GST return on time and widening your customer base — that alone can move you into the lending band.`;

  return {
    headline: `${record.msme.name}'s ${new Date().getFullYear() - 1} Wrapped`,
    subhead: persona(passport),
    stats,
    bestMonth: { month: best.month, turnover: best.turnover },
    growthPct,
    mostImprovedVisa: improved.name,
    topCustomerShare: topShare,
    filingStreak: streak,
    nextYearTip,
    personaTitle: persona(passport),
  };
}
