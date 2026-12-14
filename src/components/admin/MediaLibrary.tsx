"use client";
import { useCallback, useEffect, useState } from "react";
import { Copy, Loader2, Trash2 } from "lucide-react";
import { adminFetch, fmtDate } from "./client";
import { Badge, PageHead, Pager, useAdminUi } from "./ui";
import { ImageUpload } from "./ImageUpload";

type M = { _id: string; url: string; folder: string; filename: string; size: number; createdAt: string; inUse: boolean };

export function MediaLibrary() {
  const { toast, confirm } = useAdminUi();
  const [items, setItems] = useState<M[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [fresh, setFresh] = useState("");
  const load = useCallback(async () => {
    setLoading(true);
    const d = await adminFetch<{ items: M[]; pages: number }>(`/api/admin/media?page=${page}`);
    if (d.success) { setItems(d.items); setPages(d.pages); } else toast("error", d.error || "Could not load media.");
    setLoading(false);
  }, [page, toast]);
  useEffect(() => { load(); }, [load]);

  const del = async (m: M) => {
    if (!(await confirm("Delete this image permanently?"))) return;
    const d = await adminFetch(`/api/upload?url=${encodeURIComponent(m.url)}`, { method: "DELETE" });
    if (!d.success) return toast("error", d.error || "Delete failed.");
    toast("success", "Image deleted.");
    load();
  };
  return (
    <div>
      <PageHead title="Media Library" desc="All uploaded images, stored securely in the database. Images in use cannot be deleted." />
      <div className="admin-card mb-6 max-w-md p-5">
        <ImageUpload label="Upload to library (misc)" folder="misc" value={fresh} onChange={(v) => { setFresh(v); if (v) { toast("success", "Uploaded. Copy its URL to use it."); load(); } }} />
      </div>
      {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : items.length === 0 ? <p className="text-slate">No uploads yet.</p> : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {items.map((m) => (
            <li key={m._id} className="admin-card overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="space-y-2 p-3 text-xs">
                <div className="flex items-center justify-between"><Badge tone={m.inUse ? "green" : "slate"}>{m.inUse ? "In use" : "Unused"}</Badge><span className="text-slate">{(m.size / 1024).toFixed(0)} KB · {m.folder}</span></div>
                <p className="text-slate">{fmtDate(m.createdAt)}</p>
                <div className="flex gap-2">
                  <button className="admin-btn" onClick={() => { navigator.clipboard.writeText(m.url); toast("success", "URL copied."); }}><Copy className="h-3.5 w-3.5" /> URL</button>
                  <button className="admin-btn text-red-700" disabled={m.inUse} onClick={() => del(m)} title={m.inUse ? "Used on the website" : "Delete"}><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} pages={pages} onPage={setPage} />
    </div>
  );
}
