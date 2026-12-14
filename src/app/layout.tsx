import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import { SITE_URL, DEFAULT_SETTINGS } from "@/constants/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap", weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: DEFAULT_SETTINGS.defaultSEO.title, template: "%s | Mortgage Connect Canada" },
  description: DEFAULT_SETTINGS.defaultSEO.description,
  applicationName: "Mortgage Connect Canada",
  openGraph: { type: "website", locale: "en_CA", siteName: "Mortgage Connect Canada", images: [{ url: "/images/sections/final-cta.webp", width: 1920, height: 800, alt: "Mortgage Connect Canada" }] },
  twitter: { card: "summary_large_image" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#0B151F", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-CA" className={`${inter.variable} ${playfair.variable}`}>
      <body>{children}</body>
    </html>
  );
}
