import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Auth plumbing and the signed-in app aren't useful search results. "/app$" and "/app/"
      // rather than "/app", which as a prefix would also block "/apple-icon".
      disallow: ["/auth/", "/app$", "/app/", "/preview/"],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
