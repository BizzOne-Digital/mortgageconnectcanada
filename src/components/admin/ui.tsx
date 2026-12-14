"use client";
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, CheckCircle2, X } from "lucide-react";

type Toast = { id: number; kind: "success" | "error"; text: string };
const ToastCtx = createContext<{ toast: (kind: Toast["kind"], text: string) => void; confirm: (text: string, danger?: boolean) => Promise<boolean> }>({ toast: () => {}, confirm: async () => false });
export const useAdminUi = () => useContext(ToastCtx);

export function AdminUiProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ask, setAsk] = useState<{ text: string; danger: boolean } | null>(null);
  const resolver = useRef<(v: boolean) => void>(() => {});
  const dlg = useRef<HTMLDialogElement>(null);

  const toast = useCallback((kind: Toast["kind"], text: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, text }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 5000);
  }, []);
  const confirm = useCallback((text: string, danger = true) => {
    setAsk({ text, danger });
    requestAnimationFrame(() => dlg.current?.showModal());
    return new Promise<boolean>((res) => (resolver.current = res));
  }, []);
  const answer = (v: boolean) => { dlg.current?.close(); resolver.current(v); };

  return (
    <ToastCtx.Provider value={{ toast, confirm }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[60] flex w-[min(380px,92vw)] flex-col gap-2" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} role={t.kind === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded border p-4 text-sm shadow-lg ${t.kind === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-900" : "border-red-200 bg-red-50 text-red-900"}`}>
            {t.kind === "success" ? <CheckCircle2 className="h-5 w-5 shrink-0" /> : <AlertTriangle className="h-5 w-5 shrink-0" />}
            <span className="flex-1">{t.text}</span>
            <button onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))} aria-label="Dismiss"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
      <dialog ref={dlg} className="lux-dialog m-auto w-[min(440px,92vw)] rounded-md bg-white p-6 text-ink" aria-labelledby="confirm-title" onCancel={() => resolver.current(false)}>
        <h2 id="confirm-title" className="font-serif text-xl">Please confirm</h2>
        <p className="mt-3 text-sm text-slate">{ask?.text}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button className="admin-btn" onClick={() => answer(false)} autoFocus>Cancel</button>
          <button className={ask?.danger ? "admin-btn admin-btn-danger" : "admin-btn admin-btn-primary"} onClick={() => answer(true)}>Confirm</button>
        </div>
      </dialog>
    </ToastCtx.Provider>
  );
}

export function Pager({ page, pages, onPage }: { page: number; pages: number; onPage: (p: number) => void }) {
  if (pages <= 1) return null;
  return (
    <nav className="mt-4 flex items-center justify-end gap-2 text-sm" aria-label="Pagination">
      <button className="admin-btn" disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="text-slate">Page {page} of {pages}</span>
      <button className="admin-btn" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  );
}

export function Badge({ children, tone = "slate" }: { children: ReactNode; tone?: "slate" | "green" | "amber" | "red" | "blue" | "gold" }) {
  const map = { slate: "bg-slate-100 text-slate-700", green: "bg-emerald-100 text-emerald-800", amber: "bg-amber-100 text-amber-800", red: "bg-red-100 text-red-800", blue: "bg-sky-100 text-sky-800", gold: "bg-[#f6ecd2] text-[#7a5717]" };
  return <span className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${map[tone]}`}>{children}</span>;
}

export const STATUS_TONE: Record<string, "slate" | "green" | "amber" | "red" | "blue" | "gold"> = {
  New: "gold", Contacted: "blue", "In Progress": "amber", Resolved: "green", Archived: "slate",
  Pending: "gold", Confirmed: "green", Rescheduled: "amber", Completed: "blue", Cancelled: "red",
  sent: "green", failed: "red", skipped: "slate", pending: "amber",
};

export function PageHead({ title, desc, actions }: { title: string; desc?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-serif text-3xl text-ink">{title}</h1>
        {desc && <p className="mt-1 text-sm text-slate">{desc}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
