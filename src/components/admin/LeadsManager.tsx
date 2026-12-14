"use client";
import { useCallback, useEffect, useState } from "react";
import { Download, Loader2, Mail, Phone, RotateCw, Search, Trash2, X } from "lucide-react";
import { adminFetch, fmtDate } from "./client";
import { Badge, PageHead, Pager, STATUS_TONE, useAdminUi } from "./ui";
import { CONSULTATION_STATUSES, INQUIRY_STATUSES, SERVICE_OPTIONS } from "@/constants/site";

type Lead = Record<string, unknown> & { _id: string; fullName: string; email: string; phone: string; status: string; mortgageService: string; createdAt: string; internalNotes?: string; notificationStatus?: string };
type Mode = "quote" | "contact" | "consultations";

const money = (v: unknown) => (typeof v === "number" ? new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD", maximumFractionDigits: 0 }).format(v) : "—");

export function LeadsManager({ mode, title, desc }: { mode: Mode; title: string; desc: string }) {
  const { toast, confirm } = useAdminUi();
  const isCon = mode === "consultations";
  const resource = isCon ? "consultations" : "inquiries";
  const statuses = isCon ? CONSULTATION_STATUSES : INQUIRY_STATUSES;
  const [items, setItems] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [service, setService] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Lead | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page), limit: "20" });
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (service) sp.set("mortgageService", service);
    if (!isCon) sp.set("inquiryType", mode);
    const d = await adminFetch<{ items: Lead[]; pages: number; total: number }>(`/api/admin/${resource}?${sp}`);
    if (d.success) { setItems(d.items); setPages(d.pages); setTotal(d.total); } else toast("error", d.error || "Could not load records.");
    setLoading(false);
  }, [page, q, status, service, isCon, mode, resource, toast]);
  useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);

  const update = async (id: string, data: Record<string, unknown>, msg = "Saved.") => {
    const d = await adminFetch<{ item: Lead; emailStatus?: string }>(`/api/admin/${resource}/${id}`, { method: "PATCH", json: data });
    if (!d.success) { toast("error", d.error || "Update failed."); return null; }
    const extra = d.emailStatus === "sent" ? " Confirmation email sent." : d.emailStatus === "failed" ? " Confirmation email could NOT be sent." : d.emailStatus === "skipped" ? " (Email not sent — SMTP not configured.)" : "";
    toast(d.emailStatus === "failed" ? "error" : "success", msg + extra);
    setItems((xs) => xs.map((x) => (x._id === id ? { ...x, ...d.item } : x)));
    if (open?._id === id) setOpen({ ...open, ...d.item });
    return d.item;
  };
  const remove = async (id: string) => {
    if (!(await confirm("Permanently delete this record? Consider archiving instead."))) return;
    const d = await adminFetch(`/api/admin/${resource}/${id}`, { method: "DELETE" });
    if (!d.success) return toast("error", d.error || "Delete failed.");
    toast("success", "Deleted.");
    setOpen(null);
    load();
  };
  const retry = async (id: string) => {
    const d = await adminFetch<{ status: string }>(`/api/admin/retry-notification`, { method: "POST", json: { type: isCon ? "consultation" : "inquiry", id } });
    toast(d.success ? "success" : "error", d.success ? "Notification email sent." : d.error || "Email failed.");
    load();
  };
  const exportCsv = () => {
    const sp = new URLSearchParams({ type: resource });
    if (!isCon) sp.set("inquiryType", mode);
    if (selected.size) sp.set("ids", [...selected].join(","));
    window.location.href = `/api/admin/export?${sp}`;
  };
  const toggleSel = (id: string) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div>
      <PageHead title={title} desc={desc} actions={<button className="admin-btn" onClick={exportCsv}><Download className="h-4 w-4" /> Export {selected.size ? `${selected.size} selected` : "all"} (CSV)</button>} />
      <div className="admin-card">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center">
          <label className="relative flex-1"><span className="sr-only">Search</span><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input className="admin-input pl-9" placeholder="Search name, email, phone…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} /></label>
          <label className="lg:w-44"><span className="sr-only">Status</span><select className="admin-input" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{statuses.map((s) => <option key={s}>{s}</option>)}</select></label>
          <label className="lg:w-56"><span className="sr-only">Service</span><select className="admin-input" value={service} onChange={(e) => { setService(e.target.value); setPage(1); }}><option value="">All services</option>{SERVICE_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select></label>
          <span className="text-sm text-slate">{total} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead><tr>
              <th className="w-8"><span className="sr-only">Select</span><input type="checkbox" aria-label="Select all on page" checked={items.length > 0 && items.every((i) => selected.has(i._id))} onChange={(e) => setSelected(e.target.checked ? new Set(items.map((i) => i._id)) : new Set())} /></th>
              <th>Received</th><th>Name</th><th>Service</th>{isCon && <th>Requested slot</th>}<th>Status</th><th>Email alert</th><th></th>
            </tr></thead>
            <tbody>
              {loading ? <tr><td colSpan={8} className="py-10 text-center"><Loader2 className="mx-auto h-5 w-5 animate-spin text-slate" /></td></tr>
                : items.length === 0 ? <tr><td colSpan={8} className="py-10 text-center text-slate">No records found.</td></tr>
                : items.map((it) => (
                  <tr key={it._id} className="hover:bg-slate-50">
                    <td><input type="checkbox" aria-label={`Select ${it.fullName}`} checked={selected.has(it._id)} onChange={() => toggleSel(it._id)} /></td>
                    <td className="whitespace-nowrap text-slate">{fmtDate(it.createdAt)}</td>
                    <td><button className="text-left font-medium text-ink hover:underline" onClick={() => setOpen(it)}>{it.fullName}</button><div className="text-xs text-slate">{it.email}</div></td>
                    <td>{it.mortgageService}</td>
                    {isCon && <td className="whitespace-nowrap">{String(it.preferredDate)}<div className="text-xs text-slate">{String(it.preferredTime)}</div></td>}
                    <td>
                      <select aria-label="Status" className="admin-input min-h-8 w-36 py-1" value={it.status} onChange={(e) => update(it._id, { status: e.target.value }, "Status updated.")}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
                    </td>
                    <td><Badge tone={STATUS_TONE[it.notificationStatus ?? "pending"]}>{it.notificationStatus ?? "—"}</Badge></td>
                    <td className="text-right"><button className="admin-btn" onClick={() => setOpen(it)}>View</button></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="p-4"><Pager page={page} pages={pages} onPage={setPage} /></div>
      </div>
      {open && <Detail lead={open} isCon={isCon} statuses={statuses} onClose={() => setOpen(null)} onUpdate={update} onDelete={remove} onRetry={retry} />}
    </div>
  );
}

function Detail({ lead, isCon, statuses, onClose, onUpdate, onDelete, onRetry }: { lead: Lead; isCon: boolean; statuses: readonly string[]; onClose: () => void; onUpdate: (id: string, d: Record<string, unknown>, m?: string) => Promise<unknown>; onDelete: (id: string) => void; onRetry: (id: string) => void }) {
  const [notes, setNotes] = useState(lead.internalNotes ?? "");
  const [confirmAt, setConfirmAt] = useState(lead.confirmedDate ? toLocalInput(String(lead.confirmedDate)) : "");
  const [sendEmail, setSendEmail] = useState(true);
  const rows: [string, unknown][] = isCon
    ? [["Phone", lead.phone], ["Email", lead.email], ["Service", lead.mortgageService], ["Preferred date", lead.preferredDate], ["Preferred time", lead.preferredTime], ["Timezone", lead.timezone], ["Confirmed for", lead.confirmedDate ? fmtDate(String(lead.confirmedDate)) : "Not confirmed"], ["Message", lead.message]]
    : [["Phone", lead.phone], ["Email", lead.email], ["Service", lead.mortgageService], ["Preferred contact", lead.preferredContactMethod], ["Preferred time", lead.preferredContactTime], ["Property price", money(lead.estimatedPropertyPrice)], ["Down payment", money(lead.estimatedDownPayment)], ["Mortgage amount", money(lead.estimatedMortgageAmount)], ["Message", lead.message], ["Submitted from", lead.sourcePage]];

  const schedule = async (status: "Confirmed" | "Rescheduled") => {
    if (!confirmAt) return;
    await onUpdate(lead._id, { status, confirmedDate: torontoToIso(confirmAt), sendConfirmationEmail: status === "Confirmed" && sendEmail }, status === "Confirmed" ? "Consultation confirmed." : "Consultation rescheduled.");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-labelledby="lead-detail" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <div className="flex h-full w-full max-w-xl flex-col overflow-y-auto bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b px-6 py-4">
          <div><h2 id="lead-detail" className="font-serif text-2xl">{lead.fullName}</h2><p className="text-sm text-slate">Received {fmtDate(lead.createdAt)}</p></div>
          <button className="admin-btn" onClick={onClose} aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        <div className="space-y-6 px-6 py-6">
          <div className="flex flex-wrap gap-2">
            <a className="admin-btn" href={`tel:${lead.phone.replace(/[^\d+]/g, "")}`}><Phone className="h-4 w-4" /> Call</a>
            <a className="admin-btn" href={`mailto:${lead.email}`}><Mail className="h-4 w-4" /> Email</a>
            {lead.notificationStatus !== "sent" && <button className="admin-btn" onClick={() => onRetry(lead._id)}><RotateCw className="h-4 w-4" /> Retry email alert</button>}
          </div>
          <dl className="divide-y divide-slate-100 rounded border border-slate-200 text-sm">
            {rows.map(([k, v]) => <div key={k} className="grid grid-cols-[140px_1fr] gap-3 px-4 py-2.5"><dt className="text-slate">{k}</dt><dd className="whitespace-pre-wrap break-words">{v === undefined || v === "" || v === null ? "—" : String(v)}</dd></div>)}
          </dl>
          <label className="block"><span className="admin-label">Status</span>
            <select className="admin-input" value={lead.status} onChange={(e) => onUpdate(lead._id, { status: e.target.value }, "Status updated.")}>{statuses.map((s) => <option key={s}>{s}</option>)}</select>
          </label>
          {isCon && (
            <div className="rounded border border-[#e8d9b0] bg-[#fbf6e9] p-4">
              <p className="admin-label">Confirm or reschedule (Toronto time)</p>
              <input type="datetime-local" className="admin-input" value={confirmAt} onChange={(e) => setConfirmAt(e.target.value)} />
              <label className="mt-3 flex items-center gap-2 text-sm"><input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} /> Email the client a confirmation (requires SMTP)</label>
              <div className="mt-3 flex flex-wrap gap-2">
                <button className="admin-btn admin-btn-primary" disabled={!confirmAt} onClick={() => schedule("Confirmed")}>Confirm</button>
                <button className="admin-btn" disabled={!confirmAt} onClick={() => schedule("Rescheduled")}>Mark rescheduled</button>
                <button className="admin-btn" onClick={() => onUpdate(lead._id, { status: "Completed" }, "Marked completed.")}>Completed</button>
                <button className="admin-btn text-red-700" onClick={() => onUpdate(lead._id, { status: "Cancelled" }, "Cancelled.")}>Cancel</button>
              </div>
            </div>
          )}
          <label className="block"><span className="admin-label">Private notes (never shown publicly)</span>
            <textarea rows={5} className="admin-input" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={5000} />
          </label>
          <div className="flex flex-wrap justify-between gap-2">
            <button className="admin-btn admin-btn-primary" onClick={() => onUpdate(lead._id, { internalNotes: notes }, "Notes saved.")}>Save notes</button>
            <div className="flex gap-2">
              {!isCon && lead.status !== "Archived" && <button className="admin-btn" onClick={() => onUpdate(lead._id, { status: "Archived" }, "Archived.")}>Archive</button>}
              <button className="admin-btn text-red-700" onClick={() => onDelete(lead._id)}><Trash2 className="h-4 w-4" /> Delete</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// datetime-local values are wall-clock times; interpret them in America/Toronto regardless of the admin's own timezone.
function torontoToIso(local: string) {
  const asUtc = new Date(local + ":00Z");
  const tzName = new Intl.DateTimeFormat("en-US", { timeZone: "America/Toronto", timeZoneName: "longOffset" }).formatToParts(asUtc).find((p) => p.type === "timeZoneName")?.value ?? "GMT-05:00";
  const m = tzName.match(/GMT([+-]\d{2}):?(\d{2})?/);
  const offset = m ? `${m[1]}:${m[2] ?? "00"}` : "-05:00";
  return `${local}:00${offset}`;
}
function toLocalInput(iso: string) {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(iso));
  const g = (t: string) => parts.find((p) => p.type === t)?.value;
  return `${g("year")}-${g("month")}-${g("day")}T${g("hour")}:${g("minute")}`;
}
