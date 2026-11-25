"use client";

import { can, type ContentRevisionSummary } from "@codefrnd/shared";
import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AuthorLabel } from "@/components/admin/content-badges";
import { useAuth } from "@/components/auth/auth-provider";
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
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { contentErrorMessage, revisionsQuery } from "@/lib/content";

const ACTIONS: Record<string, string> = {
  create: "Created",
  update: "Edited",
  revert: "Restored an earlier version",
  status: "Changed status",
  delete: "Moved to the trash",
  restore: "Restored from the trash",
  reorder: "Moved within the course",
};
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

/**
 * Every change to one piece of content, newest first. Restoring a revision puts its content back
 * as a new change, so nothing is ever lost; status and slug stay as they are.
 */
export function RevisionHistory({ path, canRestore }: { path: string; canRestore: boolean }) {
  const queryClient = useQueryClient();
  const { role } = useAuth();
  const revisions = useQuery(revisionsQuery(path));
  const [restoring, setRestoring] = useState<ContentRevisionSummary | null>(null);

  const restore = useMutation({
    mutationFn: (revision: ContentRevisionSummary) =>
      apiFetch(`${path}/revisions/${revision.id}/restore`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Restored. Validating…");
      setRestoring(null);
      void queryClient.invalidateQueries({ queryKey: ["content"] });
    },
    onError: (err) => toast.error(contentErrorMessage(err, "Couldn't restore that version")),
  });

  if (revisions.isPending) return <Skeleton className="h-64 rounded-2xl" />;
  if (revisions.isError) {
    return <p className="py-12 text-center text-muted-foreground">Couldn&apos;t load history.</p>;
  }

  const restorable = canRestore && can(role, "content:draft");
  return (
    <>
      <ol className="divide-y overflow-hidden rounded-2xl border">
        {revisions.data.map((revision, i) => (
          <li key={revision.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
            <div className="min-w-0 flex-1">
              <p className="font-medium">
                {ACTIONS[revision.action] ?? revision.action}
                {i === 0 && <span className="ml-2 text-xs text-muted-foreground">(current)</span>}
              </p>
              <p className="text-sm text-muted-foreground">
                <AuthorLabel author={revision.author} /> ·{" "}
                {dateFormat.format(new Date(revision.createdAt))}
              </p>
            </div>
            {restorable && i > 0 && (
              <Button variant="outline" size="sm" onClick={() => setRestoring(revision)}>
                <ArrowCounterClockwiseIcon />
                Restore
              </Button>
            )}
          </li>
        ))}
      </ol>

      <AlertDialog open={restoring !== null} onOpenChange={(open) => !open && setRestoring(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Restore this version?</AlertDialogTitle>
            <AlertDialogDescription>
              Its content replaces the current one, as a new change you can undo the same way.
              Status and slug stay as they are now.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              disabled={restore.isPending}
              onClick={() => restoring && restore.mutate(restoring)}
            >
              Restore
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
