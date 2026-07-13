"use client";

import { useState } from "react";
import { BookMarked, Bot, Gavel, Sparkles } from "lucide-react";
import type { MsmeRecord, Passport } from "@/lib/types";
import type { TwinVitals } from "@/lib/twin";
import type { WrappedStory } from "@/lib/wrapped";
import { Tabs, type TabDef } from "@/components/ui/Tabs";
import { PassportOverview } from "@/components/passport/PassportOverview";
import { WrappedView } from "@/components/wrapped/WrappedView";
import { TwinView } from "@/components/twin/TwinView";
import { DecisionView } from "@/components/decision/DecisionView";

const TABS: TabDef[] = [
  { key: "passport", label: "Passport", icon: <BookMarked size={16} /> },
  { key: "wrapped", label: "Year Wrapped", icon: <Sparkles size={16} /> },
  { key: "twin", label: "Digital Twin", icon: <Bot size={16} /> },
  { key: "decision", label: "Credit Decision", icon: <Gavel size={16} /> },
];

interface MsmeHubProps {
  record: MsmeRecord;
  passport: Passport;
  twin: TwinVitals;
  wrapped: WrappedStory;
}

export function MsmeHub({ record, passport, twin, wrapped }: MsmeHubProps) {
  const [active, setActive] = useState("passport");

  return (
    <div className="space-y-6">
      <Tabs tabs={TABS} active={active} onChange={setActive} />
      <div key={active} className="animate-fade-up">
        {active === "passport" && <PassportOverview passport={passport} />}
        {active === "wrapped" && <WrappedView story={wrapped} />}
        {active === "twin" && <TwinView record={record} twin={twin} passport={passport} />}
        {active === "decision" && <DecisionView passport={passport} msme={record.msme} />}
      </div>
    </div>
  );
}
