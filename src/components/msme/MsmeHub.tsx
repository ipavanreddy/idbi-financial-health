"use client";

import { useEffect, useState } from "react";
import { Activity, BookMarked, Bot, Gavel, Scale, Shuffle, Sparkles } from "lucide-react";
import type { MsmeRecord, Passport } from "@/lib/types";
import type { TwinVitals } from "@/lib/twin";
import type { WrappedStory } from "@/lib/wrapped";
import type { TrustProfile } from "@/lib/trust";
import type { BusinessRemix } from "@/lib/remix";
import type { ComplianceFile } from "@/lib/compliance";
import { Tabs, type TabDef } from "@/components/ui/Tabs";
import { PassportOverview } from "@/components/passport/PassportOverview";
import { WrappedView } from "@/components/wrapped/WrappedView";
import { TwinView } from "@/components/twin/TwinView";
import { DecisionView } from "@/components/decision/DecisionView";
import { TrustView } from "@/components/trust/TrustView";
import { RemixView } from "@/components/remix/RemixView";
import { ComplianceView } from "@/components/compliance/ComplianceView";

const TABS: TabDef[] = [
  { key: "passport", label: "Passport", icon: <BookMarked size={16} /> },
  { key: "trust", label: "Trust Graph", icon: <Activity size={16} /> },
  { key: "wrapped", label: "Year Wrapped", icon: <Sparkles size={16} /> },
  { key: "remix", label: "Remix", icon: <Shuffle size={16} /> },
  { key: "twin", label: "Digital Twin", icon: <Bot size={16} /> },
  { key: "decision", label: "Credit Decision", icon: <Gavel size={16} /> },
  { key: "compliance", label: "Compliance", icon: <Scale size={16} /> },
];

interface MsmeHubProps {
  record: MsmeRecord;
  passport: Passport;
  twin: TwinVitals;
  wrapped: WrappedStory;
  trust: TrustProfile;
  remix: BusinessRemix;
  compliance: ComplianceFile;
}

export function MsmeHub({ record, passport, twin, wrapped, trust, remix, compliance }: MsmeHubProps) {
  const [active, setActive] = useState("passport");

  // Allow deep-linking a tab via ?tab=trust|twin|remix|compliance|wrapped|decision.
  // Read client-side only (window) so the SSG page isn't deopted by useSearchParams.
  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get("tab");
    if (tab && TABS.some((t) => t.key === tab)) setActive(tab);
  }, []);

  return (
    <div className="space-y-6">
      <Tabs tabs={TABS} active={active} onChange={setActive} />
      <div key={active} className="animate-fade-up">
        {active === "passport" && <PassportOverview passport={passport} />}
        {active === "trust" && <TrustView trust={trust} />}
        {active === "wrapped" && <WrappedView story={wrapped} />}
        {active === "remix" && <RemixView remix={remix} />}
        {active === "twin" && <TwinView record={record} twin={twin} passport={passport} />}
        {active === "decision" && <DecisionView passport={passport} msme={record.msme} />}
        {active === "compliance" && <ComplianceView file={compliance} />}
      </div>
    </div>
  );
}
