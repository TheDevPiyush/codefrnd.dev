"use client";

import { can, type ContentProblem, type ContentStatus } from "@codefrnd/shared";
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowSquareOutIcon,
  ArchiveIcon,
  ArrowsClockwiseIcon,
  DotsThreeIcon,
  PencilSimpleLineIcon,
  RocketLaunchIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { StatusBadge, ValidationBadge } from "@/components/admin/content-badges";
import { ProblemAnalyticsPanel } from "@/components/admin/problems/problem-analytics";
import { ProblemForm } from "@/components/admin/problems/problem-form";
import { ValidationPanel } from "@/components/admin/problems/validation-panel";
import { RevisionHistory } from "@/components/admin/revision-history";
import { useAuth } from "@/components/auth/auth-provider";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { DIFFICULTIES, KIND_LABELS, TONE_TEXT } from "@/components/practice/verdict";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch, ApiError } from "@/lib/api";
import { contentErrorMessage, contentProblemQuery } from "@/lib/content";

type Tab = "edit" | "validation" | "analytics" | "history";

function BackLink() {
  return (
    <Button
      variant="ghost"
      size="sm"
      nativeButton={false}
      render={<Link href="/app/admin/problems" />}
    >
      <ArrowLeftIcon />
      Problems
    </Button>
  );
}

export function NewProblem() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <BackLink />
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">New problem</h1>
        <p className="text-muted-foreground">
          It starts as a draft. Once its solutions pass every test, it can be published.
        </p>
      </div>
      <ProblemForm problem={null} />
    </div>
  );
}

export function ProblemAdmin({ id }: { id: string }) {
  const problem = useQuery(contentProblemQuery(id));
  const [tab, setTab] = useState<Tab>("edit");

  if (problem.isPending) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-96" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }
  if (problem.isError) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <BackLink />
        <p className="py-12 text-center text-muted-foreground">
          {problem.error instanceof ApiError && problem.error.status === 404
            ? "This problem doesn't exist."
            : "Couldn't load this problem."}
        </p>
      </div>
    );
  }

  const data = problem.data;
  const deleted = data.deletedAt !== null;
  const difficulty = DIFFICULTIES[data.difficulty];

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <BackLink />
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight">{data.title}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
            <span className="font-mono">{data.slug}</span>
            <span>{KIND_LABELS[data.kind]}</span>
            <span className={TONE_TEXT[difficulty.tone]}>{difficulty.label}</span>
            <span>v{data.version}</span>
            <StatusBadge status={data.status} deleted={deleted} />
            <ValidationBadge validation={data.validation} />
          </div>
        </div>
        <ProblemActions problem={data} />
      </header>

      {deleted && (
        <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
          This problem is in the trash: learners can&apos;t see it and it can&apos;t be edited.
          Restore it to work on it again.
        </p>
      )}

      <PanelTabs
        value={tab}
        onChange={setTab}
        className="border-b"
        tabs={[
          { value: "edit", label: "Edit" },
          {
            value: "validation",
            label: (
              <>
                Validation
                {data.validation === "failed" && (
                  <span className="size-1.5 rounded-full bg-destructive" aria-label="failing" />
                )}
              </>
            ),
          },
          { value: "analytics", label: "Analytics" },
          { value: "history", label: "History" },
        ]}
      />

      {tab === "edit" && <ProblemForm problem={data} readOnly={deleted} />}
      {tab === "validation" && <ValidationPanel problem={data} />}
      {tab === "analytics" && <ProblemAnalyticsPanel id={data.id} />}
      {tab === "history" && (
        <RevisionHistory path={`/content/problems/${data.id}`} canRestore={!deleted} />
      )}
    </div>
  );
}

