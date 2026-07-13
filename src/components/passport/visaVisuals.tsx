import {
  Banknote,
  Eye,
  Handshake,
  ScrollText,
  ShieldCheck,
  Truck,
  type LucideIcon,
} from "lucide-react";
import type { VisaKey } from "@/lib/types";

/** Per-visa brand color (CSS var) and icon — the one source both charts and
 * stamps read from, so a visa always looks the same everywhere. */
export const VISA_COLOR: Record<VisaKey, string> = {
  cashflow: "var(--color-dim-cashflow)",
  trust: "var(--color-dim-trust)",
  supplyChain: "var(--color-dim-supply-chain)",
  visibility: "var(--color-dim-visibility)",
  compliance: "var(--color-dim-compliance)",
  resilience: "var(--color-dim-resilience)",
};

export const VISA_ICON: Record<VisaKey, LucideIcon> = {
  cashflow: Banknote,
  trust: Handshake,
  supplyChain: Truck,
  visibility: Eye,
  compliance: ScrollText,
  resilience: ShieldCheck,
};
