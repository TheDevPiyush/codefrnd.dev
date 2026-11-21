import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { LANGUAGE_LIST } from "@codefrnd/shared";
import { ImageResponse } from "next/og";
import { ogSize } from "@/lib/seo/og-image-meta";
import { brandImageColors as c, site } from "@/lib/site";

export { ogAlt, ogSize } from "@/lib/seo/og-image-meta";

const fontsDir = join(process.cwd(), "public/fonts");

/** Social preview card (Open Graph / Twitter), rendered at build time. */
export async function renderOgImage() {
  const [bold, medium] = await Promise.all([
    readFile(join(fontsDir, "Hellix-Bold.ttf")),
    readFile(join(fontsDir, "Hellix-Medium.ttf")),
  ]);
  const host = new URL(site.url).host;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: c.background,
        color: c.foreground,
        fontFamily: "Hellix",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 56,
            height: 56,
            borderRadius: 16,
            background: c.primary,
            color: c.primaryForeground,
            fontSize: 28,
            fontWeight: 700,
          }}
        >
          {"</>"}
        </div>
        <div style={{ fontSize: 36, fontWeight: 700 }}>{site.name}</div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.02, color: c.highlight }}>
          Practice coding
        </div>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.02 }}>in your browser.</div>
        <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.02 }}>Nothing to install.</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 12 }}>
          {LANGUAGE_LIST.map((lang) => (
            <div
              key={lang.id}
              style={{
                display: "flex",
                padding: "8px 16px",
                borderRadius: 999,
                background: c.card,
                color: c.muted,
                fontSize: 22,
                fontWeight: 500,
              }}
            >
              {lang.label}
            </div>
          ))}
        </div>
        <div style={{ fontSize: 26, fontWeight: 500, color: c.muted }}>{host}</div>
      </div>
    </div>,
    {
      ...ogSize,
      fonts: [
        { name: "Hellix", data: bold, weight: 700, style: "normal" },
        { name: "Hellix", data: medium, weight: 500, style: "normal" },
      ],
    },
  );
}

/** App icon: the </> mark on the brand red, used for favicon and Apple touch icon. */
export async function renderIcon(size: number, { rounded = true } = {}) {
  const bold = await readFile(join(fontsDir, "Hellix-Bold.ttf"));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: c.primary,
        color: c.primaryForeground,
        // iOS masks touch icons itself; transparent corners would render black there.
        borderRadius: rounded ? size * 0.22 : 0,
        fontFamily: "Hellix",
        fontWeight: 700,
        fontSize: size * 0.42,
        letterSpacing: -size * 0.02,
      }}
    >
      {"</>"}
    </div>,
    {
      width: size,
      height: size,
      fonts: [{ name: "Hellix", data: bold, weight: 700, style: "normal" }],
    },
  );
}
