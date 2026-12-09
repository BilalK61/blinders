import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BusinessJsonLd } from "@/components/BusinessJsonLd";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileCtaBar } from "@/components/MobileCtaBar";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { RevealObserver } from "@/components/RevealObserver";
import { TopBar } from "@/components/TopBar";
import { getSiteContent } from "@/lib/content";
import { getDictionary } from "@/lib/dictionaries";
import { isLocale, locales, ogLocale, type Locale } from "@/lib/i18n";
import { company, siteUrl } from "@/lib/site";
import { fontClasses } from "../fonts";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: t.meta.title,
    description: t.meta.description,
    openGraph: { type: "website", locale: ogLocale[lang], siteName: company.name },
  };
}

/**
 * Root layout of the public website, one per language (/ is Dutch, /en
 * English; see src/proxy.ts). Top bar, header, footer and the mobile action
 * bar around every page.
 */
export default async function SiteLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { contact, services } = await getSiteContent(lang as Locale);

  return (
    <html
      lang={lang}
      // RevealObserver adds .reveal-ready to <html> on the client.
      suppressHydrationWarning
      className={fontClasses}
    >
      <body className="flex min-h-full flex-col">
        <BusinessJsonLd lang={lang} contact={contact} services={services} />
        <TopBar lang={lang} contact={contact} services={services} />
        <Header lang={lang} services={services} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} contact={contact} services={services} />
        <MobileCtaBar lang={lang} contact={contact} />
        <WhatsAppButton lang={lang} contact={contact} />
        <RevealObserver />
      </body>
    </html>
  );
}
