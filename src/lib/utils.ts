export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}
export function escapeRegex(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
export function escapeHtml(s: unknown) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
export function telHref(phone: string) {
  return "tel:" + phone.replace(/[^\d+]/g, "");
}
export function formatCurrency(n: number, digits = 0) {
  return new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: digits, minimumFractionDigits: digits }).format(Number.isFinite(n) ? n : 0);
}
/** Renders "*gold words*" markup into segments. */
export function goldSegments(text: string) {
  return text.split(/(\*[^*]+\*)/g).filter(Boolean).map((p) => (p.startsWith("*") && p.endsWith("*") ? { gold: true, text: p.slice(1, -1) } : { gold: false, text: p }));
}
export function clientIp(headers: Headers) {
  return (headers.get("x-forwarded-for")?.split(",")[0] || headers.get("x-real-ip") || "unknown").trim();
}
