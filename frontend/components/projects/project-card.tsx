import { LANGUAGES, type ProjectSummary } from "@codefrnd/shared";
import Link from "next/link";
import type { ReactNode } from "react";
import { LanguageIcon } from "@/components/language-icon";
import { timeAgo } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The whole card opens the project; `menu` sits above the link so it stays clickable. */
export function ProjectCard({
  project,
  badge,
  menu,
  className,
}: {
  project: ProjectSummary;
  badge?: string;
  menu?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "group relative flex flex-col gap-4 rounded-3xl border bg-card p-5 transition-[border-color,translate,box-shadow] duration-200 hover:border-ring motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground transition-colors group-hover:text-highlight">
          <LanguageIcon language={project.language} className="size-6" />
        </div>
        {badge && (
          <span className="rounded-full bg-highlight/10 px-2.5 py-0.5 text-xs font-medium text-highlight">
            {badge}
          </span>
        )}
        {menu && <div className="relative z-10">{menu}</div>}
      </div>
      <div className="min-w-0">
        <Link
          href={`/app/projects/${project.id}`}
          className="block truncate font-heading text-lg font-semibold after:absolute after:inset-0 after:rounded-3xl"
        >
          {project.name}
        </Link>
        <p className="text-sm text-muted-foreground">
          {project.language === "web" ? "Web" : LANGUAGES[project.language].label} · edited{" "}
          {timeAgo(project.updatedAt)}
        </p>
      </div>
    </div>
  );
}
