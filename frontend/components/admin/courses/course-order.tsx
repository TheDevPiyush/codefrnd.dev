"use client";

import { can, LANGUAGES, type ContentCourseSummary, type Difficulty } from "@codefrnd/shared";
import { DotsSixVerticalIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { ALL } from "@/components/admin/content-list";
import { useAuth } from "@/components/auth/auth-provider";
import { FreeBadge, TierBadge } from "@/components/billing/tier-badge";
import { LEVEL_TABS, LEVELS } from "@/components/courses/course-list";
import { LanguageIcon } from "@/components/language-icon";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { contentErrorMessage, courseOrderQuery } from "@/lib/content";
import { cn } from "@/lib/utils";

/**
 * The published courses, one level at a time, in the order learners see them under that level's
 * tab. Drag a course by its handle (or focus the handle and use the arrow keys) to move it; the
 * new order saves at once.
 */
export function PublishedCourses({ query, source }: { query: string; source: string }) {
  const courses = useQuery(courseOrderQuery);
  const { role } = useAuth();
  const [level, setLevel] = useState<Difficulty>("easy");

  if (courses.isPending) return <Skeleton className="h-64 rounded-2xl" />;
  if (courses.isError) {
    return (
      <p className="py-12 text-center text-muted-foreground">Couldn&apos;t load the courses.</p>
    );
  }

  const search = query.toLowerCase();
  const published = courses.data.filter(
    (c) =>
      c.status === "published" &&
      (source === ALL || c.source === source) &&
      (!search || c.title.toLowerCase().includes(search)),
  );
  const inLevel = published.filter((c) => c.level === level);

  return (
    <div className="space-y-3">
      <PanelTabs
        value={level}
        onChange={setLevel}
        tabs={LEVEL_TABS.map(({ level: value, icon: Icon }) => ({
          value,
          label: (
            <>
              <Icon weight="duotone" className="size-4" />
              {LEVELS[value]}
              <span className="rounded-full bg-foreground/10 px-1.5 text-xs tabular-nums">
                {published.filter((c) => c.level === value).length}
              </span>
            </>
          ),
        }))}
      />
      <OrderList
        // Another level, search or a newly published course starts the list's order afresh.
        key={`${level}:${inLevel.map((c) => c.id).join()}`}
        level={level}
        courses={inLevel}
        editable={can(role, "content:draft")}
      />
    </div>
  );
}

function OrderList({
  level,
  courses,
  editable,
}: {
  level: Difficulty;
  courses: ContentCourseSummary[];
  editable: boolean;
}) {
  const queryClient = useQueryClient();
  const [order, setOrder] = useState(() => courses.map((c) => c.id));
  const [dragging, setDragging] = useState<string | null>(null);
  const shown = order.flatMap((id) => courses.find((c) => c.id === id) ?? []);

  const save = useMutation({
    mutationFn: (next: string[]) =>
      apiFetch<ContentCourseSummary[]>("/content/courses/order", {
        method: "PUT",
        body: JSON.stringify({ courses: next }),
      }),
    onSuccess: (updated) => {
      queryClient.setQueryData(courseOrderQuery.queryKey, updated);
      toast.success("Order saved");
    },
    onError: (err) => {
      setOrder(courses.map((c) => c.id));
      toast.error(contentErrorMessage(err, "Couldn't save the order"));
    },
  });

  const commit = (next: string[]) => {
    if (next.join() !== courses.map((c) => c.id).join()) save.mutate(next);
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

  if (shown.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
        No published {LEVELS[level].toLowerCase()} courses match.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {editable && shown.length > 1 && (
        <p className="text-sm text-muted-foreground">
          Learners see these in this order. Drag a course by its handle to move it.
        </p>
      )}
      <ol className={cn("overflow-hidden rounded-2xl border", save.isPending && "opacity-70")}>
        {shown.map((course, i) => (
          <li
            key={course.id}
            draggable={editable}
            onDragStart={(e) => {
              setDragging(course.id);
              e.dataTransfer.effectAllowed = "move";
            }}
            onDragOver={(e) => {
              if (!dragging) return;
              e.preventDefault();
              if (dragging !== course.id) moveTo(dragging, i);
            }}
            onDragEnd={() => {
              setDragging(null);
              commit(order);
            }}
            className={cn(
              "flex items-center gap-3 px-2 py-3 pr-4",
              i > 0 && "border-t",
              dragging === course.id && "bg-muted/50 opacity-50",
            )}
          >
            {editable ? (
              <button
                type="button"
                aria-label={`Move ${course.title}: drag, or use the arrow keys`}
                className="cursor-grab rounded-lg p-1.5 text-muted-foreground hover:bg-muted active:cursor-grabbing"
                onKeyDown={(e) => onHandleKey(e, course.id, i)}
              >
                <DotsSixVerticalIcon weight="bold" className="size-4" />
              </button>
            ) : (
              <span className="w-7" />
            )}
            <span className="w-5 text-sm text-muted-foreground tabular-nums">{i + 1}</span>
            <LanguageIcon language={course.language} brand className="size-6" />
            <div className="min-w-0 flex-1">
              <Link
                href={`/app/admin/courses/${course.id}`}
                className="block truncate font-medium hover:underline"
              >
                {course.title}
              </Link>
              <p className="truncate text-xs text-muted-foreground">
                <span className="font-mono">{course.slug}</span> ·{" "}
                {LANGUAGES[course.language].label} · {course.lessonCount} lessons
              </p>
            </div>
            {course.access === "free" ? <FreeBadge /> : <TierBadge tier={course.access} />}
          </li>
        ))}
      </ol>
    </div>
  );
}
