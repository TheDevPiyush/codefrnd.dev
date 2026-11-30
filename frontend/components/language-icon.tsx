import type { ProjectLanguage, WebTemplateId } from "@codefrnd/shared";
import {
  siC,
  siCplusplus,
  siHtml5,
  siJavascript,
  siOpenjdk,
  siPython,
  siReact,
  siSqlite,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";

/**
 * Brand marks from Simple Icons (CC0). Java uses the OpenJDK mark, SQL the SQLite mark (the engine
 * it runs on), web projects the HTML5 mark or their template's.
 */
const ICONS: Record<ProjectLanguage, SimpleIcon> = {
  python: siPython,
  javascript: siJavascript,
  typescript: siTypescript,
  c: siC,
  cpp: siCplusplus,
  java: siOpenjdk,
  sql: siSqlite,
  web: siHtml5,
};

const TEMPLATE_ICONS: Record<WebTemplateId, SimpleIcon> = {
  vanilla: siHtml5,
  react: siReact,
  "react-ts": siReact,
};

const BRAND_COLORS: Record<ProjectLanguage | WebTemplateId, string> = {
  python: "text-brand-python",
  javascript: "text-brand-javascript",
  typescript: "text-brand-typescript",
  c: "text-brand-c",
  cpp: "text-brand-cpp",
  java: "text-brand-java",
  sql: "text-brand-sql",
  web: "text-brand-html",
  vanilla: "text-brand-html",
  react: "text-brand-react",
  "react-ts": "text-brand-react",
};

/** The text colour class of a language's brand, for tinting things around its logo. */
export function brandColorClass(language: ProjectLanguage, template?: WebTemplateId) {
  return BRAND_COLORS[template ?? language];
}

// Line-drawn marks look faint next to the solid ones; a stroke evens out their weight.
const STROKE = new Map<SimpleIcon, number>([
  [siReact, 0.6],
  [siOpenjdk, 0.4],
]);

/**
 * Language logo. Uses `currentColor`, so it follows the surrounding text color, or its brand
 * colour with `brand`; works in both themes. Decorative by default; pass `title` to make it
 * announce itself.
 */
export function LanguageIcon({
  language,
  template,
  brand,
  title,
  className,
}: {
  language: ProjectLanguage;
  template?: WebTemplateId;
  /** Show the logo in its brand colour instead of the surrounding text colour. */
  brand?: boolean;
  title?: string;
  className?: string;
}) {
  const icon = template ? TEMPLATE_ICONS[template] : ICONS[language];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth={STROKE.get(icon) ?? 0}
      strokeLinejoin="round"
      className={cn("size-5 shrink-0", brand && BRAND_COLORS[template ?? language], className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path d={icon.path} />
    </svg>
  );
}
