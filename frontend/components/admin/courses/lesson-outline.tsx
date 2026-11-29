"use client";

import { can, type ContentCourse } from "@codefrnd/shared";
import { CodeIcon, DotsSixVerticalIcon, PlusIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { BulkStatusBar, useBulkStatus } from "@/components/admin/bulk-status";
import { StatusBadge } from "@/components/admin/content-badges";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { apiFetch } from "@/lib/api";
import { contentCourseQuery, contentErrorMessage } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * The course's lessons in order, grouped by section the way learners see them. Drag a lesson by
 * its handle (or focus the handle and use the arrow keys) to move it; the new order saves at once.
 */
export function LessonOutline({ course }: { course: ContentCourse }) {
  const queryClient = useQueryClient();
  const { role } = useAuth();
  const live = course.lessons.filter((l) => l.deletedAt === null);
  const trashed = course.lessons.filter((l) => l.deletedAt !== null);
  const editable = course.deletedAt === null && can(role, "content:draft");
  const canPublish = course.deletedAt === null && can(role, "content:publish");
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const bulk = useBulkStatus(`/content/courses/${course.id}/lessons/status`, "lessons", () =>
    setSelected(new Set()),
  );
  const [order, setOrder] = useState(() => live.map((l) => l.id));
  const [dragging, setDragging] = useState<string | null>(null);
  const lessons = order.flatMap((id) => live.find((l) => l.id === id) ?? []);

  const save = useMutation({
    mutationFn: (next: string[]) =>
      apiFetch<ContentCourse>(`/content/courses/${course.id}/lessons/order`, {
        method: "PUT",
        body: JSON.stringify({ lessons: next }),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(contentCourseQuery(course.id).queryKey, updated);
      toast.success("Order saved");
    },
    onError: (err) => {
      setOrder(live.map((l) => l.id));
      toast.error(contentErrorMessage(err, "Couldn't save the order"));
    },
  });

  const commit = (next: string[]) => {
    if (next.join() !== live.map((l) => l.id).join()) save.mutate(next);
  };
  const moveTo = (id: string, index: number) =>
    setOrder((prev) => {
      const next = prev.filter((other) => other !== id);
      next.splice(index, 0, id);
      return next;
    });
  const onHandleKey = (event: KeyboardEvent, id: string, index: number) => {
    const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    const target = index + by;
    if (!by || target < 0 || target >= order.length) return;
    event.preventDefault();
    const next = order.filter((other) => other !== id);
    next.splice(target, 0, id);
    setOrder(next);
    commit(next);
  };

  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const summary =
    live.length === 0
      ? "No lessons yet."
      : `${live.length} lesson${live.length === 1 ? "" : "s"}. Learners see the published ones, in this order.`;
  const addLesson = editable && (
    <Button
      size="sm"
      variant="outline"
      nativeButton={false}
      render={<Link href={`/app/admin/courses/${course.id}/lessons/new`} />}
    >
      <PlusIcon weight="bold" />
      Add lesson
    </Button>
  );

  return (
    <div className="space-y-4">
      {canPublish && live.length > 0 ? (
        <BulkStatusBar
          selected={selected.size}
          allSelected={selected.size === live.length}
          onToggleAll={() =>
            setSelected(selected.size === live.length ? new Set() : new Set(live.map((l) => l.id)))
          }
          onClear={() => setSelected(new Set())}
          statuses={["published", "draft"]}
          onApply={(status, scope) =>
            bulk.mutate({ status, ids: scope === "all" ? live.map((l) => l.id) : [...selected] })
          }
          pending={bulk.isPending}
          allLabel={`all ${live.length} lessons of this course`}
          summary={summary}
          publishNote="Exercises that are still drafts are published with their lessons."
          extra={addLesson}
        />
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">{summary}</p>
          {addLesson}
        </div>
      )}

      {lessons.length > 0 && (
        <ol className={cn("overflow-hidden rounded-2xl border", save.isPending && "opacity-70")}>
          {lessons.map((lesson, i) => {
            const startsSection = lessons[i - 1]?.section !== lesson.section;
            return (
              <li
                key={lesson.id}
                draggable={editable}
                onDragStart={(e) => {
                  setDragging(lesson.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(e) => {
                  if (!dragging) return;
                  e.preventDefault();
                  if (dragging !== lesson.id) moveTo(dragging, i);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  commit(order);
                }}
                className={cn(i > 0 && "border-t", dragging === lesson.id && "opacity-50")}
              >
                {startsSection && (
                  <p className="bg-muted/40 px-4 pt-3 pb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">
                    {lesson.section}
                  </p>
                )}
                <div className="flex items-center gap-3 px-2 py-2.5 pr-4">
                  {canPublish && (
                    <Checkbox
                      className="ml-2"
                      checked={selected.has(lesson.id)}
                      onCheckedChange={() => toggle(lesson.id)}
                      aria-label={`Select ${lesson.title}`}
                    />
                  )}
                  {editable ? (
                    <button
                      type="button"
                      aria-label={`Move ${lesson.title}: drag, or use the arrow keys`}
                      className="cursor-grab rounded-lg p-1.5 text-muted-foreground hover:bg-muted active:cursor-grabbing"
                      onKeyDown={(e) => onHandleKey(e, lesson.id, i)}
                    >
                      <DotsSixVerticalIcon weight="bold" className="size-4" />
                    </button>
                  ) : (
                    <span className="w-7" />
                  )}
                  <span className="w-6 text-sm text-muted-foreground tabular-nums">{i + 1}</span>
                  <Link
                    href={`/app/admin/courses/${course.id}/lessons/${lesson.id}`}
                    className="min-w-0 flex-1 truncate font-medium hover:underline"
                  >
                    {lesson.title}
                  </Link>
                  {lesson.exercise && (
                    <span className="hidden items-center gap-1 font-mono text-xs text-muted-foreground sm:flex">
                      <CodeIcon className="size-3.5" />
                      {lesson.exercise}
                    </span>
                  )}
                  <StatusBadge status={lesson.status} deleted={false} />
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {trashed.length > 0 && (
        <details className="rounded-2xl border px-4 py-3">
          <summary className="cursor-pointer text-sm text-muted-foreground">
            {trashed.length} in the trash
          </summary>
          <ul className="mt-2 space-y-1">
            {trashed.map((lesson) => (
              <li key={lesson.id}>
                <Link
                  href={`/app/admin/courses/${course.id}/lessons/${lesson.id}`}
                  className="text-sm hover:underline"
                >
                  {lesson.title}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
