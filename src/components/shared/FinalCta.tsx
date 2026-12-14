import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { LeadButton } from "@/components/forms/LeadProvider";
import { Reveal } from "./Reveal";
import { telHref } from "@/lib/utils";

export function FinalCta({ heading, text, phone, phoneDisplay }: { heading: string; text: string; phone: string; phoneDisplay: string }) {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden bg-navy py-24 text-white sm:py-32">
      <Image src="/images/sections/final-cta.webp" alt="" fill sizes="100vw" className="-z-10 object-cover opacity-40" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/85 to-navy/50" />
      <div className="container-x">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="eyebrow text-champagne">Get Started</p>
          <h2 id="cta-title" className="h-section mt-3">{heading}</h2>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/80">{text}</p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row sm:gap-4">
            <LeadButton kind="quote" className="btn btn-gold">Request a Mortgage Quote <ArrowRight className="h-4 w-4" aria-hidden="true" /></LeadButton>
            <a href={telHref(phone)} className="btn btn-outline"><Phone className="h-4 w-4 text-champagne" aria-hidden="true" /> Call {phoneDisplay}</a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
