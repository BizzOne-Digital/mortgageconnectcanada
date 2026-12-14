"use client";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { PublicImage } from "@/lib/data";

export default function Gallery({ images }: { images: PublicImage[] }) {
  const cats = useMemo(() => [...new Set(images.map((i) => i.category).filter(Boolean))], [images]);
  // Only offer filters when there are enough images for them to be useful.
  const showFilters = cats.length > 1 && images.length >= 8;
  const [cat, setCat] = useState("");
  const list = cat ? images.filter((i) => i.category === cat) : images;
  const [idx, setIdx] = useState<number | null>(null);
  const ref = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLButtonElement | null>(null);

  const open = (i: number, el: HTMLButtonElement) => { lastTrigger.current = el; setIdx(i); ref.current?.showModal(); };
  const close = useCallback(() => ref.current?.close(), []);
  const go = useCallback((d: number) => setIdx((i) => (i === null ? i : (i + d + list.length) % list.length)), [list.length]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onClose = () => { setIdx(null); lastTrigger.current?.focus(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
    d.addEventListener("close", onClose);
    d.addEventListener("keydown", onKey);
    return () => { d.removeEventListener("close", onClose); d.removeEventListener("keydown", onKey); };
  }, [go]);

  const cur = idx !== null ? list[idx] : null;
  return (
    <div>
      {showFilters && (
        <div className="mb-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Filter gallery">
          {["", ...cats].map((c) => (
            <button key={c || "all"} onClick={() => setCat(c)} aria-pressed={cat === c} className={`rounded-full border px-4 py-1.5 text-sm transition ${cat === c ? "border-gold-deep bg-gold-deep text-white" : "border-[#d9d3c4] text-ink hover:border-gold-deep"}`}>
              {c || "All"}
            </button>
          ))}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {list.map((img, i) => (
          <li key={img._id}>
            <button onClick={(e) => open(i, e.currentTarget)} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-[3px] bg-ivory" aria-label={`View image: ${img.caption || img.altText}`}>
              <Image src={img.imageUrl} alt={img.altText} fill sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw" className="object-cover transition duration-700 group-hover:scale-105" />
              {img.caption && <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy/85 to-transparent p-3 text-left text-xs text-white opacity-0 transition group-hover:opacity-100 group-focus-visible:opacity-100">{img.caption}</span>}
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={ref} aria-label="Image viewer" className="lux-dialog m-auto h-[100dvh] max-h-none w-screen max-w-none bg-transparent p-0" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
        {cur && (
          <div className="flex h-full flex-col items-center justify-center p-4 sm:p-10" onClick={(e) => { if (e.target === e.currentTarget) close(); }}>
            <figure className="relative h-[75vh] w-full max-w-6xl">
              <Image key={cur._id} src={cur.imageUrl} alt={cur.altText} fill sizes="100vw" className="object-contain" />
            </figure>
            <p className="mt-4 text-center text-sm text-white/85">{cur.caption} <span className="ml-2 text-white/50">{idx! + 1} / {list.length}</span></p>
            <button onClick={close} className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Close viewer"><X className="h-6 w-6" /></button>
            {list.length > 1 && (
              <>
                <button onClick={() => go(-1)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Previous image"><ChevronLeft className="h-6 w-6" /></button>
                <button onClick={() => go(1)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="Next image"><ChevronRight className="h-6 w-6" /></button>
              </>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
