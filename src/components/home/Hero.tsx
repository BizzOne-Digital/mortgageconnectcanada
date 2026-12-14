import { getImageProps } from "next/image";
import { ArrowRight, BadgeCheck, CalendarDays, ChartNoAxesColumnIncreasing, FileCheck2, House, Users } from "lucide-react";
import { LeadButton } from "@/components/forms/LeadProvider";
import { CornerAccent } from "@/components/shared/PageBanner";
import { goldSegments } from "@/lib/utils";

const BENEFITS = [
  { icon: BadgeCheck, text: "Compare Multiple Lenders" },
  { icon: FileCheck2, text: "Mortgage Pre-Approvals" },
  { icon: Users, text: "Self-Employed Solutions" },
  { icon: ChartNoAxesColumnIncreasing, text: "Renew, Refinance or Switch" },
  { icon: House, text: "Investment & Rental Properties" },
];

export function Hero({ eyebrow, headline, sub, image, imageMobile }: { eyebrow: string; headline: string; sub: string; image: string; imageMobile: string }) {
  const alt = "Contemporary two-storey Canadian home with warmly lit windows at dusk";
  const common = { alt, fill: true, sizes: "100vw", priority: true, quality: 90 } as const;
  // Desktop hero is served as the original file (no re-encoding) so it stays as sharp as the source.
  const desktop = getImageProps({ ...common, src: image, unoptimized: true }).props.src;
  const { props: { srcSet: mobile, ...rest } } = getImageProps({ ...common, src: imageMobile });

  return (
    <section aria-labelledby="hero-title" className="relative isolate overflow-hidden bg-navy">
      {/* Desktop: the photo sits BELOW the header at its exact 2:1 ratio, so the full image shows with no zoom or crop */}
      <div className="relative isolate md:h-[max(640px,calc(var(--header-h)+50vw))]">
      <div className="absolute inset-x-0 bottom-0 top-0 -z-10 md:top-[var(--header-h)]">
      <picture>
        <source media="(min-width: 768px)" srcSet={desktop} />
        <source media="(max-width: 767px)" srcSet={mobile} />
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img {...rest} className="-z-10 object-cover object-[right_center] max-md:object-center" fetchPriority="high" />
      </picture>
      </div>
      <div className="absolute inset-0 -z-10 hidden bg-[linear-gradient(90deg,rgba(11,21,31,.82)_0%,rgba(11,21,31,.6)_32%,rgba(11,21,31,.15)_58%,transparent_75%)] md:block" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/85 to-navy/40 md:hidden" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-12 bg-gradient-to-t from-navy/70 to-transparent" />
      <CornerAccent />

      <div className="container-x flex min-h-[min(760px,100svh)] flex-col justify-end pb-10 pt-[calc(var(--header-h)+56px)] md:h-full md:min-h-0 md:justify-center md:pb-8">
        <div className="max-w-[640px]">
          <p className="eyebrow rise text-champagne">{eyebrow}</p>
          <h1 id="hero-title" className="h-display rise mt-4 text-white" style={{ animationDelay: "90ms" }}>
            {goldSegments(headline).map((s, i) => (s.gold ? <span key={i} className="text-gold-grad">{s.text}</span> : <span key={i}>{s.text}</span>))}
          </h1>
          <p className="rise mt-6 max-w-lg text-lg leading-relaxed text-white/85 sm:text-xl" style={{ animationDelay: "200ms" }}>{sub}</p>
          <div className="rise mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4" style={{ animationDelay: "300ms" }}>
            <LeadButton kind="quote" className="btn btn-gold">Get a Free Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></LeadButton>
            <LeadButton kind="consultation" className="btn btn-outline"><CalendarDays className="h-4 w-4 text-champagne" aria-hidden="true" /> Book a Consultation</LeadButton>
          </div>
        </div>
      </div>

      </div>

      {/* Benefits strip */}
      <div className="relative border-t border-gold/20 bg-navy">
        <ul className="container-x grid grid-cols-2 gap-y-6 py-7 sm:grid-cols-3 lg:grid-cols-5 lg:py-8">
          {BENEFITS.map(({ icon: I, text }, i) => (
            <li key={text} className={`rise flex items-center gap-3 px-2 lg:justify-center lg:px-4 ${i > 0 ? "lg:border-l lg:border-gold/25" : ""} ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`} style={{ animationDelay: `${380 + i * 70}ms` }}>
              <I className="h-8 w-8 shrink-0 text-gold" strokeWidth={1.3} aria-hidden="true" />
              <span className="text-[0.92rem] leading-snug text-white/90">{text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
