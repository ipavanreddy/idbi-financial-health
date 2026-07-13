import { MapPin, ShieldCheck } from "lucide-react";
import type { Msme } from "@/lib/types";
import { Badge, BandBadge } from "@/components/ui/Badge";
import type { DecisionBand } from "@/lib/types";
import { inr } from "@/lib/format";

/** Identity card for one MSME, shown above the passport hub. Logo is an emoji
 * placeholder until real brand assets are supplied. */
export function BusinessHeader({ msme, band }: { msme: Msme; band: DecisionBand }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="grid h-16 w-16 shrink-0 place-items-center rounded-xl bg-surface-muted text-4xl">
            {msme.logo}
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold text-foreground">{msme.name}</h1>
              <BandBadge band={band} />
            </div>
            <p className="text-sm text-foreground-muted">{msme.typeOfWork}</p>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-faint">
              <span className="inline-flex items-center gap-1">
                <MapPin size={12} /> {msme.city}, {msme.state}
              </span>
              <span>· {msme.sector}</span>
              <span>· GSTIN {msme.gstin}</span>
              <span>· {(msme.vintageMonths / 12).toFixed(1)} yrs vintage</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {msme.ntc && <Badge tone="info">New-to-Credit</Badge>}
          {msme.ntb && <Badge tone="primary">New-to-Bank</Badge>}
          <Badge tone="neutral">{inr(msme.monthlyRevenue)}/mo revenue</Badge>
        </div>
      </div>
      <p className="mt-4 flex items-center gap-2 rounded-lg bg-primary/5 px-3 py-2 text-sm text-foreground-muted">
        <ShieldCheck size={15} className="text-primary" />
        {msme.tagline}
      </p>
    </div>
  );
}
