import type { Metadata } from "next";
import { ogAlt, ogSize } from "@/lib/seo/og-image-meta";
import { site } from "@/lib/site";

/**
 * Per-page metadata with a self-referencing canonical URL and matching Open Graph / Twitter
 * tags. (Nested `openGraph` objects replace the parent's rather than merging, so the shared
 * fields are repeated here.)
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  /** Page title; omit for the home page to use the root default. */
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const socialTitle = title ? `${title} · ${site.name}` : `${site.name}: ${site.tagline}`;
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: site.locale,
      url: path,
      title: socialTitle,
      description,
      images: [{ url: "/opengraph-image", ...ogSize, alt: ogAlt, type: "image/png" }],
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [{ url: "/twitter-image", alt: ogAlt }],
    },
  };
}
