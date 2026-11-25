"use client";

import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { courseAnalyticsQuery } from "@/lib/content";

const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** How many learners started and finished the course, and where they stop. */
export function CourseAnalyticsPanel({ id }: { id: string }) {
  const analytics = useQuery(courseAnalyticsQuery(id));

  if (analytics.isPending) return <Skeleton className="h-80 rounded-2xl" />;
  if (analytics.isError) {
    return <p className="py-12 text-center text-muted-foreground">Couldn&apos;t load analytics.</p>;
  }
  const { learners, finished, lessons } = analytics.data;
  if (learners === 0) {
    return (
      <p className="rounded-2xl border px-6 py-16 text-center text-muted-foreground">
        Nobody has completed a lesson yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Learners started", value: learners },
          { label: "Finished it", value: finished },
          { label: "Finish rate", value: `${percent(finished, learners)}%` },
        ].map((stat) => (
          <div key={stat.label} className="space-y-1 rounded-2xl border bg-card p-4">
            <p className="text-sm text-muted-foreground">{stat.label}</p>
            <p className="font-heading text-2xl font-bold tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      <section className="space-y-4 rounded-2xl border bg-card p-5">
        <div className="space-y-0.5">
          <h2 className="font-heading font-semibold">Completions by lesson</h2>
          <p className="text-sm text-muted-foreground">
            Out of the learners who started. A sharp drop shows where people stop.
          </p>
        </div>
        <ol className="space-y-2.5">
          {lessons.map((lesson, i) => (
            <li
              key={lesson.id}
              className="grid grid-cols-[1.5rem_minmax(0,12rem)_1fr_4.5rem] items-center gap-3 text-sm"
            >
              <span className="text-muted-foreground tabular-nums">{i + 1}</span>
              <span className="truncate">{lesson.title}</span>
              <span className="h-2 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full bg-highlight"
                  style={{ width: `${percent(lesson.completed, learners)}%` }}
                />
              </span>
              <span className="text-right tabular-nums">
                {lesson.completed}
                <span className="ml-1 text-xs text-muted-foreground">
                  {percent(lesson.completed, learners)}%
                </span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
