import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";

/**
 * Hellix: the app's default typeface, exposed as `--font-hellix` and mapped to Tailwind `font-sans` in globals.css.
 *
 * The family ships without an upright Regular (400) file, so weight 400 resolves to Medium
 * (per CSS font matching, 400 checks 500 first). Add `Hellix-Regular` here if you get it.
 */
export const hellix = localFont({
  variable: "--font-hellix",
  display: "swap",
  src: [
    { path: "../public/fonts/Hellix-RegularItalic.ttf", weight: "400", style: "italic" },
    { path: "../public/fonts/Hellix-Medium.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/Hellix-SemiBold.ttf", weight: "600", style: "normal" },
    { path: "../public/fonts/Hellix-Bold.ttf", weight: "700", style: "normal" },
  ],
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

/** Monospace for code, the editor and terminal output (Tailwind `font-mono`). */
export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
