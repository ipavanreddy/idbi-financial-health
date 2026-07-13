"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck,
  Banknote,
  Building2,
  CheckCircle2,
  FileText,
  Landmark,
  Loader2,
  Lock,
  ScrollText,
  Users,
  Zap,
} from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { cn } from "@/lib/cn";
import { UploadStep } from "./UploadStep";

export interface BusinessLite {
  id: string;
  name: string;
  logo: string;
  city: string;
  sector: string;
  ntc: boolean;
  ntb: boolean;
}

const SOURCES = [
  { key: "gst", label: "GST Returns", detail: "Turnover trend & filing regularity", icon: FileText },
  { key: "upi", label: "UPI Settlements", detail: "Daily revenue rhythm & customers", icon: Banknote },
  { key: "aa", label: "Account Aggregator", detail: "Bank statements, buffer & bounces", icon: Landmark },
  { key: "epfo", label: "EPFO", detail: "Headcount stability", icon: Users },
  { key: "elec", label: "Electricity Board", detail: "Capacity-utilisation proxy", icon: Zap },
  { key: "wo", label: "Work Orders", detail: "Fulfilment & repeat clients", icon: ScrollText },
  { key: "sc", label: "Supply Chain", detail: "Supplier diversity & payment terms", icon: Building2 },
];

const STEPS = ["Select business", "Upload documents", "Consent", "Fetch data"];

export function ApplyWizard({ businesses }: { businesses: BusinessLite[] }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<BusinessLite | null>(null);
  const [consented, setConsented] = useState(false);
  const [fetched, setFetched] = useState(0);

  // Reveal data sources one-by-one when the fetch step begins.
  useEffect(() => {
    if (step !== 3) return;
    setFetched(0);
    const timer = setInterval(() => {
      setFetched((n) => {
        if (n >= SOURCES.length) {
          clearInterval(timer);
          return n;
        }
        return n + 1;
      });
    }, 420);
    return () => clearInterval(timer);
  }, [step]);

  const allFetched = fetched >= SOURCES.length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Stepper */}
      <ol className="flex items-center justify-center gap-2 text-sm">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span
              className={cn(
                "grid h-7 w-7 place-items-center rounded-full text-xs font-bold",
                i <= step ? "bg-primary text-primary-foreground" : "bg-surface-muted text-foreground-faint",
              )}
            >
              {i + 1}
            </span>
            <span className={cn("font-medium", i <= step ? "text-foreground" : "text-foreground-faint")}>{label}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-border" />}
          </li>
        ))}
      </ol>

      {/* Step 1 — select */}
      {step === 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Which enterprise are we assessing?</CardTitle>
          </CardHeader>
          <CardBody className="grid gap-3 sm:grid-cols-2">
            {businesses.map((b) => (
              <button
                key={b.id}
                onClick={() => {
                  setSelected(b);
                  setStep(1);
                }}
                className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 text-left transition-all hover:border-primary/40 hover:bg-surface-hover"
              >
                <span className="grid h-11 w-11 place-items-center rounded-lg bg-surface-muted text-2xl">{b.logo}</span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{b.name}</p>
                  <p className="truncate text-xs text-foreground-muted">{b.city} · {b.sector.split("—")[0].trim()}</p>
                </div>
                {(b.ntc || b.ntb) && <Badge tone="info">{b.ntc ? "NTC" : "NTB"}</Badge>}
              </button>
            ))}
          </CardBody>
        </Card>
      )}

      {/* Step 2 — upload documents */}
      {step === 1 && selected && (
        <UploadStep businessName={selected.name} onBack={() => setStep(0)} onContinue={() => setStep(2)} />
      )}

      {/* Step 3 — consent */}
      {step === 2 && selected && (
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Lock size={18} className="text-primary" />
            <CardTitle>Data-sharing consent</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center gap-3 rounded-lg bg-surface-muted p-3">
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-surface text-2xl">{selected.logo}</span>
              <div>
                <p className="font-semibold text-foreground">{selected.name}</p>
                <p className="text-xs text-foreground-muted">Consent requested via Account Aggregator</p>
              </div>
            </div>
            <p className="text-sm text-foreground-muted">
              To generate the Business Passport, IDBI Bank requests one-time, purpose-limited access
              to the following data for <strong>credit assessment</strong> only. You may revoke consent
              anytime. Processed under the DPDP Act.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {SOURCES.map((s) => (
                <li key={s.key} className="flex items-center gap-2 rounded-lg border border-border p-2.5 text-sm">
                  <s.icon size={16} className="text-primary" />
                  <span className="font-medium text-foreground">{s.label}</span>
                </li>
              ))}
            </ul>
            <label className="flex items-start gap-2.5 rounded-lg bg-primary/5 p-3 text-sm">
              <input
                type="checkbox"
                checked={consented}
                onChange={(e) => setConsented(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-[color:var(--color-primary)]"
              />
              <span className="text-foreground-muted">
                I consent to share the data above with IDBI Bank for the sole purpose of this credit
                assessment, for a period of 30 days.
              </span>
            </label>
            <div className="flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button disabled={!consented} onClick={() => setStep(3)}>
                <BadgeCheck size={16} /> Grant consent & continue
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Step 4 — fetch */}
      {step === 3 && selected && (
        <Card>
          <CardHeader>
            <CardTitle>Fetching alternate data…</CardTitle>
          </CardHeader>
          <CardBody className="space-y-3">
            {SOURCES.map((s, i) => {
              const done = i < fetched;
              const active = i === fetched;
              return (
                <div
                  key={s.key}
                  className={cn(
                    "flex items-center gap-3 rounded-lg border p-3 transition-all",
                    done ? "border-success/40 bg-success-bg" : active ? "border-primary/40" : "border-border opacity-60",
                  )}
                >
                  <s.icon size={18} className={done ? "text-success" : "text-foreground-muted"} />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{s.label}</p>
                    <p className="text-xs text-foreground-muted">{s.detail}</p>
                  </div>
                  {done ? (
                    <CheckCircle2 size={18} className="text-success" />
                  ) : active ? (
                    <Loader2 size={18} className="animate-spin text-primary" />
                  ) : null}
                </div>
              );
            })}
            <div className="flex justify-end pt-2">
              <Button disabled={!allFetched} onClick={() => router.push(`/msme/${selected.id}`)}>
                {allFetched ? "View Business Passport →" : "Aggregating…"}
              </Button>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
