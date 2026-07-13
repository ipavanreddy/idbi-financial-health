import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getRecord, PORTFOLIO } from "@/lib/data";
import { computePassport } from "@/lib/scoring";
import { computeTwin } from "@/lib/twin";
import { computeWrapped } from "@/lib/wrapped";
import { BusinessHeader } from "@/components/msme/BusinessHeader";
import { MsmeHub } from "@/components/msme/MsmeHub";

export function generateStaticParams() {
  return PORTFOLIO.map((r) => ({ id: r.msme.id }));
}

export default function MsmePage({ params }: { params: { id: string } }) {
  const record = getRecord(params.id);
  if (!record) notFound();

  const passport = computePassport(record);
  const twin = computeTwin(record);
  const wrapped = computeWrapped(record, passport);

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground-muted transition-colors hover:text-foreground no-print"
      >
        <ArrowLeft size={16} /> Back to portfolio
      </Link>
      <BusinessHeader msme={record.msme} band={passport.band} />
      <MsmeHub record={record} passport={passport} twin={twin} wrapped={wrapped} />
    </div>
  );
}
