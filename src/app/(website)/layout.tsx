import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileContactBar } from "@/components/layout/MobileContactBar";
import { LeadProvider } from "@/components/forms/LeadProvider";
import { WhatsAppButton, PromoBanner } from "@/components/layout/Promo";
import { JsonLd } from "@/components/shared/JsonLd";
import { getServices, getSettings } from "@/lib/data";
import { SITE_URL } from "@/constants/site";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, services] = await Promise.all([getSettings(), getServices()]);
  const sameAs = Object.values(settings.socialLinks).filter(Boolean);
  return (
    <LeadProvider>
      <Header services={services.map((s) => ({ title: s.title, slug: s.slug }))} phone={settings.phone} phoneDisplay={settings.phoneDisplay} logoUrl={settings.logoUrl} businessName={settings.businessName} />
      <main id="main" className="pb-14 lg:pb-0">{children}</main>
      {settings.promoText && <PromoBanner text={settings.promoText} phone={settings.phone} phoneDisplay={settings.phoneDisplay} whatsapp={settings.whatsapp} email={settings.email} />}
      <Footer settings={settings} services={services} />
      <MobileContactBar phone={settings.phone} />
      {settings.whatsapp && <WhatsAppButton number={settings.whatsapp} />}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: settings.businessName, inLanguage: "en-CA" },
            {
              "@type": "FinancialService",
              "@id": `${SITE_URL}/#business`,
              name: settings.businessName,
              url: SITE_URL,
              telephone: settings.phone,
              email: settings.email,
              areaServed: { "@type": "State", name: "Ontario", containedInPlace: { "@type": "Country", name: "Canada" } },
              employee: { "@id": `${SITE_URL}/#agent` },
              ...(sameAs.length ? { sameAs } : {}),
            },
            { "@type": "Person", "@id": `${SITE_URL}/#agent`, name: settings.mortgageAgent, jobTitle: settings.agentTitle, worksFor: { "@id": `${SITE_URL}/#business` } },
          ],
        }}
      />
    </LeadProvider>
  );
}
