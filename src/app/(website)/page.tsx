import type { Metadata } from "next";
import { Hero } from "@/components/home/Hero";
import { ServiceCards } from "@/components/home/ServiceCards";
import { RatesSection } from "@/components/home/RatesSection";
import { AboutPreview } from "@/components/home/AboutPreview";
import { WhyChoose } from "@/components/home/WhyChoose";
import { Process } from "@/components/home/Process";
import { CalculatorSection } from "@/components/calculator/CalculatorSection";
import { TestimonialsPreview } from "@/components/home/TestimonialsPreview";
import { GallerySection } from "@/components/gallery/GallerySection";
import { Faq } from "@/components/shared/Faq";
import { FinalCta } from "@/components/shared/FinalCta";
import { getFaqs, getGallery, getPage, getServices, getSettings, getTestimonials } from "@/lib/data";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const p = await getPage("home");
  return { title: { absolute: p.seoTitle }, description: p.seoDescription, alternates: { canonical: "/" }, openGraph: { title: p.seoTitle, description: p.seoDescription, url: "/" } };
}

export default async function HomePage() {
  const [page, settings, services, testimonials, faqs, gallery] = await Promise.all([getPage("home"), getSettings(), getServices(), getTestimonials(), getFaqs(), getGallery()]);
  const s = page.s as Record<string, string>;
  return (
    <>
      <Hero eyebrow={s.heroEyebrow} headline={s.heroHeadline} sub={s.heroSubheadline} image={s.heroImage} imageMobile={s.heroImageMobile} />
      {settings.rates?.length > 0 && <RatesSection rates={settings.rates} note={settings.ratesNote} updated={settings.ratesUpdated} />}
      <ServiceCards services={services} heading={s.servicesHeading} intro={s.servicesIntro} />
      <AboutPreview heading={s.aboutHeading} text={s.aboutText} image={s.aboutImage} settings={settings} />
      {s.showWhyChoose && <WhyChoose />}
      {s.showProcess && <Process />}
      {s.showCalculator && <CalculatorSection />}
      {s.showTestimonials && <TestimonialsPreview items={testimonials} />}
      {s.showGallery && <GallerySection images={gallery.filter((g) => g.isFeatured).slice(0, 8)} title="Featured Gallery" />}
      {s.showFaq && <Faq items={faqs} />}
      <FinalCta heading={s.ctaHeading} text={s.ctaText} phone={settings.phone} phoneDisplay={settings.phoneDisplay} />
    </>
  );
}
