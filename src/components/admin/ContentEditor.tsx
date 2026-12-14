"use client";
import { useEffect, useState } from "react";
import { ExternalLink, Loader2 } from "lucide-react";
import { adminFetch } from "./client";
import { PageHead, useAdminUi } from "./ui";
import { ImageUpload } from "./ImageUpload";
import { PAGE_DEFS } from "@/constants/site";

type PageDoc = { pageKey: string; sections: Record<string, string | boolean>; seoTitle: string; seoDescription: string };
const PATHS: Record<string, string> = { home: "/", about: "/about", services: "/services", testimonials: "/testimonials", contact: "/contact" };

export function ContentEditor() {
  const { toast } = useAdminUi();
  const [key, setKey] = useState("home");
  const [docs, setDocs] = useState<Record<string, PageDoc>>({});
  const [form, setForm] = useState<PageDoc | null>(null);
  const [saving, setSaving] = useState(false);
  const def = PAGE_DEFS.find((p) => p.pageKey === key)!;

  useEffect(() => {
    adminFetch<{ pages: PageDoc[] }>("/api/admin/content").then((d) => {
      if (d.success) setDocs(Object.fromEntries(d.pages.map((p) => [p.pageKey, p])));
      else toast("error", d.error || "Could not load content.");
    });
  }, [toast]);
  useEffect(() => {
    const doc = docs[key];
    const sections = Object.fromEntries(def.fields.map((f) => [f.key, doc?.sections?.[f.key] ?? f.default]));
    setForm({ pageKey: key, sections, seoTitle: doc?.seoTitle || def.seoTitle, seoDescription: doc?.seoDescription || def.seoDescription });
  }, [key, docs, def]);

  const set = (k: string, v: string | boolean) => form && setForm({ ...form, sections: { ...form.sections, [k]: v } });
  const save = async () => {
    if (!form) return;
    setSaving(true);
    const d = await adminFetch("/api/admin/content", { method: "PUT", json: form });
    setSaving(false);
    if (!d.success) return toast("error", d.error || "Save failed.");
    setDocs({ ...docs, [key]: form });
    toast("success", `${def.label} page updated. Changes are live.`);
  };

  return (
    <div>
      <PageHead title="Page Content" desc="Edit headings, text, images, section visibility and SEO for each public page." actions={<a className="admin-btn" href={PATHS[key]} target="_blank" rel="noreferrer"><ExternalLink className="h-4 w-4" /> View page</a>} />
      <div className="mb-5 flex flex-wrap gap-2" role="tablist">
        {PAGE_DEFS.map((p) => <button key={p.pageKey} role="tab" aria-selected={p.pageKey === key} className={`admin-btn ${p.pageKey === key ? "admin-btn-primary" : ""}`} onClick={() => setKey(p.pageKey)}>{p.label}</button>)}
      </div>
      {!form ? <Loader2 className="h-5 w-5 animate-spin" /> : (
        <form className="grid gap-6 lg:grid-cols-[1.5fr_1fr]" onSubmit={(e) => { e.preventDefault(); save(); }}>
          <div className="admin-card grid gap-5 p-6">
            {def.fields.filter((f) => f.type !== "toggle").map((f) => f.type === "image" ? (
              <ImageUpload key={f.key} label={f.label} folder="pages" value={String(form.sections[f.key] ?? "")} onChange={(v) => set(f.key, v || String(f.default))} />
            ) : (
              <label key={f.key} className="block">
                <span className="admin-label">{f.label}</span>
                {f.type === "textarea" ? <textarea rows={4} className="admin-input" value={String(form.sections[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value)} /> : <input className="admin-input" value={String(form.sections[f.key] ?? "")} onChange={(e) => set(f.key, e.target.value)} />}
              </label>
            ))}
          </div>
          <div className="space-y-6">
            {def.fields.some((f) => f.type === "toggle") && (
              <div className="admin-card space-y-3 p-6">
                <h2 className="font-semibold">Section visibility</h2>
                {def.fields.filter((f) => f.type === "toggle").map((f) => (
                  <label key={f.key} className="flex items-center gap-3 text-sm"><input type="checkbox" className="h-4 w-4 accent-[#8a6420]" checked={Boolean(form.sections[f.key])} onChange={(e) => set(f.key, e.target.checked)} />{f.label}</label>
                ))}
              </div>
            )}
            <div className="admin-card space-y-4 p-6">
              <h2 className="font-semibold">SEO</h2>
              <label className="block"><span className="admin-label">SEO title ({form.seoTitle.length}/60 recommended)</span><input className="admin-input" maxLength={120} value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} /></label>
              <label className="block"><span className="admin-label">Meta description ({form.seoDescription.length}/160 recommended)</span><textarea rows={4} className="admin-input" maxLength={300} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} /></label>
            </div>
            <p className="text-xs text-slate">Contact details, licensing and footer text are edited in Website Settings. Images removed here revert to the default photo.</p>
            <button className="admin-btn admin-btn-primary w-full justify-center" disabled={saving}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Save {def.label} page</button>
          </div>
        </form>
      )}
    </div>
  );
}
