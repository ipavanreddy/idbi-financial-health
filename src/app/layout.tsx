import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Header } from "@/components/layout/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "MSME Business Passport · IDBI Innovate 2026",
  description:
    "A credit passport for the credit-invisible. Aggregates GST, UPI, Account Aggregator, EPFO and electricity data into a multidimensional financial health score for MSMEs — with a digital twin that simulates future resilience.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Header />
        <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
        <footer className="mx-auto max-w-6xl px-4 py-8 text-center text-xs text-foreground-faint no-print">
          Synthetic data only · Deterministic, auditable scoring · Consent-first (DPDP) ·
          API-first for ULI / OCEN / Account Aggregator
        </footer>
      </body>
    </html>
  );
}
