import dynamic from "next/dynamic";
import { SectionHeading } from "@/components/shared/SectionHeading";

const MortgageCalculator = dynamic(() => import("./MortgageCalculator"), { loading: () => <div className="h-[520px] animate-pulse rounded-md bg-charcoal" aria-hidden="true" /> });

export function CalculatorSection() {
  return (
    <section id="calculator" aria-labelledby="calc-title" className="bg-navy py-20 text-white sm:py-24">
      <div className="container-x">
        <SectionHeading id="calc-title" dark eyebrow="Mortgage Calculator" title="Estimate Your Mortgage Payment" intro="Adjust the numbers to see an illustrative payment. The default rate is an example only, not a current advertised rate." />
        <div className="mt-12"><MortgageCalculator /></div>
        <div className="mx-auto mt-8 max-w-4xl space-y-3 text-xs leading-relaxed text-white/60">
          <p><strong className="text-white/80">How it works:</strong> Payments use the standard Canadian method for fixed-rate mortgages, where interest is compounded semi-annually and converted to an equivalent rate for your payment frequency. Biweekly and weekly figures are calculated as true 26 or 52 payments per year (not &quot;accelerated&quot; payments). The rate is assumed to stay the same for the full amortization.</p>
          <p><strong className="text-white/80">Not included:</strong> mortgage default insurance premiums (generally required when the down payment is under 20%), property taxes, condo fees, home insurance, legal fees, land transfer tax and other closing costs.</p>
          <p className="text-white/75">This calculator provides illustrative estimates only and does not constitute a mortgage offer, approval, or guaranteed rate. Actual payments and eligibility may vary.</p>
        </div>
      </div>
    </section>
  );
}
