/**
 * Synthetic MSME portfolio — the stage-1 "database".
 *
 * SYNTHETIC DATA ONLY (workspace CLAUDE.md §6). No real business, PII, GSTIN, or
 * financials. Each record is shaped exactly like what a GST / UPI / AA / EPFO /
 * electricity adapter would return, so production swaps the fixture for the API
 * without touching the scoring engine.
 *
 * Generation is deterministic (seeded by profile knobs, no Math.random) so the
 * demo's scores are stable across reloads.
 */

import type {
  ElectricityMonth,
  GstFiling,
  Msme,
  MsmeRecord,
  MsmeSources,
  UpiMonth,
} from "./types";

/** Last 12 completed months ending 2026-06 (today is 2026-07-13). */
const MONTHS: string[] = (() => {
  const out: string[] = [];
  let y = 2025;
  let m = 7;
  for (let i = 0; i < 12; i++) {
    out.push(`${y}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return out;
})();

/** Deterministic pseudo-fraction in [0,1) from an integer seed. */
function frac(seed: number): number {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

interface Profile {
  baseTurnover: number;
  monthlyGrowth: number; // e.g. 0.02 = +2%/mo
  seasonalAmp: number; // 0..1
  filedRate: number; // 0..1 of months filed
  onTimeRate: number; // 0..1 of months filed on time
  customersBase: number;
  txnBase: number;
  topCustomerShare: number;
  bufferDays: number;
  bounces: number;
  missedPayments: number;
  prepayments: number;
  existingEmi: number;
  onTimeDelivery: number;
  repeatClients: number;
  workOrders: number;
  suppliers: number;
  supplierConcentration: number;
  paymentDelay: number;
  employees: number;
  epfoMonths: number;
  epfoOnTime: boolean;
  headcount: "growing" | "stable" | "shrinking";
  outflowRatio: number; // outflow / inflow
}

function makeSources(p: Profile): MsmeSources {
  const gst: GstFiling[] = MONTHS.map((month, i) => {
    const season = 1 + p.seasonalAmp * Math.sin((i / 12) * Math.PI * 2);
    const turnover = Math.round(p.baseTurnover * Math.pow(1 + p.monthlyGrowth, i) * season);
    const filed = frac(i * 3.1 + 1) < p.filedRate;
    const filedOnTime = filed && frac(i * 5.7 + 2) < p.onTimeRate;
    return { month, turnover, filed, filedOnTime };
  });

  const upi: UpiMonth[] = MONTHS.map((month, i) => {
    const season = 1 + p.seasonalAmp * Math.sin((i / 12) * Math.PI * 2);
    const inflow = Math.round(p.baseTurnover * 0.92 * Math.pow(1 + p.monthlyGrowth, i) * season);
    return {
      month,
      inflow,
      txnCount: Math.round(p.txnBase * season),
      uniqueCustomers: Math.round(p.customersBase * season),
      topCustomerShare: +(p.topCustomerShare + (frac(i) - 0.5) * 0.04).toFixed(2),
    };
  });

  const avgInflow = Math.round(upi.reduce((a, m) => a + m.inflow, 0) / upi.length);
  const electricity: ElectricityMonth[] = MONTHS.map((month, i) => {
    const season = 1 + p.seasonalAmp * 1.3 * Math.sin((i / 12) * Math.PI * 2);
    return { month, units: Math.round((200 + p.employees * 40) * season) };
  });

  return {
    gst,
    upi,
    bank: {
      avgBalance: Math.round(avgInflow * 0.6),
      minBalance: Math.round(avgInflow * 0.15),
      bufferDays: p.bufferDays,
      chequeBounces12m: p.bounces,
      monthlyInflow: avgInflow,
      monthlyOutflow: Math.round(avgInflow * p.outflowRatio),
    },
    epfo: {
      employees: p.employees,
      monthsContributed12m: p.epfoMonths,
      onTimeContribution: p.epfoOnTime,
      headcountTrend: p.headcount,
    },
    electricity,
    workOrders: {
      count12m: p.workOrders,
      valueFulfilled: Math.round(avgInflow * 12 * 0.8),
      onTimeDeliveryRate: p.onTimeDelivery,
      repeatClientRate: p.repeatClients,
    },
    supplyChain: {
      suppliers: p.suppliers,
      supplierConcentration: p.supplierConcentration,
      avgSupplierPaymentDelayDays: p.paymentDelay,
    },
    loans: {
      existingMonthlyEmi: p.existingEmi,
      prepayments12m: p.prepayments,
      missedPayments12m: p.missedPayments,
    },
  };
}

interface Seed {
  msme: Msme;
  profile: Profile;
}

const SEEDS: Seed[] = [
  {
    // ── Hero #1: the disciplined kirana → GO ─────────────────────────────────
    msme: {
      id: "sharda-kirana",
      name: "Sharda Kirana Stores",
      owner: "Sharda Devi",
      sector: "Retail — Grocery",
      typeOfWork: "Neighbourhood grocery & FMCG retail",
      city: "Indore",
      state: "Madhya Pradesh",
      gstin: "23ABCDE••••1Z5",
      vintageMonths: 46,
      ntc: true,
      ntb: false,
      traditionalCreditScore: 681,
      employees: 4,
      monthlyRevenue: 620000,
      logo: "🛒",
      tagline: "No balance sheet, but a spotless UPI ledger.",
    },
    profile: {
      baseTurnover: 620000, monthlyGrowth: 0.018, seasonalAmp: 0.12,
      filedRate: 1, onTimeRate: 0.92, customersBase: 340, txnBase: 780,
      topCustomerShare: 0.09, bufferDays: 74, bounces: 0, missedPayments: 0,
      prepayments: 2, existingEmi: 18000, onTimeDelivery: 0.97, repeatClients: 0.78,
      workOrders: 0, suppliers: 9, supplierConcentration: 0.28, paymentDelay: 6,
      employees: 4, epfoMonths: 12, epfoOnTime: true, headcount: "growing",
      outflowRatio: 0.82,
    },
  },
  {
    // ── Hero #2: the risky manufacturer → NO_GO ──────────────────────────────
    msme: {
      id: "bharat-auto",
      name: "Bharat Auto Components",
      owner: "Rakesh Yadav",
      sector: "Manufacturing — Auto parts",
      typeOfWork: "Job-work machining for two-wheeler OEMs",
      city: "Ludhiana",
      state: "Punjab",
      gstin: "03PQRST••••4Z2",
      vintageMonths: 28,
      ntc: false,
      ntb: true,
      traditionalCreditScore: 843,
      employees: 11,
      monthlyRevenue: 940000,
      logo: "⚙️",
      tagline: "High bureau score, shaky fundamentals.",
    },
    profile: {
      baseTurnover: 940000, monthlyGrowth: -0.01, seasonalAmp: 0.34,
      filedRate: 0.58, onTimeRate: 0.33, customersBase: 6, txnBase: 40,
      topCustomerShare: 0.72, bufferDays: 14, bounces: 3, missedPayments: 2,
      prepayments: 0, existingEmi: 145000, onTimeDelivery: 0.61, repeatClients: 0.9,
      workOrders: 22, suppliers: 2, supplierConcentration: 0.68, paymentDelay: 41,
      employees: 11, epfoMonths: 7, epfoOnTime: false, headcount: "shrinking",
      outflowRatio: 0.95,
    },
  },
  {
    // ── Conditional: growing textiles with filing gaps ───────────────────────
    msme: {
      id: "nandini-textiles",
      name: "Nandini Textiles",
      owner: "Meena Kulkarni",
      sector: "Manufacturing — Textiles",
      typeOfWork: "Cotton fabric weaving & wholesale",
      city: "Surat",
      state: "Gujarat",
      gstin: "24LMNOP••••7Z9",
      vintageMonths: 34,
      ntc: false,
      ntb: true,
      traditionalCreditScore: 724,
      employees: 8,
      monthlyRevenue: 780000,
      logo: "🧵",
      tagline: "Strong demand, patchy compliance.",
    },
    profile: {
      baseTurnover: 780000, monthlyGrowth: 0.03, seasonalAmp: 0.22,
      filedRate: 0.83, onTimeRate: 0.55, customersBase: 48, txnBase: 180,
      topCustomerShare: 0.31, bufferDays: 38, bounces: 1, missedPayments: 0,
      prepayments: 1, existingEmi: 52000, onTimeDelivery: 0.82, repeatClients: 0.64,
      workOrders: 31, suppliers: 5, supplierConcentration: 0.44, paymentDelay: 22,
      employees: 8, epfoMonths: 11, epfoOnTime: true, headcount: "growing",
      outflowRatio: 0.86,
    },
  },
  {
    // ── GO: dependable logistics ─────────────────────────────────────────────
    msme: {
      id: "veer-logistics",
      name: "Veer Logistics",
      owner: "Harpreet Singh",
      sector: "Services — Logistics",
      typeOfWork: "Regional freight & last-mile delivery",
      city: "Nagpur",
      state: "Maharashtra",
      gstin: "27UVWXY••••3Z1",
      vintageMonths: 52,
      ntc: false,
      ntb: false,
      traditionalCreditScore: 758,
      employees: 15,
      monthlyRevenue: 1120000,
      logo: "🚚",
      tagline: "Delivers on time, every time.",
    },
    profile: {
      baseTurnover: 1120000, monthlyGrowth: 0.012, seasonalAmp: 0.1,
      filedRate: 1, onTimeRate: 0.88, customersBase: 62, txnBase: 240,
      topCustomerShare: 0.24, bufferDays: 66, bounces: 0, missedPayments: 0,
      prepayments: 3, existingEmi: 88000, onTimeDelivery: 0.94, repeatClients: 0.81,
      workOrders: 54, suppliers: 7, supplierConcentration: 0.3, paymentDelay: 11,
      employees: 15, epfoMonths: 12, epfoOnTime: true, headcount: "stable",
      outflowRatio: 0.83,
    },
  },
  {
    // ── Conditional / NTC: credit-invisible handloom ─────────────────────────
    msme: {
      id: "ganga-handlooms",
      name: "Ganga Handlooms",
      owner: "Anjali Sahu",
      sector: "Manufacturing — Handicraft",
      typeOfWork: "Handwoven textiles, artisan cooperative",
      city: "Varanasi",
      state: "Uttar Pradesh",
      gstin: "09EFGHI••••6Z4",
      vintageMonths: 19,
      ntc: true,
      ntb: true,
      traditionalCreditScore: 0,
      employees: 6,
      monthlyRevenue: 340000,
      logo: "🪡",
      tagline: "Credit-invisible — no bureau file at all.",
    },
    profile: {
      baseTurnover: 340000, monthlyGrowth: 0.04, seasonalAmp: 0.3,
      filedRate: 0.75, onTimeRate: 0.5, customersBase: 120, txnBase: 210,
      topCustomerShare: 0.18, bufferDays: 30, bounces: 0, missedPayments: 0,
      prepayments: 0, existingEmi: 0, onTimeDelivery: 0.86, repeatClients: 0.7,
      workOrders: 18, suppliers: 6, supplierConcentration: 0.35, paymentDelay: 14,
      employees: 6, epfoMonths: 9, epfoOnTime: true, headcount: "growing",
      outflowRatio: 0.8,
    },
  },
  {
    // ── GO: resilient electricals ────────────────────────────────────────────
    msme: {
      id: "surya-electricals",
      name: "Surya Electricals",
      owner: "Vivek Reddy",
      sector: "Retail — Electricals",
      typeOfWork: "Electrical goods retail & B2B supply",
      city: "Hyderabad",
      state: "Telangana",
      gstin: "36JKLMN••••8Z7",
      vintageMonths: 61,
      ntc: false,
      ntb: false,
      traditionalCreditScore: 792,
      employees: 9,
      monthlyRevenue: 880000,
      logo: "💡",
      tagline: "Weatherproof through every season.",
    },
    profile: {
      baseTurnover: 880000, monthlyGrowth: 0.015, seasonalAmp: 0.08,
      filedRate: 1, onTimeRate: 0.95, customersBase: 210, txnBase: 520,
      topCustomerShare: 0.14, bufferDays: 88, bounces: 0, missedPayments: 0,
      prepayments: 4, existingEmi: 40000, onTimeDelivery: 0.92, repeatClients: 0.73,
      workOrders: 26, suppliers: 11, supplierConcentration: 0.22, paymentDelay: 8,
      employees: 9, epfoMonths: 12, epfoOnTime: true, headcount: "growing",
      outflowRatio: 0.79,
    },
  },
  {
    // ── Conditional: seasonal food processing ────────────────────────────────
    msme: {
      id: "annapurna-foods",
      name: "Annapurna Food Products",
      owner: "Lakshmi Iyer",
      sector: "Manufacturing — Food processing",
      typeOfWork: "Packaged spices & pickles",
      city: "Madurai",
      state: "Tamil Nadu",
      gstin: "33OPQRS••••2Z6",
      vintageMonths: 40,
      ntc: false,
      ntb: true,
      traditionalCreditScore: 706,
      employees: 7,
      monthlyRevenue: 560000,
      logo: "🫙",
      tagline: "Great festive quarters, thin summers.",
    },
    profile: {
      baseTurnover: 560000, monthlyGrowth: 0.02, seasonalAmp: 0.4,
      filedRate: 0.92, onTimeRate: 0.67, customersBase: 88, txnBase: 260,
      topCustomerShare: 0.36, bufferDays: 34, bounces: 1, missedPayments: 0,
      prepayments: 1, existingEmi: 36000, onTimeDelivery: 0.8, repeatClients: 0.6,
      workOrders: 24, suppliers: 4, supplierConcentration: 0.5, paymentDelay: 26,
      employees: 7, epfoMonths: 10, epfoOnTime: true, headcount: "stable",
      outflowRatio: 0.87,
    },
  },
  {
    // ── NO_GO: over-leveraged trader ─────────────────────────────────────────
    msme: {
      id: "metro-traders",
      name: "Metro Traders",
      owner: "Imran Khan",
      sector: "Wholesale — Trading",
      typeOfWork: "General merchandise wholesale",
      city: "Kanpur",
      state: "Uttar Pradesh",
      gstin: "09TUVWX••••9Z3",
      vintageMonths: 22,
      ntc: false,
      ntb: true,
      traditionalCreditScore: 668,
      employees: 5,
      monthlyRevenue: 500000,
      logo: "📦",
      tagline: "Borrowing to stay afloat.",
    },
    profile: {
      baseTurnover: 500000, monthlyGrowth: -0.02, seasonalAmp: 0.18,
      filedRate: 0.5, onTimeRate: 0.25, customersBase: 22, txnBase: 90,
      topCustomerShare: 0.48, bufferDays: 9, bounces: 4, missedPayments: 3,
      prepayments: 0, existingEmi: 120000, onTimeDelivery: 0.66, repeatClients: 0.4,
      workOrders: 12, suppliers: 3, supplierConcentration: 0.6, paymentDelay: 38,
      employees: 5, epfoMonths: 4, epfoOnTime: false, headcount: "shrinking",
      outflowRatio: 0.98,
    },
  },
];

export const PORTFOLIO: MsmeRecord[] = SEEDS.map((s) => ({ msme: s.msme, sources: makeSources(s.profile) }));

export function getRecord(id: string): MsmeRecord | undefined {
  return PORTFOLIO.find((r) => r.msme.id === id);
}

export const HERO_GO_ID = "sharda-kirana";
export const HERO_NOGO_ID = "bharat-auto";
