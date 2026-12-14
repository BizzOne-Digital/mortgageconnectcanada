import Image from "next/image";
import { Quote, Star } from "lucide-react";
import type { PublicTestimonial } from "@/lib/data";

export function TestimonialCard({ t }: { t: PublicTestimonial }) {
  return (
    <figure className="card-lux flex h-full flex-col p-7">
      <Quote className="h-8 w-8 text-gold/70" strokeWidth={1.2} aria-hidden="true" />
      {t.rating ? (
        <div className="mt-4 flex gap-0.5" role="img" aria-label={`Rated ${t.rating} out of 5`}>
          {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < t.rating! ? "fill-gold text-gold" : "text-[#ddd]"}`} aria-hidden="true" />)}
        </div>
      ) : null}
      <blockquote className="mt-4 flex-1 leading-relaxed text-ink/85">&ldquo;{t.review}&rdquo;</blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-[#eee6d3] pt-5">
        {t.imageUrl ? (
          <Image src={t.imageUrl} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
        ) : (
          <span className="grid h-11 w-11 place-items-center rounded-full bg-navy font-serif text-champagne" aria-hidden="true">{t.clientName.charAt(0)}</span>
        )}
        <span className="font-semibold text-ink">{t.clientName}</span>
      </figcaption>
    </figure>
  );
}
