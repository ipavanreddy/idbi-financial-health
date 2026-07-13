"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookMarked, LayoutGrid, LogOut, Plus } from "lucide-react";
import { DEMO_USER, clearAuthCookie } from "@/lib/auth";

/**
 * Top app bar. Client component so it can hide itself on /login and drive logout.
 * Logo is an emoji/icon placeholder — swap for the IDBI / product mark when brand
 * assets are supplied (tracked in README "Placeholders").
 */
export function Header() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/login") return null;

  function logout() {
    clearAuthCookie();
    router.push("/");
    router.refresh();
  }

  const initials = DEMO_USER.name
    .split(" ")
    .map((p) => p[0])
    .join("");

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <BookMarked size={20} />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-sm font-bold text-foreground">MSME Business Passport</span>
            <span className="text-[11px] font-medium text-foreground-muted">
              IDBI Innovate 2026 · Track 3 · Financial Health Score
            </span>
          </span>
        </Link>
        <nav className="flex items-center gap-1">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-foreground-muted transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <LayoutGrid size={16} />
            <span className="hidden sm:inline">Portfolio</span>
          </Link>
          <Link
            href="/apply"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New Assessment</span>
          </Link>
          <div className="ml-1 flex items-center gap-2 border-l border-border pl-2">
            <span className="hidden text-right sm:block">
              <span className="block text-xs font-semibold leading-tight text-foreground">{DEMO_USER.name}</span>
              <span className="block text-[10px] leading-tight text-foreground-faint">Credit Officer</span>
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
              {initials}
            </span>
            <button
              onClick={logout}
              title="Sign out"
              className="grid h-8 w-8 place-items-center rounded-full text-foreground-muted transition-colors hover:bg-surface-hover hover:text-error"
            >
              <LogOut size={16} />
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
