"use client";
import dynamic from "next/dynamic";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";

const QuoteForm = dynamic(() => import("./QuoteForm").then((m) => m.QuoteForm), { ssr: false, loading: () => <FormSkeleton /> });
const ConsultationForm = dynamic(() => import("./ConsultationForm").then((m) => m.ConsultationForm), { ssr: false, loading: () => <FormSkeleton /> });

type Kind = "quote" | "consultation";
const Ctx = createContext<{ open: (k: Kind, service?: string) => void }>({ open: () => {} });
export const useLead = () => useContext(Ctx);

function FormSkeleton() {
  return <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded bg-ivory" />)}</div>;
}

export function LeadProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<{ kind: Kind; service: string; key: number } | null>(null);

  const open = useCallback((kind: Kind, service = "") => {
    setState({ kind, service, key: Date.now() });
    requestAnimationFrame(() => ref.current?.showModal());
  }, []);
  const close = useCallback(() => ref.current?.close(), []);

  // Deep links: /#quote or ?quote=Refinancing open the modal.
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    if (sp.has("quote")) open("quote", sp.get("quote") || "");
    else if (sp.has("consultation")) open("consultation", sp.get("consultation") || "");
  }, [open]);

  const title = state?.kind === "consultation" ? "Request a Consultation" : "Get a Free Mortgage Quote";
  return (
    <Ctx.Provider value={{ open }}>
      {children}
      <dialog
        ref={ref}
        aria-labelledby="lead-title"
        className="lux-dialog m-auto max-h-[92dvh] w-[min(680px,94vw)] overflow-y-auto rounded-md border border-gold/40 bg-white p-0 text-ink shadow-2xl"
        onClick={(e) => { if (e.target === ref.current) close(); }}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#eee6d3] bg-white px-6 py-5">
          <div>
            <p className="eyebrow text-gold-deep">Mortgage Connect Canada</p>
            <h2 id="lead-title" className="mt-1 font-serif text-2xl">{title}</h2>
            <p className="mt-1 text-sm text-slate">{state?.kind === "consultation" ? "Tell us when suits you. We'll contact you to confirm." : "Tell us a bit about your needs and we'll get back to you with options."}</p>
          </div>
          <button onClick={close} className="rounded p-2 text-slate hover:bg-ivory hover:text-ink" aria-label="Close dialog"><X className="h-5 w-5" /></button>
        </div>
        <div className="px-6 py-6">
          {state?.kind === "quote" && <QuoteForm key={state.key} service={state.service} onDone={close} />}
          {state?.kind === "consultation" && <ConsultationForm key={state.key} service={state.service} onDone={close} />}
        </div>
      </dialog>
    </Ctx.Provider>
  );
}

export function LeadButton({ kind, service, className, children, ...rest }: { kind: Kind; service?: string; className?: string; children: ReactNode } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick">) {
  const { open } = useLead();
  return (
    <button type="button" className={className} onClick={() => open(kind, service)} aria-haspopup="dialog" {...rest}>
      {children}
    </button>
  );
}
