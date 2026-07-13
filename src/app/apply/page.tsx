import { PORTFOLIO } from "@/lib/data";
import { ApplyWizard, type BusinessLite } from "./ApplyWizard";

export default function ApplyPage() {
  const businesses: BusinessLite[] = PORTFOLIO.map((r) => ({
    id: r.msme.id,
    name: r.msme.name,
    logo: r.msme.logo,
    city: r.msme.city,
    sector: r.msme.sector,
    ntc: r.msme.ntc,
    ntb: r.msme.ntb,
  }));

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="font-serif text-3xl font-bold text-foreground">New MSME assessment</h1>
        <p className="mt-1 text-sm text-foreground-muted">
          Consent-first onboarding — the same flow an MSME would complete via Account Aggregator.
        </p>
      </div>
      <ApplyWizard businesses={businesses} />
    </div>
  );
}
