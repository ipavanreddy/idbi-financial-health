import { cn } from "@/lib/cn";

interface ScoreBarProps {
  /** 0..100 */
  value: number;
  /** CSS color var, e.g. "var(--color-dim-cashflow)". */
  color?: string;
  className?: string;
  height?: number;
}

/** A thin filled track — used for visa dimension scores. */
export function ScoreBar({ value, color = "var(--color-primary)", className, height = 8 }: ScoreBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("w-full overflow-hidden rounded-full bg-surface-muted", className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
    </div>
  );
}
