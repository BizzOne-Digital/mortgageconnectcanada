import Image from "next/image";
import { BadgeCheck, Handshake, Layers, MessagesSquare, Scale, UserRoundCheck } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";
import { SectionHeading } from "@/components/shared/SectionHeading";

const ITEMS = [
  { icon: UserRoundCheck, title: "Personalized Mortgage Guidance", text: "Advice shaped around your income, goals and comfort level — not a one-size-fits-all script." },
  { icon: Scale, title: "Access to Multiple Lender Options", text: "We compare options across suitable lenders so you can see the trade-offs side by side." },
  { icon: MessagesSquare, title: "Clear and Transparent Communication", text: "Plain-language explanations of rates, terms, penalties and costs at every step." },
  { icon: Handshake, title: "First-Time Homebuyer Support", text: "Patient guidance through pre-approvals, documents and closing for first-time buyers." },
  { icon: Layers, title: "Flexible Mortgage Solutions", text: "Options for self-employed borrowers, renewals, refinances and investment properties." },
  { icon: BadgeCheck, title: "Licensed Ontario Mortgage Agent", text: "Licensed by FSRA and registered under Pegasus Mortgage Lending Center Inc." },
];

export function WhyChoose() {
  return (
    <section aria-labelledby="why-title" className="bg-white py-20 sm:py-24">
      <div className="container-x grid items-center gap-14 lg:grid-cols-[1fr_1.15fr]">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative aspect-[14/11] overflow-hidden rounded-[3px]">
            <Image src="/images/sections/why-choose-us.webp" alt="Mortgage Connect Canada meeting with a client, mortgage approved" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
          <span className="absolute -left-3 -top-3 h-24 w-24 border-l border-t border-gold/70" aria-hidden="true" />
        </Reveal>
        <div className="order-1 lg:order-2">
          <SectionHeading id="why-title" align="left" eyebrow="Why Choose Us" title="Why Choose Mortgage Connect Canada" intro="A thoughtful, transparent approach to one of the biggest financial decisions you will make." />
          <ul className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2">
            {ITEMS.map(({ icon: I, title, text }, i) => (
              <Reveal key={title} delay={i * 0.05}>
                <li className="flex gap-4">
                  <I className="mt-0.5 h-7 w-7 shrink-0 text-gold-deep" strokeWidth={1.3} aria-hidden="true" />
                  <div>
                    <h3 className="font-semibold text-ink">{title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate">{text}</p>
                  </div>
                </li>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
