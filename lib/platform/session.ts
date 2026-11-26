const TOKEN_KEY = "knk_access";
const LAST_ACTIVE_KEY = "knk_last_active";
/** ponytail: client-side sliding window; server JWT still caps at 12h access lifetime */
export const CUSTOMER_INACTIVITY_MS = 7 * 24 * 60 * 60 * 1000;

export function touchCustomerSession() {
  if (typeof window === "undefined") return;
  if (!localStorage.getItem(TOKEN_KEY)) return;
  localStorage.setItem(LAST_ACTIVE_KEY, String(Date.now()));
}

export function isCustomerSessionExpired(): boolean {
  if (typeof window === "undefined") return false;
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return false;
  const last = Number(localStorage.getItem(LAST_ACTIVE_KEY) || 0);
  if (!last) return true;
  return Date.now() - last > CUSTOMER_INACTIVITY_MS;
}

export function clearCustomerSession() {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(LAST_ACTIVE_KEY);
}

export function getCustomerToken(): string | null {
  if (typeof window === "undefined") return null;
  if (isCustomerSessionExpired()) {
    clearCustomerSession();
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

export function setCustomerToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
  touchCustomerSession();
}

if (typeof process !== "undefined" && process.env.NODE_ENV !== "production") {
  const week = 7 * 24 * 60 * 60 * 1000;
  console.assert(CUSTOMER_INACTIVITY_MS === week, "customer inactivity window is 1 week");
}
