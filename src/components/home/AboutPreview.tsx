import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Credentials } from "@/components/shared/Credentials";
import { Reveal } from "@/components/shared/Reveal";
import type { SiteSettings } from "@/constants/site";

export function AboutPreview({ heading, text, image, settings }: { heading: string; text: string; image: string; settings: SiteSettings }) {
  return (
    <section aria-labelledby="about-title" className="relative overflow-hidden bg-navy py-20 text-white sm:py-24">
      <div className="container-x grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr_0.8fr]">
        <Reveal className="relative">
          <div className="relative aspect-[6/5] overflow-hidden rounded-[3px] border border-gold/25">
            <Image src={image} alt="Miniature house model with keys, symbolizing home ownership" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-navy/50 to-transparent" />
          </div>
          <span className="absolute -bottom-3 -right-3 h-24 w-24 border-b border-r border-gold/60" aria-hidden="true" />
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow text-champagne">About Us</p>
          <h2 id="about-title" className="h-section mt-3">{heading}</h2>
          {text.split(/\n{2,}/).map((p, i) => <p key={i} className="mt-4 leading-relaxed text-white/75">{p}</p>)}
          <Link href="/about" className="btn btn-outline mt-8">Learn More About Us <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </Reveal>
        <Reveal delay={0.2} className="lg:border-l lg:border-gold/25 lg:pl-10">
          <Credentials s={settings} />
        </Reveal>
      </div>
    </section>
  );
}
