import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ServiceIcon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";
import type { ServiceData } from "@/constants/site";

export function ServiceCards({ services, heading, intro }: { services: ServiceData[]; heading: string; intro: string }) {
  return (
    <section aria-labelledby="services-title" className="relative bg-ivory py-20 sm:py-24">
      <div className="container-x">
        <SectionHeading id="services-title" eyebrow="Our Services" title={heading} intro={intro} />
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          {services.map((s, i) => (
            <li key={s.slug} className="flex">
              <Reveal delay={i * 0.06} className="flex w-full">
                <article className="card-lux group flex w-full flex-col items-center px-6 pb-7 pt-9 text-center hover:-translate-y-1.5 hover:border-gold/70 hover:shadow-[0_22px_40px_-22px_rgba(11,21,31,0.45)]">
                  <span className="grid h-16 w-16 place-items-center rounded-full border border-gold/30 bg-ivory transition group-hover:border-gold">
                    <ServiceIcon name={s.icon} className="h-8 w-8 text-gold-deep" />
                  </span>
                  <h3 className="mt-5 text-[1.08rem] font-semibold leading-snug text-ink">{s.title}</h3>
                  <p className="mt-3 flex-1 text-[0.92rem] leading-relaxed text-slate">{s.shortDescription}</p>
                  <Link href={`/services#${s.slug}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-gold-deep hover:gap-2.5" aria-label={`Learn more about ${s.title}`}>
                    Learn More <ArrowRight className="h-4 w-4 transition-all" aria-hidden="true" />
                  </Link>
                </article>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
