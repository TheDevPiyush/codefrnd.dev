"use client";

import { can, type ContentStatus } from "@codefrnd/shared";
import {
  ArchiveIcon,
  ArrowCounterClockwiseIcon,
  DotsThreeIcon,
  PencilSimpleLineIcon,
  RocketLaunchIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch } from "@/lib/api";
import { contentErrorMessage } from "@/lib/content";

interface ContentItem {
  title: string;
  status: ContentStatus;
  deletedAt: string | null;
}

/** An extra menu entry: a POST under the item's path, or a link. */
export type ExtraAction = { label: string; icon: ReactNode; requires?: "content:draft" } & (
  { post: string; done: string } | { href: string }
);

/**
 * Publishing, unpublishing, archiving and the trash for one piece of content, as far as the
 * role allows. Every change comes back as the updated item, which replaces `queryKey`'s data.
 */
export function ContentActions<T extends ContentItem>({
  item,
  path,
  queryKey,
  publishBlocker,
  trashNote,
  extra = [],
}: {
  item: T;
  /** e.g. /content/problems/{id} */
  path: string;
  queryKey: readonly unknown[];
  /** Why it can't be published yet, if it can't. */
  publishBlocker?: string | null;
  /** What moving it to the trash does, for the confirmation. */
  trashNote: string;
  extra?: ExtraAction[];
}) {
  const queryClient = useQueryClient();
  const { role } = useAuth();
  const [confirmTrash, setConfirmTrash] = useState(false);

  const act = useMutation({
    mutationFn: ({
      to,
      method = "POST",
      body,
    }: {
      to: string;
      method?: string;
      body?: unknown;
      done: string;
    }) =>
      apiFetch<T>(`${path}${to}`, {
        method,
        ...(body !== undefined && { body: JSON.stringify(body) }),
      }),
    onSuccess: (updated, { done }) => {
      queryClient.setQueryData(queryKey, updated);
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      toast.success(done);
      setConfirmTrash(false);
    },
    onError: (err) => toast.error(contentErrorMessage(err, "Couldn't do that")),
  });
  const setStatus = (status: ContentStatus, done: string) =>
    act.mutate({ to: "/status", body: { status }, done });

  if (item.deletedAt !== null) {
    return can(role, "content:delete") ? (
      <Button
        variant="outline"
        disabled={act.isPending}
        onClick={() => act.mutate({ to: "/restore", done: "Restored as it was" })}
      >
        {act.isPending ? <Spinner /> : <ArrowCounterClockwiseIcon />}
        Restore
      </Button>
    ) : null;
  }

  const canPublish = can(role, "content:publish");
  const canTrash = can(role, "content:delete");
  const items = extra
    .filter((action) => !action.requires || can(role, action.requires))
    .map((action) =>
      "href" in action ? (
        <DropdownMenuItem key={action.label} render={<Link href={action.href} target="_blank" />}>
          {action.icon}
          {action.label}
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem
          key={action.label}
          onClick={() => act.mutate({ to: action.post, done: action.done })}
        >
          {action.icon}
          {action.label}
        </DropdownMenuItem>
      ),
    );
  if (canPublish && item.status !== "archived") {
    items.push(
      <DropdownMenuItem key="archive" onClick={() => setStatus("archived", "Archived")}>
        <ArchiveIcon />
        Archive
      </DropdownMenuItem>,
    );
  }
  if (canPublish && item.status === "archived") {
    items.push(
      <DropdownMenuItem key="draft" onClick={() => setStatus("draft", "Moved to drafts")}>
        <PencilSimpleLineIcon />
        Move to drafts
      </DropdownMenuItem>,
    );
  }

  return (
    <div className="flex items-center gap-2">
      {canPublish &&
        (item.status === "published" ? (
          <Button
            variant="outline"
            disabled={act.isPending}
            onClick={() => setStatus("draft", "Unpublished: back to drafts")}
          >
            Unpublish
          </Button>
        ) : (
          <Button
            disabled={act.isPending || Boolean(publishBlocker)}
            title={publishBlocker ?? undefined}
            onClick={() => setStatus("published", "Published")}
          >
            {act.isPending ? <Spinner /> : <RocketLaunchIcon weight="fill" />}
            Publish
          </Button>
        ))}
      {(items.length > 0 || canTrash) && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<Button variant="outline" size="icon" aria-label="More actions" />}
          >
            <DotsThreeIcon weight="bold" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {items}
            {canTrash && (
              <>
                {items.length > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem variant="destructive" onClick={() => setConfirmTrash(true)}>
                  <TrashIcon />
                  Move to trash
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <AlertDialog open={confirmTrash} onOpenChange={setConfirmTrash}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Move &ldquo;{item.title}&rdquo; to the trash?</AlertDialogTitle>
            <AlertDialogDescription>
              {trashNote} You can restore it from the trash.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={act.isPending}
              onClick={() => act.mutate({ to: "", method: "DELETE", done: "Moved to the trash" })}
            >
              Move to trash
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
