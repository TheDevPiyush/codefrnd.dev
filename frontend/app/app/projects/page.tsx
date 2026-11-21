"use client";

import { LANGUAGES, type ProjectSummary } from "@codefrnd/shared";
import { DotsThreeIcon, PlusIcon, TrashIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { LanguageIcon } from "@/components/language-icon";
import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { timeAgo } from "@/lib/format";

export default function ProjectsPage() {
  const queryClient = useQueryClient();
  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => apiFetch<ProjectSummary[]>("/projects"),
  });
  const [toDelete, setToDelete] = useState<ProjectSummary | null>(null);

  const remove = useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/projects/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Project deleted");
      void queryClient.invalidateQueries({ queryKey: ["projects"] });
    },
    onError: () => toast.error("Couldn't delete the project"),
    onSettled: () => setToDelete(null),
  });

  const newProjectButton = (
    <Button>
      <PlusIcon />
      New project
    </Button>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">Write, run and save code in any of our languages.</p>
        </div>
        <NewProjectDialog trigger={newProjectButton} />
      </div>

      {projects.isPending && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-32 rounded-3xl" />
          ))}
        </div>
      )}

      {projects.isError && (
        <p className="text-muted-foreground">Couldn&apos;t load your projects.</p>
      )}

      {projects.data?.length === 0 && (
        <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed px-6 py-16 text-center">
          <p className="font-heading text-lg font-semibold">No projects yet</p>
          <p className="max-w-sm text-muted-foreground">
            Create one to get a ready-to-run starter file in the language you pick.
          </p>
          <NewProjectDialog trigger={newProjectButton} />
        </div>
      )}

      {projects.data && projects.data.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.data.map((project) => (
            <li
              key={project.id}
              className="relative flex flex-col gap-4 rounded-3xl border bg-card p-5 transition-colors hover:border-ring"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                  <LanguageIcon language={project.language} className="size-6" />
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Project actions"
                        className="relative z-10"
                      />
                    }
                  >
                    <DotsThreeIcon weight="bold" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem variant="destructive" onClick={() => setToDelete(project)}>
                      <TrashIcon />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="min-w-0">
                <Link
                  href={`/app/projects/${project.id}`}
                  className="block truncate font-heading text-lg font-semibold after:absolute after:inset-0"
                >
                  {project.name}
                </Link>
                <p className="text-sm text-muted-foreground">
                  {LANGUAGES[project.language].label} · edited {timeAgo(project.updatedAt)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AlertDialog open={toDelete !== null} onOpenChange={(open) => !open && setToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{toDelete?.name}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              All of its files will be deleted. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => toDelete && remove.mutate(toDelete.id)}
            >
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
