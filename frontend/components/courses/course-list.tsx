"use client";

import { LANGUAGES, type CourseSummary, type Difficulty } from "@codefrnd/shared";
import { ArrowRightIcon, BookOpenTextIcon, ClockIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { TierBadge } from "@/components/billing/tier-badge";
import { LanguageIcon } from "@/components/language-icon";
import { ProgressBar } from "@/components/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { coursesQuery, lessonHref } from "@/lib/courses";

export const LEVELS: Record<Difficulty, string> = {
  easy: "Beginner",
  medium: "Intermediate",
  hard: "Advanced",
};

export function formatMinutes(minutes: number) {
  return minutes < 60 ? `${minutes} min` : `${Math.round((minutes / 60) * 10) / 10} h`;
}

export function CourseList() {
  const courses = useQuery(coursesQuery);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Courses</h1>
        <p className="text-muted-foreground">
          Short lessons with the editor right beside them. Each one ends with something to try.
        </p>
      </header>

      {courses.isPending && (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      )}
      {courses.isError && (
        <p className="py-12 text-center text-muted-foreground">Couldn&apos;t load courses.</p>
      )}
      {courses.data?.length === 0 && (
        <div className="flex flex-col items-center gap-2 rounded-2xl border px-6 py-16 text-center">
          <BookOpenTextIcon className="size-8 text-muted-foreground" />
          <p className="font-medium">No courses yet</p>
          <p className="text-sm text-muted-foreground">The first ones are being written.</p>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        {courses.data?.map((course, i) => (
          <CourseCard key={course.slug} course={course} index={i} />
        ))}
      </div>
    </div>
  );
}

function CourseCard({ course, index }: { course: CourseSummary; index: number }) {
  const started = course.completedCount > 0;
  const done = course.nextLesson === null;
  const href = `/app/courses/${course.slug}`;

  return (
    <article
      className="group relative flex flex-col gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-foreground/20 motion-safe:animate-in motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-center gap-2">
        <span className="flex size-10 items-center justify-center rounded-xl bg-muted">
          <LanguageIcon language={course.language} className="size-5" />
        </span>
        <div className="text-sm text-muted-foreground">
          {LANGUAGES[course.language].label} · {LEVELS[course.level]}
        </div>
        {done ? (
          <Badge className="ml-auto bg-success/10 text-success">Completed</Badge>
        ) : (
          <TierBadge tier={course.access} locked={course.locked} className="ml-auto" />
        )}
      </div>
      <div className="space-y-1.5">
        <h2 className="font-heading text-xl font-semibold">
          {/* The whole card is the link to the course; the button below goes straight to a lesson. */}
          <Link href={href} className="after:absolute after:inset-0 after:rounded-2xl">
            {course.title}
          </Link>
        </h2>
        <p className="text-sm text-muted-foreground">{course.summary}</p>
      </div>
      <div className="mt-auto space-y-3">
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{course.lessonCount} lessons</span>
          <span className="flex items-center gap-1">
            <ClockIcon className="size-3.5" />
            {formatMinutes(course.estimatedMinutes)}
          </span>
          {started && (
            <span className="ml-auto tabular-nums">
              {course.completedCount} of {course.lessonCount} done
            </span>
          )}
        </div>
        {started && <ProgressBar value={course.completedCount} max={course.lessonCount} />}
        <Button
          className="relative z-10 w-full"
          nativeButton={false}
          render={
            <Link
              href={course.nextLesson ? lessonHref(course.slug, course.nextLesson.slug) : href}
            />
          }
        >
          {done ? "Review the course" : started ? "Continue" : "Start the course"}
          <ArrowRightIcon />
        </Button>
      </div>
    </article>
  );
}
