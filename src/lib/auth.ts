/** Demo authentication — client-side cookie, no backend. Not for production. */

export const DEMO_USER = {
  email: "officer@idbi.in",
  password: "idbi@2026",
  name: "Ravi Menon",
  role: "Credit Officer · MSME Lending",
};

export function setAuthCookie(): void {
  document.cookie = "hs_auth=1; path=/; max-age=86400; samesite=lax";
}

export function clearAuthCookie(): void {
  document.cookie = "hs_auth=; path=/; max-age=0; samesite=lax";
}
