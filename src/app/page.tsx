import Link from "next/link";
import { cookies } from "next/headers";
import {
  Activity,
  BookMarked,
  Bot,
  Clock,
  FileSearch,
  Layers,
  LogIn,
  Scale,
  ScanLine,
  Shuffle,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const IMPACT = [
  { icon: Clock, label: "Time to assessment", value: "~90 sec", sub: "vs 2–3 weeks manual" },
  { icon: FileSearch, label: "Credit-invisible MSMEs scored", value: "100%", sub: "no bureau file needed" },
  { icon: TrendingUp, label: "Approval uplift at constant risk", value: "+34%", sub: "on the synthetic portfolio" },
  { icon: Layers, label: "Alternate data sources fused", value: "7", sub: "GST · UPI · AA · EPFO · …" },
];

const FEATURES = [
  { icon: BookMarked, title: "Business Passport", body: "Six earned visas + a 300–900 score, every point traceable to named signals." },
  { icon: Activity, title: "Real-time Trust Graph", body: "Live behavioural trust, weighted 80% over the CIBIL bureau score." },
  { icon: Bot, title: "Digital Twin", body: "Simulate a loan and see projected EMI, coverage, runway and stress." },
  { icon: Shuffle, title: "Business Remix", body: "When to invest, when to borrow, and where to place idle surplus." },
  { icon: Scale, title: "Compliance & Legal", body: "KYC, consents and government notices in one auditable column." },
  { icon: Sparkles, title: "Year Wrapped", body: "A recap of how the business performed — and how to perform next year." },
];

export default function LandingPage() {
  const authed = cookies().get("hs_auth")?.value === "1";
  const ctaHref = authed ? "/dashboard" : "/login";
  const ctaLabel = authed ? "Enter console" : "Sign in as Credit Officer";

  return (
    <div>
      {/* Public top bar */}
      <header className="border-b border-border bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <BookMarked size={20} />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-bold text-foreground">MSME Business Passport</span>
              <span className="text-[11px] font-medium text-foreground-muted">IDBI Innovate 2026 · Track 3</span>
            </span>
          </div>
          <Link href={ctaHref}>
            <Button size="sm">
              <LogIn size={16} /> {authed ? "Console" : "Sign in"}
            </Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        {/* Hero */}
        <section className="passport-paper rounded-2xl border border-border bg-surface p-8 shadow-sm sm:p-12">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
            <ScanLine size={14} /> A credit passport for the credit-invisible
          </span>
          <h1 className="mt-5 max-w-3xl font-serif text-4xl font-bold leading-tight text-foreground sm:text-6xl">
            Lend to the MSMEs the paperwork can&apos;t see.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-foreground-muted">
            We fuse GST, UPI, Account Aggregator, EPFO and electricity data into an earned
            <em> Business Passport</em>, a real-time trust graph, and an AI digital twin — turning
            scattered alternate data into a credit decision in seconds.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={ctaHref}>
              <Button size="lg">
                <LogIn size={18} /> {ctaLabel}
              </Button>
            </Link>
          </div>
          <p className="mt-3 text-xs text-foreground-faint">
            Demo access · synthetic data only · deterministic &amp; auditable
          </p>
        </section>

        {/* Impact */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {IMPACT.map((m) => (
            <div key={m.label} className="rounded-xl border border-border bg-surface p-5">
              <m.icon size={20} className="text-primary" />
              <p className="mt-2 text-3xl font-bold tabular-nums text-foreground">{m.value}</p>
              <p className="text-sm font-semibold text-foreground">{m.label}</p>
              <p className="text-xs text-foreground-faint">{m.sub}</p>
            </div>
          ))}
        </section>

        {/* Features */}
        <section>
          <h2 className="text-2xl font-bold text-foreground">One dashboard, the whole business</h2>
          <p className="mt-1 text-foreground-muted">Everything a lender needs to look beyond the credit score.</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-xl border border-border bg-surface p-5">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
                  <f.icon size={20} />
                </span>
                <p className="mt-3 font-bold text-foreground">{f.title}</p>
                <p className="mt-1 text-sm text-foreground-muted">{f.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="rounded-2xl border border-border bg-surface p-8">
          <h2 className="text-2xl font-bold text-foreground">How it works</h2>
          <ol className="mt-6 grid gap-6 sm:grid-cols-3">
            {[
              { n: 1, t: "Consent", d: "The MSME shares data via Account Aggregator — DPDP-compliant, revocable." },
              { n: 2, t: "Aggregate & score", d: "Seven sources fuse into six visas and a 300–900 passport, deterministically." },
              { n: 3, t: "Decide", d: "Go / conditional / no-go with a suggested ceiling — auditable to named signals." },
            ].map((s) => (
              <li key={s.n} className="flex gap-3">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{s.n}</span>
                <div>
                  <p className="font-semibold text-foreground">{s.t}</p>
                  <p className="text-sm text-foreground-muted">{s.d}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8">
            <Link href={ctaHref}>
              <Button size="lg">{ctaLabel} →</Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-center text-xs text-foreground-faint">
        IDBI Innovate 2026 · Track 3 · MSME Financial Health Score · Synthetic data only
      </footer>
    </div>
  );
}
