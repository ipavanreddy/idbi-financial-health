import { HandCoins, Landmark, PiggyBank, Sparkles, TrendingUp } from "lucide-react";
import type { BusinessRemix, RemixBand, RemixInsight } from "@/lib/remix";
import { inr } from "@/lib/format";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";

const BAND_STYLE: Record<RemixBand, { bg: string; text: string; label: string }> = {
  invest: { bg: "var(--color-success-bg)", text: "var(--color-success)", label: "Invest" },
  steady: { bg: "var(--color-surface-muted)", text: "var(--color-text-muted)", label: "Steady" },
  conserve: { bg: "var(--color-warning-bg)", text: "var(--color-warning)", label: "Conserve" },
};

const INSIGHT_ICON = {
  invest: TrendingUp,
  borrow: Landmark,
  deploy: PiggyBank,
} as const;

function InsightCard({ insight }: { insight: RemixInsight }) {
  const Icon = INSIGHT_ICON[insight.kind];
  return (
    <Card>
      <CardBody className="space-y-2">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon size={20} />
        </span>
        <p className="text-sm font-bold text-foreground">{insight.title}</p>
        <p className="text-xs font-semibold text-primary">{insight.window}</p>
        <p className="text-sm text-foreground-muted">{insight.action}</p>
      </CardBody>
    </Card>
  );
}

export function RemixView({ remix }: { remix: BusinessRemix }) {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="overflow-hidden rounded-2xl bg-accent text-accent-foreground shadow-lg">
        <div className="passport-paper px-6 py-7 sm:px-9">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest opacity-85">
            <Sparkles size={16} /> Business Remix
          </p>
          <h2 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">{remix.headline}</h2>
          <p className="mt-2 max-w-2xl text-sm opacity-90">
            Last year&apos;s data, remixed into a when-and-where playbook: when your cash is strong
            enough to invest, when to line up credit before a dip, and where to place idle funds.
          </p>
        </div>
      </div>

      {/* Monthly cash-strength heatmap */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Cash-strength calendar</CardTitle>
          <span className="text-xs text-foreground-faint">avg surplus {inr(remix.avgSurplus)}/mo</span>
        </CardHeader>
        <CardBody>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
            {remix.months.map((m) => {
              const st = BAND_STYLE[m.band];
              return (
                <div
                  key={m.month}
                  className="rounded-lg border border-border p-3 text-center"
                  style={{ backgroundColor: st.bg }}
                >
                  <p className="text-sm font-bold text-foreground">{m.label}</p>
                  <p className="text-xs tabular-nums text-foreground-muted">{inr(m.surplus)}</p>
                  <p className="mt-1 text-[10px] font-bold uppercase tracking-wide" style={{ color: st.text }}>
                    {st.label}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="mt-3 flex flex-wrap gap-4 text-xs text-foreground-muted">
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded" style={{ backgroundColor: "var(--color-success-bg)" }} /> Invest — surplus is strong
            </span>
            <span className="flex items-center gap-1.5">
              <span className="inline-block h-3 w-3 rounded" style={{ backgroundColor: "var(--color-warning-bg)" }} /> Conserve — build a buffer
            </span>
            <span>Peak: <strong>{remix.peakMonth}</strong> · Trough: <strong>{remix.troughMonth}</strong></span>
          </div>
        </CardBody>
      </Card>

      {/* Timing insights */}
      <div className="grid gap-4 md:grid-cols-3">
        {remix.insights.map((i) => (
          <InsightCard key={i.kind} insight={i} />
        ))}
      </div>

      {/* Where to borrow / deploy */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardBody className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <HandCoins size={20} />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Where to borrow</p>
              <p className="text-sm text-foreground-muted">{remix.borrowFrom}</p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">
              <PiggyBank size={20} />
            </span>
            <div>
              <p className="text-sm font-semibold text-foreground">Where to place surplus</p>
              <p className="text-sm text-foreground-muted">{remix.deploySurplusTo}</p>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
