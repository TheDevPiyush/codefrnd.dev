import type { MetadataRoute } from "next";
import { brandImageColors, site } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: practice coding in your browser`,
    short_name: site.name,
    description: site.description,
    start_url: "/",
    display: "standalone",
    background_color: brandImageColors.lightBackground,
    theme_color: brandImageColors.primary,
    categories: ["education", "developer", "productivity"],
    icons: [
      { src: "/icon", sizes: "64x64", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
