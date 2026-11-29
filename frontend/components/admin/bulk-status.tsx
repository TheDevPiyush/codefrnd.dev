"use client";

import type { ContentBulkStatusResult, ContentStatus } from "@codefrnd/shared";
import { PencilSimpleLineIcon, RocketLaunchIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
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
import { Checkbox } from "@/components/ui/checkbox";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch } from "@/lib/api";
import { contentErrorMessage } from "@/lib/content";

export type BulkStatus = Extract<ContentStatus, "published" | "draft">;
export type BulkScope = "selected" | "all";

const ACTIONS: Record<BulkStatus, { verb: string; done: string; icon: ReactNode }> = {
  published: { verb: "Publish", done: "published", icon: <RocketLaunchIcon weight="fill" /> },
  draft: { verb: "Move to draft", done: "moved to drafts", icon: <PencilSimpleLineIcon /> },
};

/** POSTs `{ ids, status }` to `path` and reports what changed and what couldn't. */
export function useBulkStatus(path: string, noun: string, onDone: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, status }: { ids: string[]; status: BulkStatus }) =>
      apiFetch<ContentBulkStatusResult>(path, {
        method: "POST",
        body: JSON.stringify({ ids, status }),
      }),
    onSuccess: ({ done, failed }, { status }) => {
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      onDone();
      const changed = `${done} ${noun} ${ACTIONS[status].done}`;
      if (failed.length === 0) {
        toast.success(changed);
        return;
      }
      const reasons = failed
        .slice(0, 3)
        .map((f) => `${f.title}: ${f.message}`)
        .join("\n");
      const more = failed.length > 3 ? `\nand ${failed.length - 3} more` : "";
      toast.warning(`${changed}, ${failed.length} couldn't change`, {
        description: reasons + more,
        duration: 10_000,
      });
    },
    onError: (err) => toast.error(contentErrorMessage(err, "Couldn't change the status")),
  });
}

/**
 * Sticky above a list: a select-all box, the selection count, and status buttons that act on
 * the selected items, or on every item in the list when nothing is selected.
 */
export function BulkStatusBar({
  selected,
  allSelected,
  onToggleAll,
  onClear,
  statuses,
  onApply,
  pending,
  allLabel,
  summary,
  publishNote,
  extra,
}: {
  selected: number;
  allSelected: boolean;
  onToggleAll: () => void;
  onClear: () => void;
  statuses: BulkStatus[];
  onApply: (status: BulkStatus, scope: BulkScope) => void;
  pending: boolean;
  /** What "all" covers, for the confirmation, e.g. "every lesson in this course". */
  allLabel: string;
  /** Shown when nothing is selected. */
  summary: ReactNode;
  /** Added to the confirmation for publishing everything. */
  publishNote?: string;
  extra?: ReactNode;
}) {
  const [confirm, setConfirm] = useState<BulkStatus | null>(null);

  return (
    <div className="sticky top-14 z-20 -mx-4 flex min-h-14 flex-wrap items-center gap-x-3 gap-y-2 border-b bg-background/90 px-4 py-2 backdrop-blur-md sm:-mx-6 sm:px-6 md:top-0">
      <Checkbox
        checked={allSelected}
        indeterminate={selected > 0 && !allSelected}
        onCheckedChange={onToggleAll}
        aria-label={allSelected ? "Clear the selection" : "Select all"}
      />
      <div className="min-w-0 flex-1 text-sm text-muted-foreground">
        {selected > 0 ? (
          <span>
            <span className="font-medium text-foreground">{selected}</span> selected
            <button
              type="button"
              onClick={onClear}
              className="ml-2 underline hover:text-foreground"
            >
              Clear
            </button>
          </span>
        ) : (
          summary
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {statuses.map((status) => (
          <Button
            key={status}
            size="sm"
            variant={status === "published" ? "default" : "outline"}
            disabled={pending}
            onClick={() => (selected > 0 ? onApply(status, "selected") : setConfirm(status))}
          >
            {pending ? <Spinner /> : ACTIONS[status].icon}
            {ACTIONS[status].verb}
            {selected > 0 ? ` (${selected})` : " all"}
          </Button>
        ))}
        {extra}
      </div>

      <AlertDialog open={confirm !== null} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirm && `${ACTIONS[confirm].verb} ${allLabel}?`}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirm === "published"
                ? `Learners see them straight away. ${publishNote ?? ""} Anything that can't be published yet is skipped and listed.`
                : "Learners stop seeing them straight away. Their progress is kept."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (confirm) onApply(confirm, "all");
                setConfirm(null);
              }}
            >
              {confirm && ACTIONS[confirm].verb} all
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
