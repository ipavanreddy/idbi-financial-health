import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";

/** Layout for the authenticated console — header, constrained content, footer.
 * /login sits outside this group so it renders full-bleed. */
export default function ConsoleLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-foreground-faint no-print">
        Synthetic data only · Deterministic, auditable scoring · Consent-first (DPDP) ·
        API-first for ULI / OCEN / Account Aggregator
      </footer>
    </>
  );
}
