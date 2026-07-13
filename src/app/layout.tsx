import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "MSME Business Passport · IDBI Innovate 2026",
  description:
    "A credit passport for the credit-invisible. Aggregates GST, UPI, Account Aggregator, EPFO and electricity data into a multidimensional financial health score for MSMEs — with a real-time trust graph and a digital twin that simulates future resilience.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
