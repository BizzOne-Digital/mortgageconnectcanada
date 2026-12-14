import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { TestimonialCard } from "@/components/shared/TestimonialCard";
import { Reveal } from "@/components/shared/Reveal";
import type { PublicTestimonial } from "@/lib/data";

/** Renders nothing until genuine, approved testimonials exist. */
export function TestimonialsPreview({ items }: { items: PublicTestimonial[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="t-title" className="bg-ivory py-20 sm:py-24">
      <div className="container-x">
        <SectionHeading id="t-title" eyebrow="Testimonials" title="What Our Clients Say" />
        <ul className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 3).map((t, i) => <li key={t._id}><Reveal delay={i * 0.08} className="h-full"><TestimonialCard t={t} /></Reveal></li>)}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/testimonials" className="btn btn-outline-dark">View All Testimonials <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
