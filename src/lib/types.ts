/**
 * Domain model for the MSME Business Passport.
 *
 * Two layers, deliberately separated:
 *   1. Raw alternate-data SOURCES (`MsmeSources`) — shaped like GST/UPI/AA/EPFO/etc.
 *      In stage 1 these are synthetic fixtures; in production an adapter fills the
 *      same shape from the real API. Nothing downstream knows the difference.
 *   2. Derived DECISIONS — visas, composite passport, digital twin, credit call —
 *      all computed deterministically in `scoring.ts` / `twin.ts` from the sources.
 *
 * Auditability rule: every derived number traces back to named `Signal`s.
 */

export type VisaKey =
  | "cashflow"
  | "trust"
  | "supplyChain"
  | "visibility"
  | "compliance"
  | "resilience";

export type StampStatus = "granted" | "conditional" | "denied";

export type SignalImpact = "positive" | "negative" | "neutral";

/** A single named, human-readable reason feeding a visa score. */
export interface Signal {
  label: string;
  value: string;
  impact: SignalImpact;
  /** Relative contribution 0..1 within its visa — drives "top signals" ordering. */
  weight: number;
  detail?: string;
}

/** One "visa" = one dimension of MSME health, earned (or not) from the data. */
export interface Visa {
  key: VisaKey;
  name: string;
  tagline: string;
  /** 0..100 dimension score. */
  score: number;
  status: StampStatus;
  /** Letter grade derived from score (A+ … D). */
  grade: string;
  signals: Signal[];
  /** One-line plain-English summary of why this stamp landed where it did. */
  summary: string;
}

export type DecisionBand = "GO" | "CONDITIONAL" | "NO_GO";

export interface CreditDecision {
  band: DecisionBand;
  /** Suggested sanction ceiling in INR. */
  suggestedCeiling: number;
  /** Indicative annualised rate, %. */
  suggestedRate: number;
  conditions: string[];
  rationale: string;
  /** Passport score at time of decision, 300..900. */
  passportScore: number;
}

/** Fully derived passport for one MSME. */
export interface Passport {
  msme: Msme;
  visas: Visa[];
  /** Composite 300..900, banker-familiar range. */
  score: number;
  grade: string;
  band: DecisionBand;
  /** Score trend by month (last 12), for the sparkline / trend chart. */
  trend: { month: string; score: number }[];
  decision: CreditDecision;
  strengths: string[];
  risks: string[];
  /** "What would improve your score" — inclusion angle. */
  improvements: string[];
}

// ── Raw synthetic sources ────────────────────────────────────────────────────

export interface GstFiling {
  month: string;
  turnover: number;
  filed: boolean;
  filedOnTime: boolean;
}

export interface UpiMonth {
  month: string;
  inflow: number;
  txnCount: number;
  uniqueCustomers: number;
  /** Share of inflow from the single biggest customer, 0..1 (concentration risk). */
  topCustomerShare: number;
}

export interface BankStatement {
  avgBalance: number;
  minBalance: number;
  /** Days of operating expense the buffer covers. */
  bufferDays: number;
  chequeBounces12m: number;
  monthlyInflow: number;
  monthlyOutflow: number;
}

export interface EpfoRecord {
  employees: number;
  monthsContributed12m: number;
  onTimeContribution: boolean;
  headcountTrend: "growing" | "stable" | "shrinking";
}

export interface ElectricityMonth {
  month: string;
  units: number;
}

export interface WorkOrders {
  count12m: number;
  valueFulfilled: number;
  onTimeDeliveryRate: number;
  repeatClientRate: number;
}

export interface SupplyChain {
  suppliers: number;
  /** Share sourced from the single biggest supplier, 0..1. */
  supplierConcentration: number;
  avgSupplierPaymentDelayDays: number;
}

export interface LoanHistory {
  existingMonthlyEmi: number;
  prepayments12m: number;
  missedPayments12m: number;
}

export interface MsmeSources {
  gst: GstFiling[];
  upi: UpiMonth[];
  bank: BankStatement;
  epfo: EpfoRecord;
  electricity: ElectricityMonth[];
  workOrders: WorkOrders;
  supplyChain: SupplyChain;
  loans: LoanHistory;
}

// ── The business itself ──────────────────────────────────────────────────────

export interface Msme {
  id: string;
  name: string;
  owner: string;
  sector: string;
  typeOfWork: string;
  city: string;
  state: string;
  /** Masked for the demo — synthetic only. */
  gstin: string;
  vintageMonths: number;
  ntc: boolean; // new-to-credit
  ntb: boolean; // new-to-bank
  /** Traditional bureau score (e.g. CIBIL 300..900) — kept, not worshipped. */
  traditionalCreditScore: number;
  employees: number;
  monthlyRevenue: number;
  /** Emoji stand-in until real brand logos are supplied. */
  logo: string;
  tagline: string;
}

export interface MsmeRecord {
  msme: Msme;
  sources: MsmeSources;
}
