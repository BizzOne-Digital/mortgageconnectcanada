"use client";
import { useRef, useState } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { csrfToken } from "./client";

const ALLOWED = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const MAX_ORIGINAL_MB = Number(process.env.NEXT_PUBLIC_MAX_IMAGE_SIZE_MB || 8);
const TRANSPORT_LIMIT = 4 * 1024 * 1024; // matches server (Vercel body limit safe)
const MAX_DIM = 2400;

/** Resize + re-encode in the browser so uploads stay under the serverless request limit. */
async function compress(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, MAX_DIM / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * scale);
  const h = Math.round(bmp.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  for (const q of [0.86, 0.78, 0.68, 0.55]) {
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", q));
    if (blob && blob.type === "image/webp" && blob.size <= TRANSPORT_LIMIT) return { blob, width: w, height: h };
    if (blob && blob.type !== "image/webp") {
      // Browser without WebP encoding: fall back to JPEG.
      const jpg = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", q));
      if (jpg && jpg.size <= TRANSPORT_LIMIT) return { blob: jpg, width: w, height: h };
    }
  }
  throw new Error("Image is still too large after compression. Please use a smaller image.");
}

function upload(blob: Blob, name: string, folder: string, dims: { width: number; height: number }, onProgress: (p: number) => void) {
  return new Promise<{ url: string }>((resolve, reject) => {
    const fd = new FormData();
    fd.append("file", new File([blob], name, { type: blob.type }));
    fd.append("folder", folder);
    fd.append("width", String(dims.width));
    fd.append("height", String(dims.height));
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.setRequestHeader("x-csrf-token", csrfToken());
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100));
    xhr.onload = () => {
      let data: { success?: boolean; url?: string; error?: string } = {};
      try { data = JSON.parse(xhr.responseText); } catch {}
      if (xhr.status < 300 && data.success && data.url) resolve({ url: data.url });
      else reject(new Error(data.error || `Upload failed (${xhr.status})`));
    };
    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.send(fd);
  });
}

export function ImageUpload({ value, onChange, folder = "pages", label = "Image", alt, onAltChange, aspect = "aspect-[16/10]" }: { value: string; onChange: (url: string) => void; folder?: "gallery" | "pages" | "misc" | "products"; label?: string; alt?: string; onAltChange?: (v: string) => void; aspect?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);

  async function handle(file?: File) {
    if (!file) return;
    setError("");
    if (!ALLOWED.includes(file.type)) return setError("Please choose a JPEG, PNG, WebP or AVIF image.");
    if (file.size > MAX_ORIGINAL_MB * 1024 * 1024) return setError(`Image must be ${MAX_ORIGINAL_MB} MB or smaller.`);
    setBusy(true);
    setProgress(0);
    try {
      const c = await compress(file);
      const { url } = await upload(c.blob, file.name, folder, c, setProgress);
      onChange(url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div>
      <p className="admin-label">{label}</p>
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files?.[0]); }}
        className={`relative ${aspect} w-full overflow-hidden rounded border-2 border-dashed ${drag ? "border-[#8a6420] bg-[#f6ecd2]" : "border-slate-300 bg-slate-50"}`}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt={alt || "Preview"} className="h-full w-full object-cover" />
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm text-slate">
            <ImagePlus className="h-8 w-8" /> Drag an image here or click to choose
            <span className="text-xs">JPEG, PNG, WebP or AVIF · up to {MAX_ORIGINAL_MB} MB (compressed automatically)</span>
          </button>
        )}
        {busy && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-white/85 text-sm" role="status">
            <Loader2 className="h-6 w-6 animate-spin text-[#8a6420]" /> Uploading… {progress}%
            <div className="h-1.5 w-2/3 overflow-hidden rounded bg-slate-200"><div className="h-full bg-[#8a6420] transition-all" style={{ width: `${progress}%` }} /></div>
          </div>
        )}
      </div>
      <input ref={input} type="file" accept={ALLOWED.join(",")} className="sr-only" onChange={(e) => handle(e.target.files?.[0])} aria-label={`Choose ${label}`} />
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="admin-btn" onClick={() => input.current?.click()} disabled={busy}>{value ? <><RefreshCw className="h-4 w-4" /> Replace</> : <><ImagePlus className="h-4 w-4" /> Upload</>}</button>
        {value && <button type="button" className="admin-btn" onClick={() => onChange("")} disabled={busy}><Trash2 className="h-4 w-4" /> Remove</button>}
      </div>
      {error && <p className="mt-1 text-sm text-red-700" role="alert">{error}</p>}
      {onAltChange && (
        <label className="mt-3 block">
          <span className="admin-label">Alt text (describes the image for screen readers and SEO)</span>
          <input className="admin-input" value={alt ?? ""} onChange={(e) => onAltChange(e.target.value)} maxLength={200} />
        </label>
      )}
      <p className="mt-1 text-xs text-slate">Changes apply when you save. The previous image is deleted only if nothing else uses it.</p>
    </div>
  );
}
