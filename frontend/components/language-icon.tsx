import type { LanguageId } from "@codefrnd/shared";
import {
  siC,
  siCplusplus,
  siGo,
  siJavascript,
  siOpenjdk,
  siPython,
  siRust,
  siTypescript,
  type SimpleIcon,
} from "simple-icons";
import { cn } from "@/lib/utils";

/** Brand marks from Simple Icons (CC0). Java uses the OpenJDK mark. */
const ICONS: Record<LanguageId, SimpleIcon> = {
  python: siPython,
  javascript: siJavascript,
  typescript: siTypescript,
  c: siC,
  cpp: siCplusplus,
  java: siOpenjdk,
  go: siGo,
  rust: siRust,
};

/**
 * Monochrome language logo. Uses `currentColor`, so it follows the surrounding text color and
 * works in both themes. Decorative by default; pass `title` to make it announce itself.
 */
export function LanguageIcon({
  language,
  title,
  className,
}: {
  language: LanguageId;
  title?: string;
  className?: string;
}) {
  const icon = ICONS[language];
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("size-5 shrink-0", className)}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path d={icon.path} />
    </svg>
  );
}
