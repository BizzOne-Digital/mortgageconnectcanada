"use client";
/** fetch wrapper for admin APIs: adds the CSRF header and normalizes errors. */
export function csrfToken() {
  const m = document.cookie.match(/(?:^|; )mcc_csrf=([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "";
}

export async function adminFetch<T = Record<string, unknown>>(url: string, init: RequestInit & { json?: unknown } = {}): Promise<T & { success: boolean; error?: string; fields?: Record<string, string> }> {
  const headers = new Headers(init.headers);
  headers.set("x-csrf-token", csrfToken());
  let body = init.body;
  if (init.json !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(init.json);
  }
  const res = await fetch(url, { ...init, headers, body, cache: "no-store" });
  if (res.status === 401) {
    window.location.href = "/admin/login";
    throw new Error("Session expired");
  }
  const data = await res.json().catch(() => ({ success: false, error: `Request failed (${res.status})` }));
  if (!res.ok && data.success === undefined) data.success = false;
  return data;
}

export function fmtDate(v?: string | Date | null, withTime = true) {
  if (!v) return "—";
  return new Date(v).toLocaleString("en-CA", { timeZone: "America/Toronto", dateStyle: "medium", ...(withTime ? { timeStyle: "short" } : {}) });
}
