import type { Metadata } from "next";
import Image from "next/image";
import { CalendarDays, Check, FileText } from "lucide-react";
import { PageBanner } from "@/components/shared/PageBanner";
import { ServiceIcon } from "@/components/shared/Icon";
import { Reveal } from "@/components/shared/Reveal";
import { FinalCta } from "@/components/shared/FinalCta";
import { JsonLd } from "@/components/shared/JsonLd";
import { LeadButton } from "@/components/forms/LeadProvider";
import { getPage, getServices, getSettings } from "@/lib/data";
import { SITE_URL } from "@/constants/site";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("services");
  return { title: { absolute: p.seoTitle }, description: p.seoDescription, alternates: { canonical: "/services" }, openGraph: { title: p.seoTitle, description: p.seoDescription, url: "/services" } };
}

export default async function ServicesPage() {
  const [page, services, settings] = await Promise.all([getPage("services"), getServices(), getSettings()]);
  const s = page.s as Record<string, string>;
  return (
    <>
      <PageBanner eyebrow="Our Services" title={s.heading} intro={s.intro} image={s.bannerImage} imageAlt="Premium Canadian residential home" crumb="Services" path="/services" />
      <nav aria-label="Services on this page" className="sticky top-[var(--header-h)] z-30 border-b border-[#e8e2d4] bg-white/95 backdrop-blur">
        <ul className="container-x flex gap-6 overflow-x-auto py-3 text-sm [scrollbar-width:none]">
          {services.map((sv) => <li key={sv.slug} className="shrink-0"><a href={`#${sv.slug}`} className="text-slate hover:text-gold-deep">{sv.title}</a></li>)}
        </ul>
      </nav>
      {services.map((sv, i) => (
        <section key={sv.slug} id={sv.slug} aria-labelledby={`${sv.slug}-title`} className={`py-20 sm:py-24 ${i % 2 ? "bg-white" : "bg-ivory"}`}>
          <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal className={`relative ${i % 2 ? "lg:order-2" : ""}`}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-[3px]">
                {sv.imageUrl ? <Image src={sv.imageUrl} alt={sv.imageAlt || sv.title} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" /> : <div className="grid h-full place-items-center bg-navy"><ServiceIcon name={sv.icon} className="h-20 w-20 text-gold" /></div>}
              </div>
              <span className={`absolute -bottom-3 h-24 w-24 border-b border-gold/70 ${i % 2 ? "-left-3 border-l" : "-right-3 border-r"}`} aria-hidden="true" />
            </Reveal>
            <Reveal delay={0.1}>
              <span className="grid h-14 w-14 place-items-center rounded-full border border-gold/40 bg-white"><ServiceIcon name={sv.icon} className="h-7 w-7 text-gold-deep" /></span>
              <p className="eyebrow mt-6 text-gold-deep">Service {String(i + 1).padStart(2, "0")}</p>
              <h2 id={`${sv.slug}-title`} className="h-section mt-2">{sv.title}</h2>
              <p className="mt-5 leading-relaxed text-slate">{sv.description || sv.shortDescription}</p>
              {sv.benefits.length > 0 && (
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {sv.benefits.map((b) => <li key={b} className="flex gap-2.5 text-[0.95rem] text-ink"><Check className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" />{b}</li>)}
                </ul>
              )}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <LeadButton kind="quote" service={sv.formOption} className="btn btn-gold"><FileText className="h-4 w-4" aria-hidden="true" /> Request a Quote</LeadButton>
                <LeadButton kind="consultation" service={sv.formOption} className="btn btn-outline-dark"><CalendarDays className="h-4 w-4" aria-hidden="true" /> Book a Consultation</LeadButton>
              </div>
            </Reveal>
          </div>
        </section>
      ))}
      <FinalCta heading="Not Sure Which Option Fits?" text="Tell us about your situation and we'll help you understand which mortgage options may suit your goals." phone={settings.phone} phoneDisplay={settings.phoneDisplay} />
      <JsonLd data={{ "@context": "https://schema.org", "@graph": services.map((sv) => ({ "@type": "Service", name: sv.title, description: sv.shortDescription, url: `${SITE_URL}/services#${sv.slug}`, serviceType: "Mortgage brokerage", areaServed: "Ontario, Canada", provider: { "@id": `${SITE_URL}/#business` } })) }} />
    </>
  );
}
