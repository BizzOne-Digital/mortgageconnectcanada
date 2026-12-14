"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Loader2, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import { adminFetch } from "./client";
import { Badge, PageHead, Pager, useAdminUi } from "./ui";
import { ImageUpload } from "./ImageUpload";

export type FieldDef =
  | { key: string; label: string; type: "text" | "textarea" | "number"; required?: boolean; help?: string; span?: 2 }
  | { key: string; label: string; type: "toggle"; help?: string }
  | { key: string; label: string; type: "select"; options: readonly string[]; help?: string }
  | { key: string; label: string; type: "rating" }
  | { key: string; label: string; type: "list"; help?: string }
  | { key: string; label: string; type: "image"; altKey?: string; folder: "gallery" | "pages" | "misc" };

export type ColumnDef = { key: string; label: string; type?: "text" | "image" | "bool" | "rating" | "clip" };
export type FilterDef = { key: string; label: string; options: { value: string; label: string }[] };

type Item = Record<string, unknown> & { _id: string };

export function ResourceManager({ resource, title, desc, singular, fields, columns, filters = [], defaults, toggles = [], reorderable = true }: {
  resource: string; title: string; desc?: string; singular: string; fields: FieldDef[]; columns: ColumnDef[]; filters?: FilterDef[];
  defaults: Record<string, unknown>; toggles?: { key: string; on: string; off: string }[]; reorderable?: boolean;
}) {
  const { toast, confirm } = useAdminUi();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [origImages, setOrigImages] = useState<Record<string, string>>({});

  const canReorder = reorderable && !q && !Object.values(f).some(Boolean);
  const load = useCallback(async () => {
    setLoading(true);
    const sp = new URLSearchParams({ page: String(page), limit: canReorder ? "100" : "20", ...(q ? { q } : {}), ...Object.fromEntries(Object.entries(f).filter(([, v]) => v)) });
    const d = await adminFetch<{ items: Item[]; pages: number; total: number }>(`/api/admin/${resource}?${sp}`);
    if (d.success) { setItems(d.items); setPages(d.pages); setTotal(d.total); } else toast("error", d.error || "Could not load records.");
    setLoading(false);
  }, [resource, page, q, f, canReorder, toast]);

  useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);

  const imageKeys = fields.filter((x) => x.type === "image").map((x) => x.key);
  const openEdit = (it: Record<string, unknown> | null) => {
    const base = it ? { ...it } : { ...defaults };
    setOrigImages(Object.fromEntries(imageKeys.map((k) => [k, String(base[k] ?? "")])));
    setErrors({});
    setEditing(base);
  };
  // If the editor is closed without saving, remove images that were uploaded but never saved.
  const discardNewUploads = async (current: Record<string, unknown> | null) => {
    if (!current) return;
    for (const k of imageKeys) {
      const v = String(current[k] ?? "");
      if (v && v !== origImages[k] && v.startsWith("/api/uploads/")) await adminFetch(`/api/upload?url=${encodeURIComponent(v)}`, { method: "DELETE" }).catch(() => {});
    }
  };
  const closeEditor = async () => { await discardNewUploads(editing); setEditing(null); };

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setErrors({});
    const payload: Record<string, unknown> = {};
    for (const fd of fields) payload[fd.key] = editing[fd.key];
    for (const fd of fields) if (fd.type === "image" && fd.altKey) payload[fd.altKey] = editing[fd.altKey];
    const id = editing._id as string | undefined;
    const d = await adminFetch(id ? `/api/admin/${resource}/${id}` : `/api/admin/${resource}`, { method: id ? "PATCH" : "POST", json: payload });
    setSaving(false);
    if (!d.success) { setErrors(d.fields ?? {}); toast("error", d.error || "Save failed."); return; }
    toast("success", `${singular} saved. The website has been updated.`);
    setEditing(null);
    load();
  };

  const patch = async (it: Item, data: Record<string, unknown>) => {
    const d = await adminFetch(`/api/admin/${resource}/${it._id}`, { method: "PATCH", json: data });
    if (!d.success) return toast("error", d.error || "Update failed.");
    toast("success", "Updated.");
    load();
  };
  const remove = async (it: Item) => {
    if (!(await confirm(`Delete this ${singular.toLowerCase()}? This cannot be undone.`))) return;
    const d = await adminFetch(`/api/admin/${resource}/${it._id}`, { method: "DELETE" });
    if (!d.success) return toast("error", d.error || "Delete failed.");
    toast("success", `${singular} deleted.`);
    load();
  };
  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    setItems(next);
    const d = await adminFetch(`/api/admin/${resource}/reorder`, { method: "POST", json: { ids: next.map((x) => x._id) } });
    if (!d.success) { toast("error", d.error || "Reorder failed."); load(); }
  };

  return (
    <div>
      <PageHead title={title} desc={desc} actions={<button className="admin-btn admin-btn-primary" onClick={() => openEdit(null)}><Plus className="h-4 w-4" /> Add {singular}</button>} />
      <div className="admin-card">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 md:flex-row md:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="admin-input pl-9" placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </label>
          {filters.map((fl) => (
            <label key={fl.key} className="md:w-48">
              <span className="sr-only">{fl.label}</span>
              <select className="admin-input" value={f[fl.key] ?? ""} onChange={(e) => { setF({ ...f, [fl.key]: e.target.value }); setPage(1); }}>
                <option value="">{fl.label}: All</option>
                {fl.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          ))}
          <span className="text-sm text-slate">{total} total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="admin-table">
            <thead>
              <tr>
                {canReorder && <th className="w-20">Order</th>}
                {columns.map((c) => <th key={c.key}>{c.label}</th>)}
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={columns.length + 2} className="py-10 text-center text-slate"><Loader2 className="mx-auto h-5 w-5 animate-spin" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={columns.length + 2} className="py-10 text-center text-slate">No records yet.</td></tr>
              ) : (
                items.map((it, i) => (
                  <tr key={it._id}>
                    {canReorder && (
                      <td>
                        <div className="flex gap-1">
                          <button className="admin-btn px-1.5" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                          <button className="admin-btn px-1.5" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                        </div>
                      </td>
                    )}
                    {columns.map((c) => <td key={c.key}><Cell v={it[c.key]} type={c.type} /></td>)}
                    <td>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {toggles.map((t) => (
                          <button key={t.key} className="admin-btn" onClick={() => patch(it, { [t.key]: !it[t.key] })} title={it[t.key] ? t.off : t.on}>
                            {t.key === "isFeatured" ? <Star className={`h-4 w-4 ${it[t.key] ? "fill-[#d4af37] text-[#d4af37]" : ""}`} /> : it[t.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            <span className="hidden xl:inline">{it[t.key] ? t.off : t.on}</span>
                          </button>
                        ))}
                        <button className="admin-btn" onClick={() => openEdit(it)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                        <button className="admin-btn text-red-700" onClick={() => remove(it)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {!canReorder && <div className="p-4"><Pager page={page} pages={pages} onPage={setPage} /></div>}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true" aria-labelledby="editor-title" onKeyDown={(e) => e.key === "Escape" && closeEditor()}>
          <div className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 id="editor-title" className="font-serif text-2xl">{editing._id ? `Edit ${singular}` : `Add ${singular}`}</h2>
              <button className="admin-btn" onClick={closeEditor} aria-label="Close"><X className="h-4 w-4" /></button>
            </div>
            <form className="flex-1 overflow-y-auto px-6 py-6" onSubmit={(e) => { e.preventDefault(); save(); }}>
              <div className="grid gap-5 sm:grid-cols-2">
                {fields.map((fd) => (
                  <div key={fd.key} className={fd.type === "textarea" || fd.type === "image" || fd.type === "list" || ("span" in fd && fd.span === 2) ? "sm:col-span-2" : ""}>
                    <FieldInput fd={fd} value={editing[fd.key]} alt={fd.type === "image" && fd.altKey ? String(editing[fd.altKey] ?? "") : undefined}
                      onAlt={fd.type === "image" && fd.altKey ? (v) => setEditing({ ...editing, [fd.altKey!]: v }) : undefined}
                      onChange={(v) => {
                        // Replacing an unsaved upload within the same edit: drop the intermediate file.
                        const prev = String(editing[fd.key] ?? "");
                        if (fd.type === "image" && prev && prev !== origImages[fd.key] && prev !== v && prev.startsWith("/api/uploads/"))
                          adminFetch(`/api/upload?url=${encodeURIComponent(prev)}`, { method: "DELETE" }).catch(() => {});
                        setEditing({ ...editing, [fd.key]: v });
                      }} />
                    {errors[fd.key] && <p className="mt-1 text-sm text-red-700" role="alert">{errors[fd.key]}</p>}
                  </div>
                ))}
              </div>
              <div className="sticky bottom-0 -mx-6 mt-8 flex justify-end gap-3 border-t bg-white px-6 py-4">
                <button type="button" className="admin-btn" onClick={closeEditor}>Cancel</button>
                <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save {singular}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Cell({ v, type }: { v: unknown; type?: ColumnDef["type"] }) {
  // eslint-disable-next-line @next/next/no-img-element
  if (type === "image") return v ? <img src={String(v)} alt="" className="h-12 w-16 rounded object-cover" /> : <span className="text-slate">—</span>;
  if (type === "bool") return v ? <Badge tone="green">Yes</Badge> : <Badge>No</Badge>;
  if (type === "rating") return v ? <span>{"★".repeat(Number(v))}</span> : <span className="text-slate">—</span>;
  if (type === "clip") return <span className="line-clamp-2 max-w-md">{String(v ?? "")}</span>;
  return <span>{String(v ?? "")}</span>;
}

function FieldInput({ fd, value, onChange, alt, onAlt }: { fd: FieldDef; value: unknown; onChange: (v: unknown) => void; alt?: string; onAlt?: (v: string) => void }) {
  const id = `f-${fd.key}`;
  switch (fd.type) {
    case "image":
      return <ImageUpload label={fd.label} value={String(value ?? "")} onChange={onChange} folder={fd.folder} alt={alt} onAltChange={onAlt} />;
    case "toggle":
      return (
        <label className="flex items-center gap-3 rounded border border-slate-200 p-3 text-sm">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#8a6420]" /> {fd.label}
        </label>
      );
    case "select":
      return (<label htmlFor={id}><span className="admin-label">{fd.label}</span><select id={id} className="admin-input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)}>{fd.options.map((o) => <option key={o}>{o}</option>)}</select></label>);
    case "rating":
      return (<label htmlFor={id}><span className="admin-label">{fd.label}</span><select id={id} className="admin-input" value={value ? String(value) : ""} onChange={(e) => onChange(e.target.value === "" ? "" : Number(e.target.value))}><option value="">No rating</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} stars</option>)}</select></label>);
    case "list":
      return (
        <label htmlFor={id}>
          <span className="admin-label">{fd.label}</span>
          <textarea id={id} rows={5} className="admin-input" value={Array.isArray(value) ? value.join("\n") : ""} onChange={(e) => onChange(e.target.value.split("\n").map((x) => x.trim()).filter(Boolean))} />
          <span className="mt-1 block text-xs text-slate">{fd.help ?? "One item per line."}</span>
        </label>
      );
    case "textarea":
      return (<label htmlFor={id}><span className="admin-label">{fd.label}</span><textarea id={id} rows={5} className="admin-input" value={String(value ?? "")} onChange={(e) => onChange(e.target.value)} />{fd.help && <span className="mt-1 block text-xs text-slate">{fd.help}</span>}</label>);
    case "number":
      return (<label htmlFor={id}><span className="admin-label">{fd.label}</span><input id={id} type="number" className="admin-input" value={value === undefined || value === null ? "" : String(value)} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} /></label>);
    default:
      return (<label htmlFor={id}><span className="admin-label">{fd.label}</span><input id={id} className="admin-input" value={String(value ?? "")} required={"required" in fd && fd.required} onChange={(e) => onChange(e.target.value)} />{"help" in fd && fd.help && <span className="mt-1 block text-xs text-slate">{fd.help}</span>}</label>);
  }
}
