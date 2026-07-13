import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Passport } from "@/lib/types";
import { Badge, BandBadge } from "@/components/ui/Badge";
import { VISA_COLOR } from "@/components/passport/visaVisuals";
import { inr } from "@/lib/format";

const BAND_TEXT: Record<string, string> = {
  GO: "var(--color-success)",
  CONDITIONAL: "var(--color-warning)",
  NO_GO: "var(--color-error)",
};

/** Compact MSME tile for the portfolio grid. */
export function PortfolioCard({ passport }: { passport: Passport }) {
  const { msme } = passport;
  const top = [...passport.visas].sort((a, b) => b.score - a.score).slice(0, 3);

  return (
    <Link
      href={`/msme/${msme.id}`}
      className="group flex flex-col rounded-xl border border-border bg-surface p-5 shadow-sm transition-all hover:border-primary/40 hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-lg bg-surface-muted text-2xl">{msme.logo}</span>
          <div>
            <p className="font-bold leading-tight text-foreground">{msme.name}</p>
            <p className="text-xs text-foreground-muted">{msme.city} · {msme.sector.split("—")[0].trim()}</p>
          </div>
        </div>
        <ArrowUpRight size={18} className="text-foreground-faint transition-colors group-hover:text-primary" />
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-xs text-foreground-muted">Passport score</p>
          <p className="text-3xl font-bold tabular-nums" style={{ color: BAND_TEXT[passport.band] }}>
            {passport.score}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-foreground-faint">
            Bureau: {msme.traditionalCreditScore === 0 ? "no file" : msme.traditionalCreditScore}
          </p>
          <BandBadge band={passport.band} />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border pt-3">
        {top.map((v) => (
          <span
            key={v.key}
            className="rounded-full px-2 py-0.5 text-[11px] font-semibold"
            style={{ color: VISA_COLOR[v.key], backgroundColor: `color-mix(in srgb, ${VISA_COLOR[v.key]} 12%, white)` }}
          >
            {v.name.replace(" Visa", "")} {v.grade}
          </span>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between text-xs text-foreground-muted">
        <span>{inr(msme.monthlyRevenue)}/mo</span>
        <span className="flex gap-1">
          {msme.ntc && <Badge tone="info">NTC</Badge>}
          {msme.ntb && <Badge tone="primary">NTB</Badge>}
        </span>
      </div>
    </Link>
  );
}
