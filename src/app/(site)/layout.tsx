import { BusinessJsonLd } from "@/components/BusinessJsonLd";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { MobileCtaBar } from "@/components/MobileCtaBar";
import { RevealObserver } from "@/components/RevealObserver";
import { TopBar } from "@/components/TopBar";
import { getSiteContent } from "@/lib/content";

/** Public pages: top bar, header, footer and the mobile action bar around every page. */
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { contact, services } = await getSiteContent();
  return (
    <>
      <BusinessJsonLd contact={contact} services={services} />
      <TopBar contact={contact} />
      <Header services={services} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer contact={contact} services={services} />
      <MobileCtaBar contact={contact} />
      <RevealObserver />
    </>
  );
}
