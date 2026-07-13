import type { DecisionBand } from "@/lib/types";

const BAND_COLOR: Record<DecisionBand, string> = {
  GO: "var(--color-success)",
  CONDITIONAL: "var(--color-warning)",
  NO_GO: "var(--color-error)",
};

interface ScoreDialProps {
  /** 300..900 */
  score: number;
  band: DecisionBand;
  grade: string;
  size?: number;
}

/** Semi-circular gauge for the composite passport score (300..900). */
export function ScoreDial({ score, band, grade, size = 200 }: ScoreDialProps) {
  const min = 300;
  const max = 900;
  const frac = Math.max(0, Math.min(1, (score - min) / (max - min)));
  const radius = size / 2 - 14;
  const cx = size / 2;
  const cy = size / 2;
  // Semicircle from 180° (left) to 0° (right).
  const startAngle = Math.PI;
  const endAngle = 0;
  const angle = startAngle + (endAngle - startAngle) * frac;

  const arcPath = (from: number, to: number) => {
    const x1 = cx + radius * Math.cos(from);
    const y1 = cy - radius * Math.sin(from);
    const x2 = cx + radius * Math.cos(to);
    const y2 = cy - radius * Math.sin(to);
    const largeArc = Math.abs(to - from) > Math.PI ? 1 : 0;
    // Upper semicircle in SVG's y-down space is the counter-clockwise sweep.
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 0 ${x2} ${y2}`;
  };

  const color = BAND_COLOR[band];

  return (
    <div className="relative inline-flex flex-col items-center" style={{ width: size, height: size * 0.62 }}>
      <svg width={size} height={size * 0.62} viewBox={`0 0 ${size} ${size * 0.62}`}>
        <path d={arcPath(startAngle, endAngle)} fill="none" stroke="var(--color-surface-muted)" strokeWidth={14} strokeLinecap="round" />
        <path d={arcPath(startAngle, angle)} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-x-0 top-[42%] flex flex-col items-center">
        <span className="text-4xl font-bold tabular-nums text-foreground">{score}</span>
        <span className="text-xs font-medium text-foreground-muted">/ 900 · Grade {grade}</span>
      </div>
    </div>
  );
}
