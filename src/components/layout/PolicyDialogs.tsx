"use client";
import { useRef, useState } from "react";
import { X } from "lucide-react";

export function PolicyDialogs({ privacy, disclaimer }: { privacy: string; disclaimer: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [which, setWhich] = useState<"privacy" | "disclaimer">("privacy");
  const open = (w: "privacy" | "disclaimer") => { setWhich(w); ref.current?.showModal(); };
  const body = which === "privacy" ? privacy : disclaimer;
  return (
    <>
      <div className="flex gap-5">
        <button className="underline-offset-4 hover:text-champagne hover:underline" onClick={() => open("privacy")} aria-haspopup="dialog">Privacy Policy</button>
        <button className="underline-offset-4 hover:text-champagne hover:underline" onClick={() => open("disclaimer")} aria-haspopup="dialog">Website Disclaimer</button>
      </div>
      <dialog ref={ref} aria-labelledby="policy-title" className="lux-dialog m-auto max-h-[88dvh] w-[min(720px,94vw)] overflow-y-auto rounded-md bg-white p-0 text-ink" onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}>
        <div className="sticky top-0 flex items-center justify-between border-b bg-white px-6 py-4">
          <h2 id="policy-title" className="font-serif text-2xl">{which === "privacy" ? "Privacy Policy" : "Website Disclaimer"}</h2>
          <button onClick={() => ref.current?.close()} className="rounded p-2 hover:bg-ivory" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4 px-6 py-6 text-[0.95rem] leading-relaxed text-slate">
          {body.split(/\n{2,}/).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
        </div>
      </dialog>
    </>
  );
}
