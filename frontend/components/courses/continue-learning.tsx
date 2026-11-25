"use client";

import { LANGUAGES } from "@codefrnd/shared";
import { ArrowRightIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { LEVELS } from "@/components/courses/course-list";
import { LanguageIcon } from "@/components/language-icon";
import { ProgressBar } from "@/components/progress-bar";
import { Button } from "@/components/ui/button";
import { coursesQuery, lessonHref } from "@/lib/courses";

/**
 * The course the learner studied most recently, at its next lesson. Before they start one, the
 * first course in the catalog; nothing once every course is done.
 */
export function ContinueLearning() {
  const courses = useQuery(coursesQuery);
  const open = courses.data?.filter((c) => c.nextLesson !== null) ?? [];
  const recent = open
    .filter((c) => c.lastStudiedAt !== null)
    .sort((a, b) => (b.lastStudiedAt ?? "").localeCompare(a.lastStudiedAt ?? ""))[0];
  const course = recent ?? open.find((c) => c.completedCount === 0);
  if (!course?.nextLesson) return null;

  const started = course.completedCount > 0;
  return (
    <section aria-labelledby="home-learn" className="space-y-4">
      <h2 id="home-learn" className="font-heading text-xl font-semibold">
        {started ? "Continue learning" : "Start learning"}
      </h2>
      <div className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-muted">
          <LanguageIcon language={course.language} className="size-6" />
        </span>
        <div className="min-w-0 flex-1 space-y-2">
          <div>
            <p className="text-sm text-muted-foreground">
              {LANGUAGES[course.language].label} · {LEVELS[course.level]}
            </p>
            <p className="truncate font-heading text-lg font-semibold">{course.title}</p>
          </div>
          <p className="truncate text-sm">
            <span className="text-muted-foreground">{started ? "Up next:" : "Start with:"}</span>{" "}
            <span className="font-medium">{course.nextLesson.title}</span>
          </p>
          {started && (
            <div className="flex items-center gap-3">
              <ProgressBar
                value={course.completedCount}
                max={course.lessonCount}
                className="flex-1"
              />
              <span className="text-xs text-muted-foreground tabular-nums">
                {course.completedCount} / {course.lessonCount}
              </span>
            </div>
          )}
        </div>
        <Button
          nativeButton={false}
          render={<Link href={lessonHref(course.slug, course.nextLesson.slug)} />}
        >
          {started ? "Continue" : "Start the course"}
          <ArrowRightIcon />
        </Button>
      </div>
    </section>
  );
}
