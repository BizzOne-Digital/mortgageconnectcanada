import type { Metadata } from "next";
import { CalendarDays, Mail, MapPin, Phone, UserRound } from "lucide-react";
import { PageBanner } from "@/components/shared/PageBanner";
import { ContactForm } from "@/components/forms/ContactForm";
import { LeadButton } from "@/components/forms/LeadProvider";
import { Credentials } from "@/components/shared/Credentials";
import { getPage, getSettings } from "@/lib/data";
import { telHref } from "@/lib/utils";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("contact");
  return { title: { absolute: p.seoTitle }, description: p.seoDescription, alternates: { canonical: "/contact" }, openGraph: { title: p.seoTitle, description: p.seoDescription, url: "/contact" } };
}

export default async function ContactPage() {
  const [page, st] = await Promise.all([getPage("contact"), getSettings()]);
  const s = page.s as Record<string, string>;
  const rows = [
    { icon: UserRound, label: "Mortgage Agent", value: `${st.mortgageAgent}, ${st.businessName}` },
    { icon: Phone, label: "Phone", value: st.phone, href: telHref(st.phone) },
    { icon: Mail, label: "Email", value: st.email, href: `mailto:${st.email}` },
    { icon: MapPin, label: "Service area", value: st.serviceArea },
  ];
  return (
    <>
      <PageBanner eyebrow="Contact Us" title={s.heading} intro={s.intro} image={s.bannerImage} imageAlt="Elegant modern office interior" crumb="Contact" path="/contact" />
      <section className="bg-ivory py-20 sm:py-24">
        <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr]">
          <aside aria-labelledby="ci-title" className="flex flex-col gap-6">
            <div className="rounded-[3px] bg-navy p-8 text-white">
              <h2 id="ci-title" className="font-serif text-2xl">Contact Information</h2>
              <ul className="mt-6 space-y-5">
                {rows.map(({ icon: I, label, value, href }) => (
                  <li key={label} className="flex gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-gold/50"><I className="h-5 w-5 text-gold" aria-hidden="true" /></span>
                    <div className="min-w-0">
                      <p className="text-xs uppercase tracking-widest text-white/55">{label}</p>
                      {href ? <a href={href} className="break-all text-white hover:text-champagne">{value}</a> : <p className="text-white">{value}</p>}
                    </div>
                  </li>
                ))}
              </ul>
              <LeadButton kind="consultation" className="btn btn-outline mt-8 w-full"><CalendarDays className="h-4 w-4 text-champagne" aria-hidden="true" /> Request a Consultation</LeadButton>
            </div>
            <div className="rounded-[3px] bg-charcoal p-2"><Credentials s={st} framed /></div>
          </aside>
          <div className="card-lux p-6 sm:p-10">
            <p className="eyebrow text-gold-deep">Mortgage Inquiry</p>
            <h2 className="mt-2 font-serif text-3xl text-ink">Send Us a Message</h2>
            <p className="mb-8 mt-2 text-slate">Share a few details and we&apos;ll get back to you. Fields marked optional can be left blank.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
