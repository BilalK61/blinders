import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

/** /robots.txt: everything except the admin panel may be indexed. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/admin" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
