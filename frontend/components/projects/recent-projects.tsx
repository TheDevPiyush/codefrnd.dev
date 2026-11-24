"use client";

import { ArrowRightIcon, FoldersIcon, PlusIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import { ProjectCard } from "@/components/projects/project-card";
import { Skeleton } from "@/components/ui/skeleton";
import { projectsQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const tile =
  "group relative flex min-h-36 flex-col justify-between gap-4 rounded-3xl border p-5 text-left transition-[border-color,translate,box-shadow,background-color] duration-200 hover:border-ring motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md";
const enter =
  "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:duration-500 motion-safe:fill-mode-backwards";

/** The two most recently edited projects, then a way into the full list. */
export function RecentProjects() {
  const projects = useQuery(projectsQuery);

  if (projects.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-36 rounded-3xl" />
        ))}
      </div>
    );
  }
  if (projects.isError) {
    return <p className="text-muted-foreground">Couldn&apos;t load your projects.</p>;
  }

  const recent = projects.data.slice(0, 2);
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {recent.map((project, i) => (
        <ProjectCard
          key={project.id}
          project={project}
          badge={i === 0 ? "Last edited" : undefined}
          className={cn("min-h-36 justify-between", enter, i === 1 && "[animation-delay:80ms]")}
        />
      ))}

      {recent.length < 2 && (
        <NewProjectDialog
          trigger={
            <button
              type="button"
              className={cn(tile, enter, "border-dashed hover:bg-muted/50")}
              style={{ animationDelay: `${recent.length * 80}ms` }}
            >
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground transition-colors group-hover:text-highlight">
                <PlusIcon className="size-6" />
              </span>
              <span>
                <span className="block font-heading text-lg font-semibold">
                  {recent.length === 0 ? "Start your first project" : "New project"}
                </span>
                <span className="text-sm text-muted-foreground">
                  A ready-to-run starter in any language.
                </span>
              </span>
            </button>
          }
        />
      )}

      <Link
        href="/app/projects"
        className={cn(tile, enter, "bg-muted/40 hover:bg-muted")}
        style={{ animationDelay: "160ms" }}
      >
        <span className="flex size-11 items-center justify-center rounded-xl bg-background text-muted-foreground transition-colors group-hover:text-highlight">
          <FoldersIcon className="size-6" />
        </span>
        <span className="flex items-end justify-between gap-3">
          <span>
            <span className="block font-heading text-lg font-semibold">View all projects</span>
            <span className="text-sm text-muted-foreground">
              {projects.data.length} {projects.data.length === 1 ? "project" : "projects"}
            </span>
          </span>
          <ArrowRightIcon className="size-5 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:text-foreground" />
        </span>
      </Link>
    </div>
  );
}
