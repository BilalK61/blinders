import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/content";
import { alternates, locales } from "@/lib/i18n";
import { siteUrl } from "@/lib/site";

/** "/x" → "https://…/x", for every link of alternates(). */
function absolute(a: ReturnType<typeof alternates>) {
  return {
    url: `${siteUrl}${a.canonical === "/" ? "" : a.canonical}`,
    alternates: {
      languages: Object.fromEntries(
        Object.entries(a.languages).map(([k, v]) => [k, `${siteUrl}${v === "/" ? "" : v}`]),
      ),
    },
  };
}

/**
 * /sitemap.xml for search engines, every page in Dutch and English with links
 * between the two. Built from the visible services, so new services from the
 * admin panel are listed automatically. Add new pages here.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { services } = await getSiteContent("nl");
  return locales.flatMap((lang) => [
    { ...absolute(alternates(lang, "/")), changeFrequency: "monthly" as const, priority: 1 },
    ...services.map((s) => ({
      ...absolute(alternates(lang, { nl: `/diensten/${s.slugs.nl}`, en: `/diensten/${s.slugs.en}` })),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { ...absolute(alternates(lang, "/privacy")), changeFrequency: "yearly" as const, priority: 0.2 },
  ]);
}
