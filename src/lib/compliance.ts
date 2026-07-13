/**
 * Compliance & Legal file — a dedicated column so the business (and the bank) can
 * see the legal/statutory picture in one place: KYC documents, every approved
 * data consent, and any government notices or pending actions.
 *
 * Derived deterministically from the synthetic sources with a FIXED reference
 * date (2026-07-13) so server and client render identically (no hydration drift)
 * and no real PAN / bank / GSTIN is ever used.
 */

import { monthLabel } from "./format";
import type { MsmeRecord } from "./types";

const TODAY = "13 Jul 2026";
const CONSENT_VALID_TILL = "12 Aug 2026"; // 30-day AA consent window

export type DocStatus = "verified" | "pending";
export type NoticeSeverity = "action" | "info" | "ok";

export interface DocItem {
  label: string;
  value: string;
  status: DocStatus;
}

export interface ConsentItem {
  source: string;
  scope: string;
  grantedOn: string;
  validTill: string;
}

export interface ComplianceNotice {
  title: string;
  authority: string;
  severity: NoticeSeverity;
  due?: string;
  detail: string;
}

export interface ComplianceFile {
  kyc: DocItem[];
  consents: ConsentItem[];
  notices: ComplianceNotice[];
  overall: "compliant" | "action-needed";
  actionCount: number;
}

/** Deterministic small hash from a string (for masked, synthetic doc numbers). */
function hash(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) & 0xffff;
  return h;
}

function maskedPan(id: string): string {
  const h = hash(id);
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const a = letters[h % 26];
  const b = letters[(h >> 3) % 26];
  const last = letters[(h >> 6) % 26];
  return `${a}${b}CP•••••${(h % 9) + 1}${last}`;
}

function maskedAccount(id: string): string {
  const h = hash(id + "acct");
  return `IDBI ••••••${1000 + (h % 9000)}`;
}

export function computeCompliance(record: MsmeRecord): ComplianceFile {
  const { sources: s, msme } = record;

  const kyc: DocItem[] = [
    { label: "PAN", value: maskedPan(msme.id), status: "verified" },
    { label: "GSTIN", value: msme.gstin, status: "verified" },
    { label: "Primary bank account", value: maskedAccount(msme.id), status: "verified" },
    { label: "Udyam / MSME registration", value: `UDYAM-${msme.state.slice(0, 2).toUpperCase()}-${10 + (hash(msme.id) % 89)}-${100000 + (hash(msme.id) % 899999)}`, status: "verified" },
    { label: "Business owner", value: msme.owner, status: "verified" },
  ];

  const consents: ConsentItem[] = [
    { source: "GST Network", scope: "Returns & turnover, 12 months", grantedOn: TODAY, validTill: CONSENT_VALID_TILL },
    { source: "UPI / PSP", scope: "Settlement flows & counterparties", grantedOn: TODAY, validTill: CONSENT_VALID_TILL },
    { source: "Account Aggregator", scope: "Bank statements (read-only)", grantedOn: TODAY, validTill: CONSENT_VALID_TILL },
    { source: "EPFO", scope: "Contribution & headcount", grantedOn: TODAY, validTill: CONSENT_VALID_TILL },
    { source: "Electricity Board", scope: "Consumption units", grantedOn: TODAY, validTill: CONSENT_VALID_TILL },
  ];

  // ── Government / statutory notices, derived from the data ──────────────────
  const notices: ComplianceNotice[] = [];

  const unfiled = s.gst.filter((g) => !g.filed);
  if (unfiled.length) {
    const m = unfiled[unfiled.length - 1];
    notices.push({
      title: `GSTR-3B not filed for ${monthLabel(m.month)}`,
      authority: "GST Network",
      severity: "action",
      due: "20th of next month",
      detail: `${unfiled.length} return(s) missing in the last 12 months. File to avoid late fee (₹50/day) and input-credit block.`,
    });
  }

  const lateFilings = s.gst.filter((g) => g.filed && !g.filedOnTime).length;
  if (lateFilings >= 3) {
    notices.push({
      title: `${lateFilings} GST returns filed late`,
      authority: "GST Network",
      severity: "info",
      detail: "A pattern of late filing raises compliance-risk flags. Set up auto-reminders before the 20th.",
    });
  }

  if (!s.epfo.onTimeContribution || s.epfo.monthsContributed12m < 12) {
    notices.push({
      title: "EPF/ECR contribution delayed",
      authority: "EPFO",
      severity: "action",
      due: "15th of each month",
      detail: `Only ${s.epfo.monthsContributed12m}/12 months contributed on time. Delays attract damages under Sec. 14B.`,
    });
  }

  if (s.bank.chequeBounces12m > 0) {
    notices.push({
      title: `${s.bank.chequeBounces12m} cheque/mandate bounce(s)`,
      authority: "Banking (NI Act)",
      severity: s.bank.chequeBounces12m >= 3 ? "action" : "info",
      detail: "Repeated dishonour can invite action under Sec. 138 of the Negotiable Instruments Act. Maintain balance before mandate dates.",
    });
  }

  // Always-present upcoming filing reminder.
  notices.push({
    title: "Upcoming: GSTR-3B for Jun 2026",
    authority: "GST Network",
    severity: "info",
    due: "20 Jul 2026",
    detail: "Next statutory filing on the calendar. No action needed yet — file before the due date.",
  });

  const actionCount = notices.filter((n) => n.severity === "action").length;
  if (actionCount === 0) {
    notices.unshift({
      title: "No pending statutory actions",
      authority: "All authorities",
      severity: "ok",
      detail: "GST, EPFO and banking obligations are up to date as of the last data pull.",
    });
  }

  return {
    kyc,
    consents,
    notices,
    overall: actionCount > 0 ? "action-needed" : "compliant",
    actionCount,
  };
}
