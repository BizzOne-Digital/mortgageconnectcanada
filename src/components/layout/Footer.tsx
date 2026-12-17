import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { SocialIcon } from "@/components/shared/SocialIcons";
import { Logo } from "@/components/shared/Logo";
import { PolicyDialogs } from "./PolicyDialogs";
import { telHref } from "@/lib/utils";
import type { ServiceData, SiteSettings } from "@/constants/site";

export function Footer({ settings, services }: { settings: SiteSettings; services: ServiceData[] }) {
  const social = Object.entries(settings.socialLinks).filter(([, v]) => v);
  return (
    <footer className="relative border-t border-gold/25 bg-navy text-white/75">
      <div className="gold-rule opacity-60" />
      <div className="container-x grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.3fr_0.8fr_1.2fr_1.5fr]">
        <div>
          <Logo logoUrl={settings.logoUrl} name={settings.businessName} />
          <p className="mt-6 max-w-xs text-sm leading-relaxed">Personalized mortgage guidance for homebuyers, homeowners and investors across {settings.serviceArea}.</p>
          {social.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-3">
              {social.map(([k, v]) => <li key={k}><a href={v} target="_blank" rel="noopener noreferrer" aria-label={k} title={k} className="grid h-10 w-10 place-items-center rounded-full border border-gold/40 text-champagne transition hover:bg-gold hover:text-navy"><SocialIcon name={k} /></a></li>)}
            </ul>
          )}
        </div>
        <div>
          <h2 className="font-serif text-lg text-white">Quick Links</h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            {[["/", "Home"], ["/about", "About Us"], ["/services", "Services"], ["/testimonials", "Testimonials"], ["/contact", "Contact"]].map(([h, l]) => (
              <li key={h}><Link href={h} className="hover:text-champagne">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-lg text-white">Mortgage Services</h2>
          <ul className="mt-5 space-y-2.5 text-sm">
            {services.map((s) => <li key={s.slug}><Link href={`/services#${s.slug}`} className="hover:text-champagne">{s.title}</Link></li>)}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-lg text-white">Contact</h2>
          <ul className="mt-5 space-y-3 text-sm">
            <li><a href={telHref(settings.phone)} className="flex items-center gap-3 hover:text-champagne"><Phone className="h-4 w-4 text-gold" aria-hidden="true" />{settings.phone}</a></li>
            <li><a href={`mailto:${settings.email}`} className="flex items-center gap-3 whitespace-nowrap text-[13px] hover:text-champagne sm:text-sm"><Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />{settings.email}</a></li>
            {settings.whatsapp && <li><a href={`https://wa.me/${settings.whatsapp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-champagne"><SocialIcon name="whatsapp" className="h-4 w-4 text-gold" />WhatsApp</a></li>}
            <li className="flex items-center gap-3"><MapPin className="h-4 w-4 text-gold" aria-hidden="true" />{settings.serviceArea}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x grid gap-6 py-8 text-xs leading-relaxed lg:grid-cols-[1fr_1.4fr]">
          <div className="rounded border border-gold/30 p-4">
            <p className="text-white">{settings.mortgageAgent} — {settings.agentTitle.replace("—", ",")}</p>
            <p>License # {settings.agentLicense}</p>
            <p className="mt-2">Registered under {settings.brokerageName}</p>
            {settings.brokerageAddress && <p>{settings.brokerageAddress}</p>}
            {settings.brokeragePhone && <p>Office: {settings.brokeragePhone}</p>}
            <p>FSRA License #{settings.brokerageLicense}</p>
          </div>
          <p className="text-white/60">{settings.disclaimer}</p>
        </div>
        <div className="container-x flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {settings.businessName}. All rights reserved.</p>
          <PolicyDialogs privacy={settings.privacyPolicy} disclaimer={settings.disclaimer} />
        </div>
      </div>
    </footer>
  );
}
