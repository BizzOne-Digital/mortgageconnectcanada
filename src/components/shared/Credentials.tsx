import { Award, Landmark } from "lucide-react";
import type { SiteSettings } from "@/constants/site";

export function Credentials({ s, framed = false }: { s: SiteSettings; framed?: boolean }) {
  return (
    <dl className={`grid gap-6 text-sm text-white/80 ${framed ? "rounded border border-gold/50 p-6 sm:p-8" : ""}`}>
      <div className="flex gap-4">
        <Award className="h-10 w-10 shrink-0 text-gold" strokeWidth={1.2} aria-hidden="true" />
        <div>
          <dt className="sr-only">Mortgage agent</dt>
          <dd className="text-base font-semibold text-white">{s.mortgageAgent}</dd>
          <dd>{s.agentTitle}</dd>
          <dd>License # {s.agentLicense} <span className="text-white/60">(Ontario)</span></dd>
        </div>
      </div>
      <div className="flex gap-4">
        <Landmark className="h-10 w-10 shrink-0 text-gold" strokeWidth={1.2} aria-hidden="true" />
        <div>
          <dt className="text-white/60">Registered under</dt>
          <dd className="font-semibold uppercase tracking-wide text-white">{s.brokerageName}</dd>
          <dd className="mt-2 inline-block rounded-sm border border-gold/60 px-3 py-1 text-champagne">FSRA Lic # {s.brokerageLicense}</dd>
        </div>
      </div>
    </dl>
  );
}
