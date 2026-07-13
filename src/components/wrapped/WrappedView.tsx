import { Award, CalendarHeart, Flame, Sparkles, TrendingUp, Users } from "lucide-react";
import type { WrappedStat, WrappedStory } from "@/lib/wrapped";
import { Card, CardBody } from "@/components/ui/Card";
import { inr } from "@/lib/format";

const ACCENT: Record<NonNullable<WrappedStat["accent"]>, string> = {
  primary: "var(--color-primary)",
  accent: "var(--color-accent)",
  info: "var(--color-info)",
  success: "var(--color-success)",
};

function StatTile({ stat }: { stat: WrappedStat }) {
  const color = ACCENT[stat.accent ?? "primary"];
  return (
    <div className="rounded-xl border border-border bg-surface p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-foreground-faint">{stat.label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums" style={{ color }}>
        {stat.value}
      </p>
      {stat.sub ? <p className="text-xs text-foreground-muted">{stat.sub}</p> : null}
    </div>
  );
}

export function WrappedView({ story }: { story: WrappedStory }) {
  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="overflow-hidden rounded-2xl bg-primary text-primary-foreground shadow-lg">
        <div className="passport-paper px-6 py-8 sm:px-10 sm:py-10">
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-widest opacity-80">
            <Sparkles size={16} /> Year Wrapped
          </p>
          <h2 className="mt-2 font-serif text-3xl font-bold sm:text-5xl">{story.headline}</h2>
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-1.5 text-lg font-semibold">
            <Award size={18} /> {story.subhead}
          </p>
        </div>
      </div>

      {/* Big stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {story.stats.map((s) => (
          <StatTile key={s.label} stat={s} />
        ))}
      </div>

      {/* Story beats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardBody className="space-y-1">
            <TrendingUp size={20} className="text-success" />
            <p className="text-sm text-foreground-muted">Revenue momentum</p>
            <p className="text-3xl font-bold tabular-nums text-foreground">
              {story.growthPct >= 0 ? "+" : ""}
              {story.growthPct}%
            </p>
            <p className="text-xs text-foreground-faint">first quarter → last quarter</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-1">
            <Flame size={20} className="text-accent" />
            <p className="text-sm text-foreground-muted">On-time filing streak</p>
            <p className="text-3xl font-bold tabular-nums text-foreground">{story.filingStreak} mo</p>
            <p className="text-xs text-foreground-faint">consecutive on-time GST returns</p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-1">
            <Users size={20} className="text-info" />
            <p className="text-sm text-foreground-muted">Customer concentration</p>
            <p className="text-3xl font-bold tabular-nums text-foreground">{story.topCustomerShare}%</p>
            <p className="text-xs text-foreground-faint">of revenue from the top customer</p>
          </CardBody>
        </Card>
      </div>

      {/* Best month + most improved */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-lg bg-success-bg text-success">
              <CalendarHeart size={24} />
            </span>
            <div>
              <p className="text-sm text-foreground-muted">Best month</p>
              <p className="text-lg font-bold text-foreground">
                {story.bestMonth.month} · {inr(story.bestMonth.turnover)}
              </p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
              <Award size={24} />
            </span>
            <div>
              <p className="text-sm text-foreground-muted">Standout capability</p>
              <p className="text-lg font-bold text-foreground">{story.mostImprovedVisa}</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Next year */}
      <div className="rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 p-6">
        <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-primary">
          <Sparkles size={16} /> How to perform next year
        </p>
        <p className="mt-2 text-lg font-medium text-foreground">{story.nextYearTip}</p>
      </div>
    </div>
  );
}
