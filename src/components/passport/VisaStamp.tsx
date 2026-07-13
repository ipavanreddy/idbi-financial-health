import { CheckCircle2, MinusCircle, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Signal, StampStatus, Visa } from "@/lib/types";
import { ScoreBar } from "@/components/ui/ScoreBar";
import { VISA_COLOR, VISA_ICON } from "./visaVisuals";

const STATUS_LABEL: Record<StampStatus, string> = {
  granted: "STAMPED",
  conditional: "PROVISIONAL",
  denied: "NOT EARNED",
};

function StatusMark({ status }: { status: StampStatus }) {
  if (status === "granted") return <CheckCircle2 size={16} className="text-success" />;
  if (status === "conditional") return <MinusCircle size={16} className="text-warning" />;
  return <XCircle size={16} className="text-error" />;
}

function SignalRow({ signal }: { signal: Signal }) {
  const dot =
    signal.impact === "positive"
      ? "bg-success"
      : signal.impact === "negative"
        ? "bg-error"
        : "bg-foreground-faint";
  return (
    <li className="flex items-start gap-2 text-sm">
      <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", dot)} />
      <span className="flex-1 text-foreground-muted">
        {signal.label}
        {signal.detail ? <span className="block text-xs text-foreground-faint">{signal.detail}</span> : null}
      </span>
      <span className="shrink-0 font-semibold text-foreground">{signal.value}</span>
    </li>
  );
}

/** One visa presented as a passport "stamp" card with its earning signals. */
export function VisaStamp({ visa }: { visa: Visa }) {
  const color = VISA_COLOR[visa.key];
  const Icon = VISA_ICON[visa.key];
  const earned = visa.status !== "denied";

  return (
    <div className="flex flex-col rounded-xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span
            className="grid h-11 w-11 place-items-center rounded-lg"
            style={{ backgroundColor: `color-mix(in srgb, ${color} 14%, white)`, color }}
          >
            <Icon size={22} />
          </span>
          <div>
            <p className="text-sm font-bold text-foreground">{visa.name}</p>
            <p className="text-xs text-foreground-muted">{visa.tagline}</p>
          </div>
        </div>
        <div
          className={cn(
            "flex flex-col items-center gap-0.5 px-2.5 py-1 text-center",
            earned ? "stamp-earned" : "stamp-pending",
          )}
        >
          <span className="text-[10px] font-bold tracking-wide">{STATUS_LABEL[visa.status]}</span>
          <span className="text-lg font-bold leading-none">{visa.grade}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <span className="text-2xl font-bold tabular-nums text-foreground">{visa.score}</span>
        <span className="text-xs text-foreground-faint">/ 100</span>
        <ScoreBar value={visa.score} color={color} className="flex-1" />
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-sm text-foreground-muted">
        <StatusMark status={visa.status} />
        {visa.summary}
      </p>

      <div className="mt-4 border-t border-border pt-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-foreground-faint">Top signals</p>
        <ul className="space-y-2">
          {visa.signals.map((s) => (
            <SignalRow key={s.label} signal={s} />
          ))}
        </ul>
      </div>
    </div>
  );
}
