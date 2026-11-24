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
  const [bold, medium, logoMark] = await Promise.all([
    readFile(join(fontsDir, "Hellix-Bold.ttf")),
    readFile(join(fontsDir, "Hellix-Medium.ttf")),
    logoMarkDataUrl(),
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
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img> */}
        <img src={logoMark} alt="" width={56} height={56} style={{ borderRadius: 16 }} />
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

/** App icon: the logo mark, used for the favicon and Apple touch icon. */
export async function renderIcon(size: number, { rounded = true } = {}) {
  return new ImageResponse(
    // iOS masks touch icons itself; transparent corners would render black there.
    // eslint-disable-next-line @next/next/no-img-element -- ImageResponse renders plain <img>
    <img
      src={await logoMarkDataUrl()}
      alt=""
      width={size}
      height={size}
      style={{ borderRadius: rounded ? size * 0.22 : 0 }}
    />,
    { width: size, height: size },
  );
}

async function logoMarkDataUrl() {
  const png = await readFile(join(process.cwd(), "public/logo-mark.png"));
  return `data:image/png;base64,${png.toString("base64")}`;
}
