import type { Metadata } from "next";
import Image from "next/image";
import { SocialIcon } from "@/components/shared/SocialIcons";
import { CalendarDays, Eye, HeartHandshake, MessageSquareText, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { PageBanner } from "@/components/shared/PageBanner";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { Credentials } from "@/components/shared/Credentials";
import { Reveal } from "@/components/shared/Reveal";
import { FinalCta } from "@/components/shared/FinalCta";
import { GallerySection } from "@/components/gallery/GallerySection";
import { LeadButton } from "@/components/forms/LeadProvider";
import { getGallery, getPage, getSettings } from "@/lib/data";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("about");
  return { title: { absolute: p.seoTitle }, description: p.seoDescription, alternates: { canonical: "/about" }, openGraph: { title: p.seoTitle, description: p.seoDescription, url: "/about" } };
}

const APPROACH = ["Understand your circumstances.", "Discuss suitable mortgage solutions.", "Explain available options clearly.", "Support you throughout the mortgage process."];
const VALUES = [
  { icon: Eye, t: "Transparency" },
  { icon: ShieldCheck, t: "Professionalism" },
  { icon: UserRound, t: "Personalized Service" },
  { icon: HeartHandshake, t: "Responsible Guidance" },
  { icon: MessageSquareText, t: "Clear Communication" },
];

export default async function AboutPage() {
  const [page, settings, gallery] = await Promise.all([getPage("about"), getSettings(), getGallery()]);
  const s = page.s as Record<string, string>;
  return (
    <>
      <PageBanner eyebrow="About Us" title="About Mortgage Connect Canada" intro="Personalized mortgage guidance for homebuyers, homeowners and investors across Ontario." image={s.bannerImage} imageAlt="Modern residential architecture" crumb="About Us" path="/about" />

      <section aria-labelledby="agent-title" className="bg-ivory py-20 sm:py-24">
        <div className="container-x grid items-center gap-14 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            {s.agentPhoto ? (
              <div className="relative mx-auto aspect-[2/3] w-full max-w-sm overflow-hidden rounded-[3px] border border-gold/40">
                <Image src={s.agentPhoto} alt={`${settings.mortgageAgent}, ${settings.agentTitle}`} fill sizes="(min-width:1024px) 30vw, 90vw" className="object-cover" />
              </div>
            ) : (
              // No stock portrait is used for the agent. This monogram shows until the real headshot is uploaded.
              <div className="relative mx-auto grid aspect-[2/3] w-full max-w-sm place-items-center overflow-hidden rounded-[3px] border border-gold/40 bg-navy">
                <div className="text-center">
                  <span className="font-serif text-7xl text-gold-grad">SC</span>
                  <p className="mt-4 text-sm tracking-[0.3em] text-white/60">MORTGAGE AGENT</p>
                </div>
              </div>
            )}
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow text-gold-deep">Meet Your Mortgage Agent</p>
            <h2 id="agent-title" className="h-section mt-3">{settings.mortgageAgent}</h2>
            <p className="mt-2 text-lg text-gold-deep">{settings.agentTitle} · License # {settings.agentLicense}</p>
            {s.agentBio.split(/\n{2,}/).map((p, i) => <p key={i} className="mt-5 leading-relaxed text-slate">{p}</p>)}
            <div className="mt-8 flex flex-wrap gap-3">
              <LeadButton kind="consultation" className="btn btn-gold"><CalendarDays className="h-4 w-4" aria-hidden="true" /> Book a Mortgage Consultation</LeadButton>
              {settings.agentInstagram && <a href={settings.agentInstagram} target="_blank" rel="noopener noreferrer" className="btn border border-gold/60 text-ink hover:bg-gold/10"><SocialIcon name="instagram" className="h-4 w-4" /> Follow {settings.mortgageAgent.split(" ")[0]} on Instagram</a>}
            </div>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="mission-title" className="bg-white py-20 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading id="mission-title" align="left" eyebrow="Our Mission" title="Clarity for One of Life's Biggest Decisions" />
            <p className="mt-6 border-l-2 border-gold pl-6 font-serif text-2xl leading-snug text-ink">{s.mission}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="eyebrow text-gold-deep">Our Approach</h2>
            <ol className="mt-6 space-y-4">
              {APPROACH.map((a, i) => (
                <li key={a} className="flex items-center gap-5 rounded-[3px] border border-[#e8e2d4] bg-ivory p-5">
                  <span className="font-serif text-2xl text-gold-deep">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-medium text-ink">{a}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="cred-title" className="bg-navy py-20 text-white sm:py-24">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <SectionHeading id="cred-title" dark align="left" eyebrow="Licensing" title="Licensing and Professional Credentials" intro="Mortgage brokering in Ontario is regulated by the Financial Services Regulatory Authority of Ontario (FSRA). Licence details can be verified through FSRA's public licence search." />
          </Reveal>
          <Reveal delay={0.1}><Credentials s={settings} framed /></Reveal>
        </div>
      </section>

      <section aria-labelledby="values-title" className="bg-ivory py-20 sm:py-24">
        <div className="container-x">
          <SectionHeading id="values-title" eyebrow="Our Values" title="What Guides Our Work" />
          <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {VALUES.map(({ icon: I, t }, i) => (
              <li key={t}><Reveal delay={i * 0.06} className="card-lux flex h-full flex-col items-center p-6 text-center hover:border-gold/60">
                <I className="h-9 w-9 text-gold-deep" strokeWidth={1.3} aria-hidden="true" />
                <span className="mt-4 font-semibold text-ink">{t}</span>
              </Reveal></li>
            ))}
          </ul>
          <p className="mx-auto mt-10 flex max-w-2xl items-center justify-center gap-2 text-center text-sm text-slate"><Sparkles className="h-4 w-4 text-gold-deep" aria-hidden="true" /> Serving clients across {settings.serviceArea}.</p>
        </div>
      </section>

      {s.showGallery && <GallerySection images={gallery} />}

      <FinalCta heading="Book a Mortgage Consultation" text="Talk through your goals and options with a licensed Ontario mortgage agent — no pressure, just clear answers." phone={settings.phone} phoneDisplay={settings.phoneDisplay} />
    </>
  );
}
