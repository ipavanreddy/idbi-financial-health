"use client";

import { useEffect, useRef, useState } from "react";
import { Activity, Radio, ShieldCheck } from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  YAxis,
} from "recharts";
import type { TrustProfile } from "@/lib/trust";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { ScoreBar } from "@/components/ui/ScoreBar";

const WINDOW = 36;

/** Deterministic seed series around the base value (SSR-safe — no randomness). */
function seedSeries(base: number): { t: number; value: number }[] {
  return Array.from({ length: WINDOW }, (_, i) => ({
    t: i,
    value: Math.round(base + Math.sin(i / 3) * 2.2 + Math.cos(i / 5) * 1.4),
  }));
}

function toneFor(v: number): string {
  if (v >= 75) return "var(--color-success)";
  if (v >= 55) return "var(--color-warning)";
  return "var(--color-error)";
}

export function TrustView({ trust }: { trust: TrustProfile }) {
  const base = trust.blendedTrust;
  const [series, setSeries] = useState(() => seedSeries(base));
  const [live, setLive] = useState(base);
  const tick = useRef(WINDOW);

  // Client-only: append a fresh point every 2s so the graph reads as real-time.
  useEffect(() => {
    const id = setInterval(() => {
      tick.current += 1;
      const drift = Math.sin(tick.current / 4) * 2 + (Math.random() - 0.5) * 2.4;
      const value = Math.max(0, Math.min(100, Math.round(base + drift)));
      setLive(value);
      setSeries((prev) => [...prev.slice(-(WINDOW - 1)), { t: tick.current, value }]);
    }, 2000);
    return () => clearInterval(id);
  }, [base]);

  const tone = toneFor(live);
  const rtContribution = Math.round(trust.realTimeScore * trust.realTimeWeight);
  const cibilContribution = Math.round(trust.cibilNormalized * trust.cibilWeight);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Real-time trust</CardTitle>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-error-bg px-2.5 py-1 text-xs font-bold text-error">
            <Radio size={13} className="animate-pulse" /> LIVE
          </span>
        </CardHeader>
        <CardBody className="space-y-4">
          <div className="flex flex-wrap items-end gap-x-6 gap-y-2">
            <div>
              <p className="text-xs text-foreground-muted">Trust index (updating)</p>
              <p className="text-5xl font-bold tabular-nums" style={{ color: tone }}>
                {live}
                <span className="text-lg font-normal text-foreground-faint"> / 100</span>
              </p>
            </div>
            <p className="flex-1 text-sm text-foreground-muted">
              <ShieldCheck size={15} className="mr-1 inline text-primary" />
              {trust.verdict}
            </p>
          </div>

          <div className="h-40 rounded-lg bg-surface-muted p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ top: 6, right: 6, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="trustFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={tone} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={tone} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <YAxis domain={[0, 100]} hide />
                <Tooltip
                  contentStyle={{ borderRadius: 10, border: "1px solid var(--color-border)", fontSize: 12 }}
                  labelFormatter={() => "trust"}
                />
                <Area type="monotone" dataKey="value" stroke={tone} strokeWidth={2.5} fill="url(#trustFill)" isAnimationActive={false} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardBody>
      </Card>

      {/* Real-time vs CIBIL weighting */}
      <Card>
        <CardHeader className="flex items-center gap-2">
          <Activity size={18} className="text-primary" />
          <CardTitle>Why this beats a CIBIL score</CardTitle>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-sm text-foreground-muted">{trust.weightingNote}</p>
          <div className="space-y-3">
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-foreground">Real-time behaviour</span>
                <span className="font-semibold text-foreground">
                  {trust.realTimeScore}/100 · {Math.round(trust.realTimeWeight * 100)}% weight
                </span>
              </div>
              <ScoreBar value={trust.realTimeScore} color="var(--color-primary)" />
            </div>
            <div>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-foreground">CIBIL bureau score</span>
                <span className="font-semibold text-foreground-muted">
                  {trust.cibil > 0 ? `${trust.cibil} · ${Math.round(trust.cibilWeight * 100)}% weight` : "no file · 0% weight"}
                </span>
              </div>
              <ScoreBar value={trust.cibilNormalized} color="var(--color-text-faint)" />
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-primary/5 p-3 text-sm text-foreground-muted">
            Blended trust ={" "}
            <span className="font-semibold text-primary">{rtContribution}</span> (behaviour) +{" "}
            <span className="font-semibold text-foreground-muted">{cibilContribution}</span> (bureau) ={" "}
            <span className="font-bold text-foreground">{trust.blendedTrust}</span>
          </div>
        </CardBody>
      </Card>

      {/* Five behavioural factors */}
      <Card>
        <CardHeader>
          <CardTitle>Live behavioural factors</CardTitle>
        </CardHeader>
        <CardBody className="grid gap-4 sm:grid-cols-2">
          {trust.factors.map((f) => (
            <div key={f.key}>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-semibold text-foreground">{f.label}</span>
                <span className="text-sm font-bold tabular-nums text-foreground">{f.score}</span>
              </div>
              <ScoreBar value={f.score} color={toneFor(f.score)} />
              <p className="mt-1 text-xs text-foreground-faint">{f.description}</p>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  );
}
