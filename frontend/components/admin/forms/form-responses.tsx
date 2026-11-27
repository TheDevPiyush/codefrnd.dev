"use client";

import type { AdminForm, AdminSubmission, Page } from "@codefrnd/shared";
import {
  CaretDownIcon,
  CheckIcon,
  DownloadSimpleIcon,
  EnvelopeSimpleIcon,
  EnvelopeSimpleOpenIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { FORMS_KEY } from "@/components/admin/forms/forms-list";
import { PanelTabs } from "@/components/practice/panel-tabs";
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
import { Spinner } from "@/components/ui/spinner";
import { apiFetch, apiRequest, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

type Filter = "all" | "unread" | "read";

const dateTime = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

const errorMessage = (err: unknown) =>
  err instanceof ApiError ? err.message : "Something went wrong";

const shown = (value: string | string[]) =>
  (Array.isArray(value) ? value.join(", ") : value) || "–";

export function FormResponses({ form }: { form: AdminForm }) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<AdminSubmission | null>(null);
  const [exporting, setExporting] = useState(false);
  const submissionsKey = [...FORMS_KEY, form.id, "submissions"];

  const submissions = useInfiniteQuery({
    queryKey: [...submissionsKey, filter],
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("read", filter);
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<AdminSubmission>>(`/admin/forms/${form.id}/submissions?${params}`);
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  const refreshCounts = () => {
    void queryClient.invalidateQueries({ queryKey: [...FORMS_KEY, form.id], exact: true });
    void queryClient.invalidateQueries({ queryKey: FORMS_KEY, exact: true });
  };

  // Flips rows in place instead of refetching, so a row just opened under "Unread" stays put.
  const mark = useMutation({
    mutationFn: ({ ids, read }: { ids?: string[]; read: boolean }) =>
      apiFetch<void>(`/admin/forms/${form.id}/submissions`, {
        method: "PATCH",
        body: JSON.stringify({ ids, read }),
      }),
    onSuccess: (_data, { ids, read }) => {
      queryClient.setQueriesData<InfiniteData<Page<AdminSubmission>>>(
        { queryKey: submissionsKey },
        (data) =>
          data && {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.map((item) =>
                !ids || ids.includes(item.id) ? { ...item, read } : item,
              ),
            })),
          },
      );
      refreshCounts();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/admin/forms/${form.id}/submissions/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Response deleted");
      setDeleting(null);
      void queryClient.invalidateQueries({ queryKey: submissionsKey });
      refreshCounts();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await apiRequest(`/admin/forms/${form.id}/submissions.csv`);
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `${form.slug}-responses.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  const toggle = (submission: AdminSubmission) => {
    const opening = open !== submission.id;
    setOpen(opening ? submission.id : null);
    if (opening && !submission.read) mark.mutate({ ids: [submission.id], read: true });
  };

  const items = submissions.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PanelTabs
          value={filter}
          onChange={setFilter}
          tabs={[
            { value: "all", label: `All (${form.submissions})` },
            { value: "unread", label: `Unread (${form.unread})` },
            { value: "read", label: "Read" },
          ]}
        />
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={form.unread === 0 || mark.isPending}
            onClick={() => mark.mutate({ read: true })}
          >
            <CheckIcon />
            Mark all read
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={form.submissions === 0 || exporting}
            onClick={() => void exportCsv()}
          >
            {exporting ? <Spinner /> : <DownloadSimpleIcon />}
            Export CSV
          </Button>
        </div>
      </div>

      {submissions.isPending ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : submissions.isError ? (
        <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load responses.</p>
      ) : items.length === 0 ? (
        <p className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">
          {filter === "unread"
            ? "All caught up."
            : form.status === "draft"
              ? "No responses yet. Open the form and share its link to start getting them."
              : "No responses yet."}
        </p>
      ) : (
        <ul className="overflow-hidden rounded-2xl border bg-card">
          {items.map((submission, i) => {
            const expanded = open === submission.id;
            const first = submission.answers.find((answer) => shown(answer.value) !== "–");
            return (
              <li key={submission.id} className={cn(i > 0 && "border-t")}>
                <div className="flex items-center gap-2 pr-2">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => toggle(submission)}
                    className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-left hover:bg-muted/50"
                  >
                    <span
                      aria-label={submission.read ? undefined : "Unread"}
                      className={cn(
                        "size-2 shrink-0 rounded-full",
                        submission.read ? "bg-transparent" : "bg-primary",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "block truncate",
                          submission.read ? "text-muted-foreground" : "font-semibold",
                        )}
                      >
                        {first ? shown(first.value) : "Empty response"}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {submission.user ? `@${submission.user.username}` : "Anonymous"} ·{" "}
                        {dateTime.format(new Date(submission.createdAt))}
                      </span>
                    </span>
                    <CaretDownIcon
                      className={cn(
                        "size-4 shrink-0 text-muted-foreground transition-transform",
                        expanded && "rotate-180",
                      )}
                    />
                  </button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={submission.read ? "Mark unread" : "Mark read"}
                    onClick={() => mark.mutate({ ids: [submission.id], read: !submission.read })}
                  >
                    {submission.read ? <EnvelopeSimpleIcon /> : <EnvelopeSimpleOpenIcon />}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Delete response"
                    onClick={() => setDeleting(submission)}
                  >
                    <TrashIcon />
                  </Button>
                </div>
                {expanded && (
                  <dl className="space-y-4 border-t bg-muted/30 px-4 py-4 sm:px-9">
                    {submission.answers.map((answer) => (
                      <div key={answer.fieldId} className="space-y-1">
                        <dt className="text-sm text-muted-foreground">{answer.label}</dt>
                        <dd className="break-words whitespace-pre-line">{shown(answer.value)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {submissions.hasNextPage && (
        <Button
          variant="outline"
          onClick={() => void submissions.fetchNextPage()}
          disabled={submissions.isFetchingNextPage}
        >
          {submissions.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      )}

      <AlertDialog open={deleting !== null} onOpenChange={(next) => !next && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this response?</AlertDialogTitle>
            <AlertDialogDescription>
              It&apos;s removed for good, and from future exports.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => deleting && remove.mutate(deleting.id)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
