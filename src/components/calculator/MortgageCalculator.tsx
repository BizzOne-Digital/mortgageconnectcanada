"use client";
import { useId, useMemo, useState } from "react";
import { Info } from "lucide-react";
import { calcMortgage, minimumDownPayment, type Frequency } from "@/lib/mortgage";
import { formatCurrency } from "@/lib/utils";
import { LeadButton } from "@/components/forms/LeadProvider";

const FREQ: { v: Frequency; l: string }[] = [
  { v: "monthly", l: "Monthly" },
  { v: "semi-monthly", l: "Semi-monthly" },
  { v: "biweekly", l: "Biweekly" },
  { v: "weekly", l: "Weekly" },
];

function NumberInput({ label, value, onChange, prefix, suffix, decimals = 0, max }: { label: string; value: number; onChange: (n: number) => void; prefix?: string; suffix?: string; decimals?: number; max?: number }) {
  const id = useId();
  // Text input (not type="number"): no leading "0", no browser step/range warning outline.
  const fmt = (n: number) => (decimals ? String(n) : n.toLocaleString("en-CA"));
  const [text, setText] = useState(fmt(value));
  const [focused, setFocused] = useState(false);
  const shown = focused ? text : value ? fmt(value) : "";
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-white/85">{label}</label>
      <div className="flex items-center rounded-[4px] border border-white/15 bg-white/5 focus-within:border-gold focus-within:ring-2 focus-within:ring-gold/30">
        {prefix && <span className="pl-3.5 text-white/60" aria-hidden="true">{prefix}</span>}
        <input
          id={id}
          type="text"
          inputMode={decimals ? "decimal" : "numeric"}
          autoComplete="off"
          value={shown}
          placeholder="0"
          onFocus={(e) => { setFocused(true); setText(value ? String(value) : ""); requestAnimationFrame(() => e.target.select()); }}
          onBlur={() => setFocused(false)}
          onChange={(e) => {
            let raw = e.target.value.replace(decimals ? /[^\d.]/g : /\D/g, "");
            if (decimals) { const [a, ...b] = raw.split("."); raw = b.length ? `${a}.${b.join("").slice(0, decimals)}` : a; }
            raw = raw.replace(/^0+(?=\d)/, "");
            setText(raw);
            let n = Number(raw) || 0;
            if (max !== undefined && n > max) n = max;
            onChange(n);
          }}
          className="min-h-12 w-full bg-transparent px-3 text-white outline-none placeholder:text-white/30"
        />
        {suffix && <span className="pr-3.5 text-white/60" aria-hidden="true">{suffix}</span>}
      </div>
    </div>
  );
}

export default function MortgageCalculator() {
  const [price, setPrice] = useState(750000);
  const [down, setDown] = useState(150000);
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(25);
  const [frequency, setFrequency] = useState<Frequency>("monthly");
  const fid = useId();
  const r = useMemo(() => calcMortgage({ price, down, ratePct: rate, years, frequency }), [price, down, rate, years, frequency]);
  const minDown = minimumDownPayment(price);
  const freqLabel = FREQ.find((f) => f.v === frequency)!.l.toLowerCase();

  return (
    <div className="grid overflow-hidden rounded-md border border-gold/30 bg-charcoal lg:grid-cols-[1.1fr_1fr]">
      <form className="grid gap-5 p-6 sm:grid-cols-2 sm:p-8" onSubmit={(e) => e.preventDefault()} aria-label="Mortgage payment calculator">
        <NumberInput label="Property purchase price" prefix="$" value={price} onChange={setPrice} />
        <NumberInput label="Down payment" prefix="$" value={down} onChange={setDown} />
        <NumberInput label="Interest rate (example)" suffix="%" value={rate} onChange={setRate} decimals={2} max={25} />
        <div>
          <label htmlFor={`${fid}-am`} className="mb-1.5 block text-sm font-medium text-white/85">Amortization period</label>
          <select id={`${fid}-am`} value={years} onChange={(e) => setYears(Number(e.target.value))} className="min-h-12 w-full rounded-[4px] border border-white/15 bg-white/5 px-3 text-white focus:border-gold focus:outline-none [&>option]:text-ink">
            {[10, 15, 20, 25, 30].map((y) => <option key={y} value={y}>{y} years</option>)}
          </select>
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="mb-2 text-sm font-medium text-white/85">Payment frequency</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {FREQ.map((f) => (
              <label key={f.v} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-[4px] border px-2 text-sm transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-gold ${frequency === f.v ? "border-gold bg-gold/15 text-champagne" : "border-white/15 text-white/75 hover:border-white/35"}`}>
                <input type="radio" name="freq" value={f.v} checked={frequency === f.v} onChange={() => setFrequency(f.v)} className="sr-only" />
                {f.l}
              </label>
            ))}
          </div>
        </fieldset>
        {down < minDown && price > 0 && (
          <p className="flex gap-2 text-sm text-champagne sm:col-span-2" role="status">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Down payment is below the typical federal minimum for this price ({formatCurrency(minDown)}). Speak with us about your options.
          </p>
        )}
      </form>

      <div className="flex flex-col justify-between border-t border-gold/25 bg-navy p-6 sm:p-8 lg:border-l lg:border-t-0" aria-live="polite">
        <div>
          <p className="eyebrow text-champagne">Estimated {freqLabel} payment</p>
          <p className="mt-2 font-serif text-5xl text-white">{formatCurrency(r.payment, 2)}</p>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/10 pt-6 text-sm">
            <div><dt className="text-white/60">Mortgage principal</dt><dd className="mt-1 text-lg text-white">{formatCurrency(r.principal)}</dd></div>
            <div><dt className="text-white/60">Down payment</dt><dd className="mt-1 text-lg text-white">{r.downPct.toFixed(1)}%</dd></div>
            <div><dt className="text-white/60">Total interest ({years} yrs)</dt><dd className="mt-1 text-lg text-white">{formatCurrency(r.totalInterest)}</dd></div>
            <div><dt className="text-white/60">Number of payments</dt><dd className="mt-1 text-lg text-white">{r.payments}</dd></div>
          </dl>
        </div>
        <LeadButton kind="consultation" className="btn btn-gold mt-8 w-full">Discuss My Mortgage Options</LeadButton>
      </div>
    </div>
  );
}
