import Link from "next/link";
import { BookMarked, LayoutGrid, Plus } from "lucide-react";

/**
 * Top app bar. Logo is an emoji placeholder — swap for the IDBI / product mark
 * when brand assets are supplied (tracked in README "Placeholders").
 */
export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/90 backdrop-blur no-print">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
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
            href="/"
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
            New Assessment
          </Link>
        </nav>
      </div>
    </header>
  );
}
