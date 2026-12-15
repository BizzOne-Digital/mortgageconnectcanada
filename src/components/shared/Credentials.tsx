import Image from "next/image";
import { Award, Landmark } from "lucide-react";
import { telHref } from "@/lib/utils";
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
        {s.brokerageLogoUrl ? (
          <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded bg-white p-1"><Image src={s.brokerageLogoUrl} alt={`${s.brokerageName} logo`} fill sizes="56px" className="object-contain p-1" /></span>
        ) : (
          <Landmark className="h-10 w-10 shrink-0 text-gold" strokeWidth={1.2} aria-hidden="true" />
        )}
        <div>
          <dt className="text-white/60">Registered under</dt>
          <dd className="font-semibold uppercase tracking-wide text-white">{s.brokerageName}</dd>
          {s.brokerageAddress && <dd className="mt-1">{s.brokerageAddress}</dd>}
          {s.brokeragePhone && <dd>Office: <a href={telHref(s.brokeragePhone)} className="hover:text-champagne">{s.brokeragePhone}</a></dd>}
          <dd className="mt-2 inline-block rounded-sm border border-gold/60 px-3 py-1 text-champagne">FSRA Lic # {s.brokerageLicense}</dd>
        </div>
      </div>
    </dl>
  );
}
