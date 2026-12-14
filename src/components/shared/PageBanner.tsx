import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd } from "./JsonLd";
import { SITE_URL } from "@/constants/site";

export function PageBanner({ eyebrow, title, intro, image, imageAlt, crumb, path }: { eyebrow: string; title: string; intro?: string; image: string; imageAlt: string; crumb: string; path: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy pt-[var(--header-h)]">
      <Image src={image} alt={imageAlt} fill priority sizes="100vw" className="-z-10 object-cover opacity-55" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/85 to-navy/40" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-navy/80 to-transparent" />
      <CornerAccent />
      <div className="container-x py-16 sm:py-24">
        <nav aria-label="Breadcrumb" className="rise mb-6">
          <ol className="flex items-center gap-1.5 text-sm text-white/70">
            <li><Link href="/" className="hover:text-champagne">Home</Link></li>
            <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
            <li aria-current="page" className="text-champagne">{crumb}</li>
          </ol>
        </nav>
        <p className="eyebrow rise text-champagne" style={{ animationDelay: "60ms" }}>{eyebrow}</p>
        <h1 className="h-display rise mt-3 max-w-3xl text-white" style={{ animationDelay: "120ms" }}>{title}</h1>
        {intro && <p className="rise mt-5 max-w-2xl text-lg text-white/80" style={{ animationDelay: "200ms" }}>{intro}</p>}
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
        { "@type": "ListItem", position: 2, name: crumb, item: SITE_URL + path },
      ] }} />
    </section>
  );
}

export function CornerAccent() {
  return (
    <svg className="pointer-events-none absolute left-0 top-[var(--header-h)] h-28 w-56 text-gold/70 sm:h-36 sm:w-72" viewBox="0 0 300 150" fill="none" aria-hidden="true">
      <path d="M0 6c90 0 170 20 230 70" stroke="url(#ca)" strokeWidth="2" />
      <path d="M0 18c70 4 130 22 175 52" stroke="url(#ca)" strokeWidth="1" opacity=".6" />
      <defs><linearGradient id="ca" x1="0" x2="1"><stop stopColor="#F5D78A" /><stop offset="1" stopColor="#B48332" stopOpacity="0" /></linearGradient></defs>
    </svg>
  );
}
