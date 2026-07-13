"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { inr, monthLabel } from "@/lib/format";

interface ProjectionChartProps {
  data: { month: string; withoutLoan: number; withLoan: number }[];
  height?: number;
}

/** Projected monthly surplus cash, with and without the simulated loan EMI. */
export function ProjectionChart({ data, height = 240 }: ProjectionChartProps) {
  const chartData = data.map((d) => ({ ...d, month: monthLabel(d.month) }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: 8 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
        <XAxis dataKey="month" tick={{ fill: "var(--color-text-muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
        <YAxis
          tickFormatter={(v: number) => inr(v)}
          tick={{ fill: "var(--color-text-muted)", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={56}
        />
        <Tooltip
          formatter={(v: number) => inr(v)}
          contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)", fontSize: 12, boxShadow: "var(--shadow-md)" }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <ReferenceLine y={0} stroke="var(--color-error)" strokeDasharray="4 4" />
        <Line type="monotone" dataKey="withoutLoan" name="Today" stroke="var(--color-text-faint)" strokeWidth={2} dot={false} />
        <Line type="monotone" dataKey="withLoan" name="With new EMI" stroke="var(--color-primary)" strokeWidth={2.5} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
