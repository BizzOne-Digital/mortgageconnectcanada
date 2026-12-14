import type { Metadata } from "next";
import { MessageSquareQuote, Star } from "lucide-react";
import { PageBanner } from "@/components/shared/PageBanner";
import { SectionHeading } from "@/components/shared/SectionHeading";
import { TestimonialCard } from "@/components/shared/TestimonialCard";
import { Reveal } from "@/components/shared/Reveal";
import { FinalCta } from "@/components/shared/FinalCta";
import { TestimonialForm } from "@/components/forms/TestimonialForm";
import { getPage, getSettings, getTestimonials } from "@/lib/data";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("testimonials");
  return { title: { absolute: p.seoTitle }, description: p.seoDescription, alternates: { canonical: "/testimonials" }, openGraph: { title: p.seoTitle, description: p.seoDescription, url: "/testimonials" } };
}

export default async function TestimonialsPage() {
  const [page, items, settings] = await Promise.all([getPage("testimonials"), getTestimonials(), getSettings()]);
  const s = page.s as Record<string, string>;
  const rated = items.filter((t) => t.rating);
  // Average shown only when computed from real, published ratings.
  const avg = rated.length >= 3 ? rated.reduce((a, t) => a + (t.rating ?? 0), 0) / rated.length : null;
  return (
    <>
      <PageBanner eyebrow="Testimonials" title={s.heading} intro={s.intro} image={s.bannerImage} imageAlt="Warm contemporary home interior" crumb="Testimonials" path="/testimonials" />
      <section aria-labelledby="tl-title" className="bg-ivory py-20 sm:py-24">
        <div className="container-x">
          <h2 id="tl-title" className="sr-only">Client testimonials</h2>
          {avg !== null && (
            <p className="mb-10 flex items-center justify-center gap-2 text-ink">
              <Star className="h-5 w-5 fill-gold text-gold" aria-hidden="true" />
              <span><strong>{avg.toFixed(1)}</strong> average from {rated.length} client ratings on this website</span>
            </p>
          )}
          {items.length ? (
            <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {items.map((t, i) => <li key={t._id}><Reveal delay={(i % 3) * 0.08} className="h-full"><TestimonialCard t={t} /></Reveal></li>)}
            </ul>
          ) : (
            <div className="mx-auto max-w-xl rounded border border-dashed border-gold/50 bg-white p-10 text-center">
              <MessageSquareQuote className="mx-auto h-10 w-10 text-gold-deep" strokeWidth={1.2} aria-hidden="true" />
              <p className="mt-4 font-serif text-2xl text-ink">Client stories coming soon</p>
              <p className="mt-2 text-slate">We only publish genuine feedback from real clients. If we&apos;ve helped you, we&apos;d be grateful to hear about your experience below.</p>
            </div>
          )}
        </div>
      </section>
      {s.showSubmitForm && (
        <section aria-labelledby="share-title" className="bg-white py-20 sm:py-24">
          <div className="container-x max-w-3xl">
            <SectionHeading id="share-title" eyebrow="Share Your Experience" title="Worked With Us? Leave Feedback" intro="Submissions are reviewed before they are published." />
            <div className="card-lux mt-10 p-6 sm:p-10"><TestimonialForm /></div>
          </div>
        </section>
      )}
      <FinalCta heading="Start Your Own Mortgage Journey" text="Get personalized guidance on purchases, renewals, refinancing and more." phone={settings.phone} phoneDisplay={settings.phoneDisplay} />
    </>
  );
}
