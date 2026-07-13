"use client";

import { useRef, useState } from "react";
import {
  CheckCircle2,
  FileText,
  IdCard,
  Landmark,
  Loader2,
  ScrollText,
  Upload,
  Users,
  Zap,
} from "lucide-react";
import { Card, CardBody, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

type UpStatus = "idle" | "uploading" | "done";

interface DocDef {
  key: string;
  label: string;
  hint: string;
  accept: string;
  records: number;
  icon: typeof FileText;
}

const DOCS: DocDef[] = [
  { key: "pan", label: "PAN Card", hint: "PDF / JPG / PNG", accept: ".pdf,.jpg,.jpeg,.png", records: 1, icon: IdCard },
  { key: "gst", label: "GST Returns (GSTR-3B, 12 mo)", hint: "PDF / JSON / ZIP", accept: ".pdf,.json,.zip", records: 12, icon: FileText },
  { key: "bank", label: "Bank Statement", hint: "PDF / CSV (or connect via AA)", accept: ".pdf,.csv,.xls,.xlsx", records: 486, icon: Landmark },
  { key: "epfo", label: "EPFO / ECR", hint: "PDF / TXT", accept: ".pdf,.txt", records: 12, icon: Users },
  { key: "elec", label: "Electricity Bills", hint: "PDF / JPG", accept: ".pdf,.jpg,.jpeg,.png", records: 12, icon: Zap },
  { key: "wo", label: "Work Orders / Invoices", hint: "PDF / ZIP", accept: ".pdf,.zip", records: 31, icon: ScrollText },
];

interface UploadState {
  name: string;
  status: UpStatus;
  records: number;
}

function DocRow({ doc, state, onPick }: { doc: DocDef; state?: UploadState; onPick: (file: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const Icon = doc.icon;
  const done = state?.status === "done";
  const uploading = state?.status === "uploading";

  return (
    <div className={cn("flex items-center gap-3 rounded-lg border p-3 transition-colors", done ? "border-success/40 bg-success-bg" : "border-border")}>
      <Icon size={18} className={done ? "text-success" : "text-primary"} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-foreground">{doc.label}</p>
        {done ? (
          <p className="truncate text-xs text-success">
            {state?.name} · {state?.records.toLocaleString("en-IN")} records parsed
          </p>
        ) : uploading ? (
          <p className="text-xs text-foreground-muted">Uploading &amp; parsing…</p>
        ) : (
          <p className="text-xs text-foreground-faint">{doc.hint}</p>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={doc.accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onPick(f);
        }}
      />
      {done ? (
        <CheckCircle2 size={20} className="text-success" />
      ) : uploading ? (
        <Loader2 size={18} className="animate-spin text-primary" />
      ) : (
        <Button size="sm" variant="outline" onClick={() => inputRef.current?.click()}>
          <Upload size={14} /> Upload
        </Button>
      )}
    </div>
  );
}

export function UploadStep({ businessName, onBack, onContinue }: { businessName: string; onBack: () => void; onContinue: () => void }) {
  const [uploads, setUploads] = useState<Record<string, UploadState>>({});

  function pick(doc: DocDef, file: File) {
    setUploads((u) => ({ ...u, [doc.key]: { name: file.name, status: "uploading", records: doc.records } }));
    // Simulate an upload + parse pipeline succeeding (no real storage — synthetic stage).
    window.setTimeout(() => {
      setUploads((u) => ({ ...u, [doc.key]: { name: file.name, status: "done", records: doc.records } }));
    }, 850);
  }

  const doneCount = Object.values(uploads).filter((u) => u.status === "done").length;

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <CardTitle>Upload documents — {businessName}</CardTitle>
        <span className="text-xs font-semibold text-foreground-muted">{doneCount}/{DOCS.length} uploaded</span>
      </CardHeader>
      <CardBody className="space-y-3">
        <p className="text-sm text-foreground-muted">
          Upload whatever the enterprise has on hand. Each file is parsed on upload. Anything you
          don&apos;t upload is pulled securely via the connected data rails in the next step — so you
          can proceed either way.
        </p>
        {DOCS.map((d) => (
          <DocRow key={d.key} doc={d} state={uploads[d.key]} onPick={(f) => pick(d, f)} />
        ))}
        <div className="flex items-center justify-between pt-1">
          <Button variant="ghost" onClick={onBack}>Back</Button>
          <Button onClick={onContinue}>
            {doneCount > 0 ? `Continue with ${doneCount} document${doneCount > 1 ? "s" : ""} →` : "Skip — use connected data →"}
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
