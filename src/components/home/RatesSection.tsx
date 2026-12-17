import { LeadButton } from "@/components/forms/LeadProvider";

/** Current rates, entered by the agent in Admin → Website Settings. Hidden when no rates are set. */
export function RatesSection({ rates, note, updated }: { rates: { label: string; rate: string }[]; note: string; updated: string }) {
  return (
    <section aria-labelledby="rates-title" className="border-b border-gold/20 bg-navy py-14">
      <div className="container-x">
        <div className="flex flex-col gap-2 text-center sm:flex-row sm:items-end sm:justify-between sm:text-left">
          <div>
            <p className="eyebrow text-champagne">Today&apos;s Rates</p>
            <h2 id="rates-title" className="mt-2 font-serif text-3xl text-white">Current Mortgage Rates</h2>
          </div>
          {updated && <p className="text-sm text-white/60">Updated {updated}</p>}
        </div>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {rates.map((r, i) => (
            <li key={i} className="rounded-md border border-gold/30 bg-charcoal p-5 text-center">
              <p className="text-sm uppercase tracking-wide text-white/70">{r.label}</p>
              <p className="mt-2 font-serif text-4xl text-gold-grad">{r.rate}</p>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          {note && <p className="max-w-3xl text-xs leading-relaxed text-white/55">{note}</p>}
          <LeadButton kind="quote" className="btn btn-gold shrink-0">Get My Personalized Rate</LeadButton>
        </div>
      </div>
    </section>
  );
}
