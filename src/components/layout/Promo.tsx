import { Mail, Phone } from "lucide-react";
import { SocialIcon } from "@/components/shared/SocialIcons";
import { telHref } from "@/lib/utils";

/** Floating WhatsApp button. Sits above the mobile contact bar on small screens. */
export function WhatsAppButton({ number }: { number: string }) {
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/30 transition hover:scale-105 lg:bottom-6 lg:right-6"
    >
      <SocialIcon name="whatsapp" className="h-7 w-7" />
    </a>
  );
}

/** Green promotional strip. The headline blinks gently unless the visitor prefers reduced motion. */
export function PromoBanner({ text, phone, phoneDisplay, whatsapp, email }: { text: string; phone: string; phoneDisplay: string; whatsapp: string; email: string }) {
  return (
    <section aria-label="Latest rates" className="border-y border-emerald-400/40 bg-[#0d3b2a]">
      <div className="container-x flex flex-col items-center gap-4 py-6 text-center lg:flex-row lg:justify-between lg:text-left">
        <p className="max-w-3xl">
          <span className="promo-blink block font-semibold uppercase tracking-wide text-emerald-300">Contact us for the latest interest rates &amp; special mortgage options</span>
          <span className="mt-1 block text-sm text-white/85">{text}</span>
        </p>
        <div className="flex flex-wrap justify-center gap-3 text-sm font-semibold">
          <a href={telHref(phone)} className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-white hover:bg-emerald-400"><Phone className="h-4 w-4" aria-hidden="true" /> {phoneDisplay}</a>
          {whatsapp && <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-emerald-400 px-4 py-2 text-emerald-200 hover:bg-emerald-500/20"><SocialIcon name="whatsapp" className="h-4 w-4" /> WhatsApp</a>}
          <a href={`mailto:${email}`} className="inline-flex items-center gap-2 rounded-full border border-emerald-400 px-4 py-2 text-emerald-200 hover:bg-emerald-500/20"><Mail className="h-4 w-4" aria-hidden="true" /> Email</a>
        </div>
      </div>
    </section>
  );
}
