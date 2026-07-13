/** Indian-currency + number formatting helpers used across the UI. */

export function inr(n: number): string {
  if (n >= 1e7) return `₹${(n / 1e7).toFixed(2)} Cr`;
  if (n >= 1e5) return `₹${(n / 1e5).toFixed(1)} L`;
  if (n >= 1e3) return `₹${(n / 1e3).toFixed(0)}k`;
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function inrFull(n: number): string {
  return `₹${Math.round(n).toLocaleString("en-IN")}`;
}

export function pct(n: number, digits = 0): string {
  return `${(n * 100).toFixed(digits)}%`;
}

/** Short month label like "Jul" from a "2025-07" style key. */
export function monthLabel(key: string): string {
  const [, m] = key.split("-");
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return names[(Number(m) || 1) - 1] ?? key;
}
