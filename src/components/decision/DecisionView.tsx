import { CheckCircle2, CircleDollarSign, ClipboardList, Percent, ShieldCheck } from "lucide-react";
import type { Msme, Passport } from "@/lib/types";
import { inrFull } from "@/lib/format";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { BandBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { BeyondCreditScore } from "./BeyondCreditScore";

const BAND_HEADLINE: Record<string, string> = {
  GO: "Approve — full ticket",
  CONDITIONAL: "Approve with conditions",
  NO_GO: "Decline — guide to improve",
};

const BAND_TONE: Record<string, string> = {
  GO: "var(--color-success)",
  CONDITIONAL: "var(--color-warning)",
  NO_GO: "var(--color-error)",
};

export function DecisionView({ passport, msme }: { passport: Passport; msme: Msme }) {
  const d = passport.decision;
  const tone = BAND_TONE[d.band];

  return (
    <div className="space-y-6">
      {/* Officer verdict banner */}
      <Card className="overflow-hidden">
        <div className="border-l-4 px-6 py-5" style={{ borderColor: tone }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <ShieldCheck size={28} style={{ color: tone }} />
              <div>
                <p className="text-lg font-bold text-foreground">{BAND_HEADLINE[d.band]}</p>
                <p className="text-sm text-foreground-muted">Credit-officer recommendation</p>
              </div>
            </div>
            <BandBadge band={d.band} className="px-3 py-1 text-sm" />
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground-muted">{d.rationale}</p>
        </div>
      </Card>

      {/* Terms */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-lg bg-primary/10 text-primary">
              <CircleDollarSign size={24} />
            </span>
            <div>
              <p className="text-sm text-foreground-muted">Suggested sanction ceiling</p>
              <p className="text-2xl font-bold text-foreground">
                {d.suggestedCeiling > 0 ? inrFull(d.suggestedCeiling) : "—"}
              </p>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="grid h-12 w-12 place-items-center rounded-lg bg-accent/10 text-accent">
              <Percent size={24} />
            </span>
            <div>
              <p className="text-sm text-foreground-muted">Indicative rate</p>
              <p className="text-2xl font-bold text-foreground">
                {d.suggestedRate > 0 ? `${d.suggestedRate}% p.a.` : "—"}
              </p>
            </div>
          </CardBody>
        </Card>
      </div>

      <BeyondCreditScore msme={msme} passportScore={passport.score} band={d.band} />

      {/* Conditions */}
      <Card>
        <CardHeader className="flex items-center gap-2">
          <ClipboardList size={18} className="text-primary" />
          <CardTitle>{d.band === "NO_GO" ? "Why it failed & the path back" : "Conditions"}</CardTitle>
        </CardHeader>
        <CardBody>
          {d.conditions.length ? (
            <ul className="space-y-2">
              {d.conditions.map((c, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-foreground-muted">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0" style={{ color: tone }} />
                  {c}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-foreground-muted">No conditions — clean sanction.</p>
          )}
        </CardBody>
      </Card>

      <div className="flex flex-wrap gap-3 no-print">
        <Button variant={d.band === "NO_GO" ? "outline" : "primary"}>
          {d.band === "GO" ? "Sanction & disburse" : d.band === "CONDITIONAL" ? "Approve with conditions" : "Send improvement plan"}
        </Button>
        <Button variant="outline" onClick={undefined}>Escalate to relationship manager</Button>
      </div>
    </div>
  );
}
