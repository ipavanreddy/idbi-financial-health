import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { DecisionBand } from "@/lib/types";

type Tone = "success" | "warning" | "error" | "info" | "neutral" | "primary";

const TONE: Record<Tone, string> = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
  error: "bg-error-bg text-error",
  info: "bg-info-bg text-info",
  neutral: "bg-surface-muted text-foreground-muted",
  primary: "bg-primary/10 text-primary",
};

interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}

export function Badge({ tone = "neutral", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
        TONE[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

const BAND_TONE: Record<DecisionBand, Tone> = {
  GO: "success",
  CONDITIONAL: "warning",
  NO_GO: "error",
};

const BAND_LABEL: Record<DecisionBand, string> = {
  GO: "GO",
  CONDITIONAL: "CONDITIONAL",
  NO_GO: "NO-GO",
};

export function BandBadge({ band, className }: { band: DecisionBand; className?: string }) {
  return (
    <Badge tone={BAND_TONE[band]} className={className}>
      {BAND_LABEL[band]}
    </Badge>
  );
}
