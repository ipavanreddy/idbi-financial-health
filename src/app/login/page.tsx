"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookMarked, KeyRound, Loader2, Lock, LogIn, Mail } from "lucide-react";
import { DEMO_USER, setAuthCookie } from "@/lib/auth";
import { Button } from "@/components/ui/Button";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (email.trim().toLowerCase() !== DEMO_USER.email || password !== DEMO_USER.password) {
      setError("Invalid credentials. Use the demo login shown below.");
      return;
    }
    setBusy(true);
    setAuthCookie();
    router.push("/dashboard");
    router.refresh();
  }

  function fillDemo() {
    setEmail(DEMO_USER.email);
    setPassword(DEMO_USER.password);
    setError("");
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="passport-paper hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary-foreground/15">
            <BookMarked size={22} />
          </span>
          <span className="font-bold">MSME Business Passport</span>
        </div>
        <div>
          <h1 className="font-serif text-4xl font-bold leading-tight">
            A credit passport for the credit-invisible.
          </h1>
          <p className="mt-4 max-w-md text-primary-foreground/85">
            Sign in to assess MSMEs from alternate data — GST, UPI, Account Aggregator, EPFO and
            more — with a real-time trust graph, a digital twin, and full explainability.
          </p>
        </div>
        <p className="text-xs text-primary-foreground/70">
          IDBI Innovate 2026 · Track 3 · Synthetic data only · Deterministic & auditable
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <div className="mb-6 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary text-primary-foreground">
              <BookMarked size={22} />
            </span>
          </div>
          <h2 className="text-2xl font-bold text-foreground">Officer sign-in</h2>
          <p className="mt-1 text-sm text-foreground-muted">Access the MSME lending console.</p>

          <form onSubmit={submit} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Work email</label>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 focus-within:border-primary">
                <Mail size={16} className="text-foreground-faint" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="officer@idbi.in"
                  className="h-11 flex-1 bg-transparent text-sm text-foreground outline-none"
                  autoComplete="username"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-foreground">Password</label>
              <div className="flex items-center gap-2 rounded-lg border border-border bg-surface px-3 focus-within:border-primary">
                <Lock size={16} className="text-foreground-faint" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-11 flex-1 bg-transparent text-sm text-foreground outline-none"
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error ? <p className="text-sm font-medium text-error">{error}</p> : null}

            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? <Loader2 size={18} className="animate-spin" /> : <LogIn size={18} />}
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          {/* Demo credentials */}
          <button
            onClick={fillDemo}
            className="mt-5 flex w-full items-start gap-2.5 rounded-lg border border-dashed border-primary/40 bg-primary/5 p-3 text-left transition-colors hover:bg-primary/10"
          >
            <KeyRound size={16} className="mt-0.5 text-primary" />
            <span className="text-sm">
              <span className="font-semibold text-foreground">Demo credentials</span> — tap to autofill
              <br />
              <span className="font-mono text-xs text-foreground-muted">{DEMO_USER.email} · {DEMO_USER.password}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
