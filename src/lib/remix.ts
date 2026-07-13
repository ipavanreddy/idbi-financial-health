/**
 * Business Remix — a "remix" of last year's data into forward timing intelligence.
 *
 * The passport says how healthy the business is; the Remix says WHEN and WHERE to
 * act: which months throw off surplus to invest, which months to raise a buffer
 * ahead of a dip, where to borrow, and where to park idle cash. All derived from
 * the same sources — it does not touch the passport, twin, or wrapped logic.
 */

import { inr, monthLabel } from "./format";
import type { MsmeRecord, Passport } from "./types";

export type RemixBand = "invest" | "steady" | "conserve";

export interface RemixMonth {
  month: string;
  label: string;
  surplus: number;
  /** 0..1 relative strength for the heatmap intensity. */
  intensity: number;
  band: RemixBand;
}

export interface RemixInsight {
  kind: "invest" | "borrow" | "deploy";
  title: string;
  window: string;
  action: string;
}

export interface BusinessRemix {
  headline: string;
  months: RemixMonth[];
  peakMonth: string;
  troughMonth: string;
  avgSurplus: number;
  insights: RemixInsight[];
  borrowFrom: string;
  deploySurplusTo: string;
}

const mean = (xs: number[]): number => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function computeRemix(record: MsmeRecord, passport: Passport): BusinessRemix {
  const { sources: s, msme } = record;
  const netCash = s.bank.monthlyInflow - s.bank.monthlyOutflow;

  // Monthly surplus from net cash modulated by the electricity seasonality proxy.
  const units = s.electricity.map((e) => e.units);
  const maxU = Math.max(...units, 1);
  const months: RemixMonth[] = s.electricity.map((e) => {
    const seasonal = 0.6 + (e.units / maxU) * 0.75;
    const surplus = Math.round(netCash * seasonal - s.loans.existingMonthlyEmi);
    return { month: e.month, label: monthLabel(e.month), surplus, intensity: e.units / maxU, band: "steady" as RemixBand };
  });

  const avgSurplus = Math.round(mean(months.map((m) => m.surplus)));
  months.forEach((m) => {
    if (m.surplus > avgSurplus * 1.12) m.band = "invest";
    else if (m.surplus < avgSurplus * 0.82) m.band = "conserve";
    else m.band = "steady";
  });

  const peak = months.reduce((a, b) => (b.surplus > a.surplus ? b : a), months[0]);
  const trough = months.reduce((a, b) => (b.surplus < a.surplus ? b : a), months[0]);

  // "Borrow ahead of the dip": the month before the trough is when to line up credit.
  const troughIdx = months.findIndex((m) => m.month === trough.month);
  const borrowMonth = months[(troughIdx - 1 + months.length) % months.length];

  const investMonths = months.filter((m) => m.band === "invest").map((m) => m.label);
  const conserveMonths = months.filter((m) => m.band === "conserve").map((m) => m.label);

  const insights: RemixInsight[] = [
    {
      kind: "invest",
      title: "Best window to invest & expand",
      window: investMonths.length ? investMonths.join(", ") : peak.label,
      action: `Surplus peaks around ${peak.label} (${inr(peak.surplus)}/mo). Time capex, inventory build-up, or a new outlet here — cash comfortably absorbs it.`,
    },
    {
      kind: "borrow",
      title: "Best time to borrow",
      window: `From ${borrowMonth.label}, ahead of the ${trough.label} dip`,
      action: `Cash bottoms in ${trough.label} (${inr(trough.surplus)}/mo). Arrange a working-capital line ~1 month early so the trough never forces a distress sale.`,
    },
    {
      kind: "deploy",
      title: "Where to place idle cash",
      window: conserveMonths.length ? `Hold reserves before ${conserveMonths[0]}` : "Across surplus months",
      action: `Sweep peak-month surplus into a liquid overnight / flexi-FD so it earns while staying callable for the lean months — don't let it sit idle in current account.`,
    },
  ];

  // Simple product placement based on the business's position.
  const borrowFrom =
    passport.band === "GO"
      ? "IDBI Working-Capital Cash-Credit line (best rate tier — you qualify)"
      : passport.band === "CONDITIONAL"
        ? "IDBI GST/UPI-linked term loan, drawn in tranches against work orders"
        : "Secured / co-lent facility, or a government MSME scheme (CGTMSE) first";
  const deploySurplusTo =
    "IDBI Flexi Fixed Deposit / liquid sweep — callable, so it funds the seasonal trough";

  return {
    headline: `${msme.name} — your year, remixed into a timing playbook`,
    months,
    peakMonth: peak.label,
    troughMonth: trough.label,
    avgSurplus,
    insights,
    borrowFrom,
    deploySurplusTo,
  };
}
