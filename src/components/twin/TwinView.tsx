"use client";

import { useMemo, useState } from "react";
import { Bot, Gauge, Wallet, Users, Activity, TrendingDown } from "lucide-react";
import type { MsmeRecord, Passport } from "@/lib/types";
import { simulateLoan, type StressVerdict, type TwinVitals } from "@/lib/twin";
import { inr } from "@/lib/format";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProjectionChart } from "@/components/charts/ProjectionChart";

const VERDICT_TONE: Record<StressVerdict, "success" | "info" | "warning" | "error"> = {
  strong: "success",
  adequate: "info",
  thin: "warning",
  stressed: "error",
};

function Vital({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-surface-muted p-3">
      <span className="text-primary">{icon}</span>
      <div>
        <p className="text-xs text-foreground-muted">{label}</p>
        <p className="text-sm font-bold text-foreground">{value}</p>
      </div>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <label className="text-sm font-medium text-foreground-muted">{label}</label>
        <span className="text-sm font-bold text-foreground">{display}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-surface-muted accent-[color:var(--color-primary)]"
      />
    </div>
  );
}

export function TwinView({ record, twin, passport }: { record: MsmeRecord; twin: TwinVitals; passport: Passport }) {
  const suggested = passport.decision.suggestedCeiling || record.msme.monthlyRevenue * 3;
  const [amount, setAmount] = useState(Math.max(100000, Math.round(suggested / 50000) * 50000));
  const [tenure, setTenure] = useState(36);
  const [rate, setRate] = useState(passport.decision.suggestedRate || 13.5);

  const result = useMemo(
    () => simulateLoan(record, twin, { amount, tenureMonths: tenure, rate }),
    [record, twin, amount, tenure, rate],
  );
  const tone = VERDICT_TONE[result.verdict];

  return (
    <div className="space-y-6">
      {/* What the twin learned */}
      <Card>
        <CardHeader className="flex items-center gap-2">
          <Bot size={18} className="text-primary" />
          <CardTitle>Digital Twin — what it learned about {record.msme.name}</CardTitle>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {twin.learned.map((l, i) => (
              <span key={i} className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                {l}
              </span>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Vital icon={<Wallet size={18} />} label="Monthly sales (UPI)" value={inr(twin.monthlySales)} />
            <Vital icon={<Activity size={18} />} label="Net monthly cash" value={inr(twin.netMonthlyCash)} />
            <Vital icon={<Gauge size={18} />} label="Cash runway" value={`${twin.bufferMonths} months`} />
            <Vital icon={<Users size={18} />} label="Unique customers/mo" value={`${twin.learnedCustomers}`} />
          </div>
        </CardBody>
      </Card>

      {/* Simulator */}
      <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle>Simulate a loan</CardTitle>
          </CardHeader>
          <CardBody className="space-y-6">
            <Slider label="Loan amount" value={amount} min={100000} max={5000000} step={50000} display={inr(amount)} onChange={setAmount} />
            <Slider label="Tenure" value={tenure} min={12} max={84} step={6} display={`${tenure} months`} onChange={setTenure} />
            <Slider label="Interest rate" value={rate} min={10} max={20} step={0.25} display={`${rate.toFixed(2)}%`} onChange={setRate} />

            <div className="grid grid-cols-2 gap-3 border-t border-border pt-4">
              <div>
                <p className="text-xs text-foreground-muted">Projected EMI</p>
                <p className="text-xl font-bold text-foreground">{inr(result.emi)}<span className="text-sm font-normal text-foreground-faint">/mo</span></p>
              </div>
              <div>
                <p className="text-xs text-foreground-muted">Total obligation</p>
                <p className="text-xl font-bold text-foreground">{inr(result.totalMonthlyObligation)}<span className="text-sm font-normal text-foreground-faint">/mo</span></p>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle>Twin projection</CardTitle>
            <Badge tone={tone}>{result.headline}</Badge>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-lg bg-surface-muted p-3">
                <p className="text-xs text-foreground-muted">Coverage (DSCR)</p>
                <p className="text-xl font-bold tabular-nums text-foreground">{result.dscr}×</p>
              </div>
              <div className="rounded-lg bg-surface-muted p-3">
                <p className="text-xs text-foreground-muted">Post-loan runway</p>
                <p className="text-xl font-bold tabular-nums text-foreground">
                  {result.postLoanRunwayMonths === Infinity ? "Self-funding" : `${result.postLoanRunwayMonths} mo`}
                </p>
              </div>
              <div className="rounded-lg bg-surface-muted p-3">
                <p className="text-xs text-foreground-muted">Stress verdict</p>
                <p className="text-xl font-bold capitalize text-foreground">{result.verdict}</p>
              </div>
            </div>
            <ProjectionChart data={result.projection} />
            <p className="flex items-start gap-2 rounded-lg bg-info-bg p-3 text-sm text-foreground-muted">
              <TrendingDown size={16} className="mt-0.5 shrink-0 text-info" />
              {result.recommendation}
            </p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
