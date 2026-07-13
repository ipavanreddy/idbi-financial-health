import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  FileCheck2,
  Info,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import type { ComplianceFile, ComplianceNotice, NoticeSeverity } from "@/lib/compliance";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

const SEV: Record<NoticeSeverity, { icon: typeof Info; tone: string; bg: string }> = {
  action: { icon: AlertTriangle, tone: "var(--color-error)", bg: "var(--color-error-bg)" },
  info: { icon: Info, tone: "var(--color-info)", bg: "var(--color-info-bg)" },
  ok: { icon: BadgeCheck, tone: "var(--color-success)", bg: "var(--color-success-bg)" },
};

function NoticeRow({ notice }: { notice: ComplianceNotice }) {
  const s = SEV[notice.severity];
  const Icon = s.icon;
  return (
    <div className="flex items-start gap-3 rounded-lg border border-border p-3" style={{ backgroundColor: s.bg }}>
      <Icon size={18} className="mt-0.5 shrink-0" style={{ color: s.tone }} />
      <div className="flex-1">
        <div className="flex flex-wrap items-center justify-between gap-1">
          <p className="text-sm font-semibold text-foreground">{notice.title}</p>
          {notice.due ? (
            <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: s.tone }}>
              <CalendarClock size={12} /> {notice.due}
            </span>
          ) : null}
        </div>
        <p className="text-xs text-foreground-faint">{notice.authority}</p>
        <p className="mt-1 text-sm text-foreground-muted">{notice.detail}</p>
      </div>
    </div>
  );
}

export function ComplianceView({ file }: { file: ComplianceFile }) {
  return (
    <div className="space-y-6">
      {/* Status banner */}
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="grid h-11 w-11 place-items-center rounded-lg"
              style={{
                backgroundColor: file.overall === "compliant" ? "var(--color-success-bg)" : "var(--color-warning-bg)",
                color: file.overall === "compliant" ? "var(--color-success)" : "var(--color-warning)",
              }}
            >
              <ShieldCheck size={22} />
            </span>
            <div>
              <p className="font-bold text-foreground">
                {file.overall === "compliant" ? "Legally compliant" : `${file.actionCount} action(s) needed`}
              </p>
              <p className="text-sm text-foreground-muted">KYC verified · consents active · statutory status below</p>
            </div>
          </div>
          <Badge tone={file.overall === "compliant" ? "success" : "warning"}>
            {file.overall === "compliant" ? "All clear" : "Attention"}
          </Badge>
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* KYC / documents */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <FileCheck2 size={18} className="text-primary" />
            <CardTitle>Documents &amp; identity (KYC)</CardTitle>
          </CardHeader>
          <CardBody className="divide-y divide-border">
            {file.kyc.map((d) => (
              <div key={d.label} className="flex items-center justify-between py-2.5">
                <span className="text-sm text-foreground-muted">{d.label}</span>
                <span className="flex items-center gap-2">
                  <span className="font-mono text-sm font-semibold text-foreground">{d.value}</span>
                  {d.status === "verified" ? (
                    <BadgeCheck size={16} className="text-success" />
                  ) : (
                    <span className="text-xs text-warning">pending</span>
                  )}
                </span>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Consents */}
        <Card>
          <CardHeader className="flex items-center gap-2">
            <Landmark size={18} className="text-primary" />
            <CardTitle>Approved data consents</CardTitle>
          </CardHeader>
          <CardBody className="space-y-2.5">
            {file.consents.map((c) => (
              <div key={c.source} className="rounded-lg bg-surface-muted p-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-foreground">{c.source}</span>
                  <Badge tone="success">active</Badge>
                </div>
                <p className="text-xs text-foreground-muted">{c.scope}</p>
                <p className="mt-0.5 text-[11px] text-foreground-faint">
                  Granted {c.grantedOn} · valid till {c.validTill} · DPDP-compliant, revocable
                </p>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      {/* Government notices */}
      <Card>
        <CardHeader className="flex items-center gap-2">
          <AlertTriangle size={18} className="text-primary" />
          <CardTitle>Government notices &amp; statutory actions</CardTitle>
        </CardHeader>
        <CardBody className="space-y-2.5">
          {file.notices.map((n, i) => (
            <NoticeRow key={i} notice={n} />
          ))}
        </CardBody>
      </Card>
    </div>
  );
}
