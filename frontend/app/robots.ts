import type { MetadataRoute } from "next";
import { absoluteUrl, site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Auth plumbing and the signed-in app aren't useful search results.
      disallow: ["/auth/", "/app"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
    host: site.url,
  };
}
