import { ArrowRight, Eye, FileX } from "lucide-react";
import type { Msme } from "@/lib/types";
import { Card, CardBody } from "@/components/ui/Card";

/**
 * The thesis, made visual: the bureau score alone would mislead this lender.
 * Contrasts the traditional CIBIL-style score with the passport verdict.
 */
export function BeyondCreditScore({ msme, passportScore, band }: { msme: Msme; passportScore: number; band: string }) {
  const bureau = msme.traditionalCreditScore;
  const noFile = bureau === 0;
  const mismatch =
    (bureau >= 800 && band !== "GO") || (bureau > 0 && bureau < 700 && band === "GO") || noFile;

  return (
    <Card>
      <CardBody className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-wide text-foreground-faint">Look beyond the credit score</p>
        <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
          <div className="rounded-xl border border-border bg-surface-muted p-4 text-center">
            <p className="text-xs text-foreground-muted">Traditional bureau score</p>
            {noFile ? (
              <p className="mt-1 flex items-center justify-center gap-2 text-xl font-bold text-foreground-faint">
                <FileX size={20} /> No file
              </p>
            ) : (
              <p className="mt-1 text-3xl font-bold tabular-nums text-foreground-faint">{bureau}</p>
            )}
            <p className="mt-1 text-xs text-foreground-faint">{noFile ? "credit-invisible" : "paperwork-based"}</p>
          </div>

          <ArrowRight className="mx-auto hidden text-foreground-faint sm:block" />

          <div className="rounded-xl border-2 border-primary/40 bg-primary/5 p-4 text-center">
            <p className="text-xs font-semibold text-primary">Business Passport score</p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-primary">{passportScore}</p>
            <p className="mt-1 text-xs text-foreground-muted">behaviour + alternate data</p>
          </div>
        </div>

        {mismatch ? (
          <p className="flex items-start gap-2 rounded-lg bg-warning-bg p-3 text-sm text-foreground-muted">
            <Eye size={16} className="mt-0.5 shrink-0 text-warning" />
            {noFile
              ? "This enterprise has no bureau file at all — the old system would auto-reject it. The passport makes it scoreable from real behaviour."
              : bureau >= 800
                ? "A high bureau score hides weak fundamentals here. The passport catches what the paperwork misses."
                : "A modest bureau score understates a disciplined business. The passport surfaces the strength the bureau ignores."}
          </p>
        ) : (
          <p className="rounded-lg bg-surface-muted p-3 text-sm text-foreground-muted">
            Bureau and passport agree here — but the passport still shows the lender <em>why</em>, in named signals.
          </p>
        )}
      </CardBody>
    </Card>
  );
}
