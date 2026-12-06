import type { MetadataRoute } from "next";
import { getSiteContent } from "@/lib/content";
import { servicePath, siteUrl } from "@/lib/site";

/**
 * /sitemap.xml for search engines. Built from the visible services, so new
 * services from the admin panel are listed automatically. Add new pages here.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { services } = await getSiteContent();
  return [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    ...services.map((s) => ({
      url: `${siteUrl}${servicePath(s.id)}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
