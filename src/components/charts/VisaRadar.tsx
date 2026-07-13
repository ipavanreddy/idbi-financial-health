"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import type { Visa } from "@/lib/types";

const SHORT: Record<string, string> = {
  cashflow: "Cash-Flow",
  trust: "Trust",
  supplyChain: "Supply-Chain",
  visibility: "Visibility",
  compliance: "Compliance",
  resilience: "Resilience",
};

export function VisaRadar({ visas, height = 300 }: { visas: Visa[]; height?: number }) {
  const data = visas.map((v) => ({ dimension: SHORT[v.key] ?? v.name, score: v.score }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke="var(--color-border)" />
        <PolarAngleAxis
          dataKey="dimension"
          tick={{ fill: "var(--color-text-muted)", fontSize: 12, fontWeight: 600 }}
        />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          dataKey="score"
          stroke="var(--color-primary)"
          fill="var(--color-primary)"
          fillOpacity={0.28}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
