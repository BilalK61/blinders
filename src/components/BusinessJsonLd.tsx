import { getDictionary } from "@/lib/dictionaries";
import { homePath, type Locale } from "@/lib/i18n";
import { company, heroPhoto, servicePath, siteUrl, type Contact, type Service } from "@/lib/site";

/** "Straat 1, 1234 AB Plaats" → street, postal code and city; otherwise the whole line as street. */
function postalAddress(address: string) {
  const m = address.match(/^(.+?),\s*(\d{4}\s?[A-Za-z]{2})\s+(.+)$/);
  return m
    ? { streetAddress: m[1], postalCode: m[2].toUpperCase(), addressLocality: m[3], addressCountry: "NL" }
    : { streetAddress: address, addressCountry: "NL" };
}

/**
 * Structured data for search engines: Blinders as a local business with its
 * contact details and services, all from the admin panel.
 */
export function BusinessJsonLd({ lang, contact, services }: { lang: Locale; contact: Contact; services: Service[] }) {
  const t = getDictionary(lang);
  const data = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${siteUrl}/#bedrijf`,
    name: company.name,
    url: `${siteUrl}${homePath(lang) === "/" ? "" : homePath(lang)}`,
    inLanguage: lang,
    logo: `${siteUrl}/icon.png`,
    image: `${siteUrl}${heroPhoto.src}`,
    description: t.meta.jsonLdDescription,
    ...(contact.phone && { telephone: contact.phone.replace(/\s/g, "") }),
    ...(contact.email && { email: contact.email }),
    ...(contact.address && { address: { "@type": "PostalAddress", ...postalAddress(contact.address) } }),
    ...(contact.region && { areaServed: contact.region }),
    ...(contact.kvk && { identifier: { "@type": "PropertyValue", propertyID: "KvK", value: contact.kvk } }),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: t.nav.services,
      itemListElement: services.map((s) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: s.title, description: s.text, url: `${siteUrl}${servicePath(lang, s)}` },
      })),
    },
  };
  return (
    <script
      type="application/ld+json"
      // JSON from our own database; "<" is escaped so the text can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}
