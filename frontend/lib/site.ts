/** Brand, URL and contact details used across pages, metadata, sitemap and emails. */
export const site = {
  name: "CodeFrnd",
  /** Canonical origin. Override with NEXT_PUBLIC_SITE_URL (e.g. a preview deployment). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.codefrnd.dev").replace(/\/+$/, ""),
  tagline: "Learn to code the way real apps are built.",
  description:
    "Learn to code from zero in simple English, then how real apps are built: frontend, backend, OAuth, SQL and NoSQL, caching, background jobs, Docker, Linux, AWS and mobile apps.",
  keywords: [
    "learn to code",
    "learn coding for beginners",
    "coding course for college students",
    "learn system design",
    "full stack development course",
    "learn backend development",
    "learn Redis caching",
    "learn Git and GitHub",
    "CI/CD with AWS",
    "React Native course",
    "learn Python online",
    "code in browser",
  ],
  supportEmail: "support@codefrnd.dev",
  locale: "en_US",
} as const;

/** Absolute URL for a site path, e.g. absoluteUrl("/privacy-policy"). */
export function absoluteUrl(path = "/"): string {
  return new URL(path, `${site.url}/`).toString();
}

export function mailto(subject: string, body?: string): string {
  const params = new URLSearchParams({ subject, ...(body ? { body } : {}) });
  // URLSearchParams encodes spaces as "+", which some mail clients show literally.
  return `mailto:${site.supportEmail}?${params.toString().replace(/\+/g, "%20")}`;
}

/**
 * Literal colors for generated images (OG image, favicon, manifest) only. Image renderers and
 * the web manifest can't read CSS variables, so these mirror the theme tokens in globals.css
 * (converted from oklch). Never use these in components.
 */
export const brandImageColors = {
  background: "#090b0c", // dark --background
  foreground: "#f9fbfb", // dark --foreground
  muted: "#9ca8ab", // dark --muted-foreground
  card: "#161b1d", // dark --card
  highlight: "#ff2056", // dark --highlight
  primary: "#c70036", // light --primary
  primaryForeground: "#fff1f2", // --primary-foreground
  success: "#00d492", // dark --success
  lightBackground: "#ffffff", // light --background
} as const;
