/** Brand, URL and contact details used across pages, metadata, sitemap and emails. */
export const site = {
  name: "CodeFrnd",
  /** Canonical origin. Override with NEXT_PUBLIC_SITE_URL (e.g. a preview deployment). */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://codefrnd.dev").replace(/\/+$/, ""),
  tagline: "Practice coding in your browser. Nothing to install.",
  description:
    "Write and run Python, JavaScript, TypeScript, C, C++, Java, Go and Rust in your browser, then practice beginner to intermediate coding problems. No installation, no setup.",
  keywords: [
    "online code editor",
    "online compiler",
    "code in browser",
    "practice coding",
    "coding practice for beginners",
    "learn to code",
    "programming problems",
    "online IDE",
    "run Python online",
    "run Java online",
    "C++ online compiler",
    "no installation coding",
  ],
  supportEmail: "support@thedevpiyush.com",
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
