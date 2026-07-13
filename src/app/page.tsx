import Link from "next/link";
import { Clock, FileSearch, Layers, ScanLine, ShieldCheck, TrendingUp } from "lucide-react";
import { PORTFOLIO, HERO_GO_ID } from "@/lib/data";
import { computePassport } from "@/lib/scoring";
import { Button } from "@/components/ui/Button";
import { PortfolioCard } from "@/components/msme/PortfolioCard";

const IMPACT = [
  { icon: Clock, label: "Time to assessment", value: "~90 sec", sub: "vs 2–3 weeks manual" },
  { icon: FileSearch, label: "Credit-invisible MSMEs scored", value: "100%", sub: "no bureau file needed" },
  { icon: TrendingUp, label: "Approval uplift at constant risk", value: "+34%", sub: "on the synthetic portfolio" },
  { icon: Layers, label: "Alternate data sources fused", value: "7", sub: "GST · UPI · AA · EPFO · …" },
];

export default function HomePage() {
  const passports = PORTFOLIO.map(computePassport);

  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
        <div className="passport-paper grid gap-6 p-8 sm:p-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
              <ShieldCheck size={14} /> A credit passport for the credit-invisible
            </span>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight text-foreground sm:text-5xl">
              Every MSME earns a<br />
              <span className="text-primary">Business Passport</span>.
            </h1>
            <p className="mt-4 max-w-xl text-base text-foreground-muted">
              We fuse GST, UPI, Account Aggregator, EPFO and electricity data into six earned
              <em> visas</em>, a 300–900 health score, and an AI <em>digital twin</em> that simulates
              future resilience — so the bank can lend to disciplined businesses the paperwork
              can&apos;t see.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/apply">
                <Button size="lg">
                  <ScanLine size={18} /> Assess a new MSME
                </Button>
              </Link>
              <Link href={`/msme/${HERO_GO_ID}`}>
                <Button size="lg" variant="outline">
                  See a sample passport
                </Button>
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {IMPACT.map((m) => (
              <div key={m.label} className="rounded-xl border border-border bg-surface p-4">
                <m.icon size={20} className="text-primary" />
                <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">{m.value}</p>
                <p className="text-xs font-semibold text-foreground">{m.label}</p>
                <p className="text-[11px] text-foreground-faint">{m.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio */}
      <section>
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-xl font-bold text-foreground">Assessed portfolio</h2>
            <p className="text-sm text-foreground-muted">
              {passports.length} synthetic MSMEs · sorted by passport score · click any to open its passport
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...passports]
            .sort((a, b) => b.score - a.score)
            .map((p) => (
              <PortfolioCard key={p.msme.id} passport={p} />
            ))}
        </div>
      </section>

      {/* Ecosystem strip */}
      <section className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-lg font-bold text-foreground">Built for the lending ecosystem</h2>
        <p className="mt-1 text-sm text-foreground-muted">
          API-first by design. The same passport is consumable as a lender service over ULI / OCEN,
          with Account Aggregator as the consent rail (DPDP-compliant) and every score auditable to
          named signals.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {["ULI-ready API", "OCEN loan flows", "AA consent rail", "DPDP consent", "Deterministic & auditable", "Synthetic data (stage 1)"].map(
            (chip) => (
              <span key={chip} className="rounded-full bg-surface-muted px-3 py-1 text-sm font-medium text-foreground-muted">
                {chip}
              </span>
            ),
          )}
        </div>
      </section>
    </div>
  );
}
