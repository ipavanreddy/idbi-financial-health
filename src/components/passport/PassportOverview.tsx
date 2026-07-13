import { ArrowUpRight, ShieldAlert, Sparkles, TrendingUp } from "lucide-react";
import type { Passport } from "@/lib/types";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { BandBadge } from "@/components/ui/Badge";
import { ScoreDial } from "@/components/ui/ScoreDial";
import { VisaRadar } from "@/components/charts/VisaRadar";
import { ScoreTrend } from "@/components/charts/ScoreTrend";
import { VisaStamp } from "./VisaStamp";

function List({ title, items, icon, tone }: { title: string; items: string[]; icon: React.ReactNode; tone: string }) {
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold" style={{ color: tone }}>
        {icon}
        {title}
      </p>
      <ul className="space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="text-sm leading-snug text-foreground-muted">
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PassportOverview({ passport }: { passport: Passport }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-6">
            <ScoreDial score={passport.score} band={passport.band} grade={passport.grade} />
            <BandBadge band={passport.band} className="text-sm px-3 py-1" />
            <p className="text-center text-sm text-foreground-muted">
              Composite of six visas · weighted, deterministic, and fully traceable to named signals.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Health profile</CardTitle>
            <span className="text-xs text-foreground-faint">6 dimensions · 0–100 each</span>
          </CardHeader>
          <CardBody>
            <VisaRadar visas={passport.visas} />
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Passport score — last 12 months</CardTitle>
          </CardHeader>
          <CardBody>
            <ScoreTrend data={passport.trend} />
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-5">
            <List title="Strengths" items={passport.strengths} icon={<Sparkles size={15} />} tone="var(--color-success)" />
            <List title="Risks" items={passport.risks} icon={<ShieldAlert size={15} />} tone="var(--color-error)" />
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex items-center gap-2">
          <TrendingUp size={18} className="text-primary" />
          <CardTitle>What would improve this score</CardTitle>
        </CardHeader>
        <CardBody>
          <ul className="grid gap-3 sm:grid-cols-3">
            {passport.improvements.map((imp, i) => (
              <li key={i} className="flex items-start gap-2 rounded-lg bg-surface-muted p-3 text-sm text-foreground-muted">
                <ArrowUpRight size={16} className="mt-0.5 shrink-0 text-primary" />
                {imp}
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-foreground">The six visas</h3>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {passport.visas.map((v) => (
            <VisaStamp key={v.key} visa={v} />
          ))}
        </div>
      </div>
    </div>
  );
}