/** Publishing, unpublishing, archiving, validating and the trash, as far as the role allows. */
function ProblemActions({ problem }: { problem: ContentProblem }) {
  const queryClient = useQueryClient();
  const { role } = useAuth();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const deleted = problem.deletedAt !== null;
  const base = `/content/problems/${problem.id}`;

  const act = useMutation({
    mutationFn: ({
      path,
      method = "POST",
      body,
    }: {
      path: string;
      method?: string;
      body?: unknown;
      done: string;
    }) =>
      apiFetch<ContentProblem>(`${base}${path}`, {
        method,
        ...(body !== undefined && { body: JSON.stringify(body) }),
      }),
    onSuccess: (updated, { done }) => {
      queryClient.setQueryData(contentProblemQuery(problem.id).queryKey, updated);
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      toast.success(done);
      setConfirmDelete(false);
    },
    onError: (err) => toast.error(contentErrorMessage(err, "Couldn't do that")),
  });
  const setStatus = (status: ContentStatus, done: string) =>
    act.mutate({ path: "/status", body: { status }, done });

  if (deleted) {
    return can(role, "content:delete") ? (
      <Button
        variant="outline"
        disabled={act.isPending}
        onClick={() => act.mutate({ path: "/restore", done: "Restored as it was" })}
      >
        {act.isPending ? <Spinner /> : <ArrowCounterClockwiseIcon />}
        Restore
      </Button>
    ) : null;
  }

  const canPublish = can(role, "content:publish");
  const publishable = problem.validation === "passed";
  const menuItems: ReactNode[] = [];
  if (can(role, "content:draft")) {
    menuItems.push(
      <DropdownMenuItem
        key="validate"
        onClick={() => act.mutate({ path: "/validate", done: "Validating…" })}
      >
        <ArrowsClockwiseIcon />
        Run validation again
      </DropdownMenuItem>,
    );
  }
  if (canPublish && problem.status !== "archived") {
    menuItems.push(
      <DropdownMenuItem key="archive" onClick={() => setStatus("archived", "Archived")}>
        <ArchiveIcon />
        Archive
      </DropdownMenuItem>,
    );
  }
  if (canPublish && problem.status === "archived") {
    menuItems.push(
      <DropdownMenuItem key="draft" onClick={() => setStatus("draft", "Moved to drafts")}>
        <PencilSimpleLineIcon />
        Move to drafts
      </DropdownMenuItem>,
    );
  }
  if (problem.status === "published" && problem.kind !== "exercise") {
    menuItems.push(
      <DropdownMenuItem
        key="open"
        render={<Link href={`/app/practice/${problem.slug}`} target="_blank" />}
      >
        <ArrowSquareOutIcon />
        Open in Practice
      </DropdownMenuItem>,
    );
  }

  return (
    <div className="flex items-center gap-2">
      {canPublish &&
        (problem.status === "published" ? (
          <Button
            variant="outline"
            disabled={act.isPending}
            onClick={() => setStatus("draft", "Unpublished: back to drafts")}
          >
            Unpublish
          </Button>
        ) : (
          <Button
            disabled={act.isPending || !publishable}
            title={publishable ? undefined : "Publishing waits for validation to pass"}
            onClick={() => setStatus("published", "Published")}
          >
            {act.isPending ? <Spinner /> : <RocketLaunchIcon weight="fill" />}
            Publish
          </Button>
        ))}
      {(menuItems.length > 0 || can(role, "content:delete")) && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="icon" aria-label="More actions" />}
          >
            <DotsThreeIcon weight="bold" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {menuItems}
            {can(role, "content:delete") && (
              <>
                {menuItems.length > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem variant="destructive" onClick={() => setConfirmDelete(true)}>
                  <TrashIcon />
                  Move to trash
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move &ldquo;{problem.title}&rdquo; to the trash?</AlertDialogTitle>
            <AlertDialogDescription>
              Learners stop seeing it right away. Their submissions and progress are kept, and you
              can restore it from the trash.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={act.isPending}
              onClick={() => act.mutate({ path: "", method: "DELETE", done: "Moved to the trash" })}
            >
              Move to trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
