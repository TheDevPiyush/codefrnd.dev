"use client";

import { LANGUAGES, type CourseOutline as Outline } from "@codefrnd/shared";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CodeIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { formatMinutes, LEVELS } from "@/components/learn/course-list";
import { LanguageIcon } from "@/components/language-icon";
import { Markdown } from "@/components/markdown";
import { ProgressBar } from "@/components/progress-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { courseQuery, lessonHref } from "@/lib/learn";
import { cn } from "@/lib/utils";

export function CourseOutline({ slug }: { slug: string }) {
  const course = useQuery(courseQuery(slug));

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/app/learn" />}>
        <ArrowLeftIcon />
        All courses
      </Button>

      {course.isPending && (
        <div className="space-y-4">
          <Skeleton className="h-9 w-72" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      )}
      {course.isError && (
        <p className="py-12 text-center text-muted-foreground">
          {course.error instanceof ApiError && course.error.status === 404
            ? "This course isn't available."
            : "Couldn't load this course."}
        </p>
      )}
      {course.data && <OutlineBody course={course.data} />}
    </div>
  );
}

function OutlineBody({ course }: { course: Outline }) {
  const started = course.completedCount > 0;
  const lessons = course.sections.flatMap((s) => s.lessons);
  const next = lessons.find((l) => l.slug === course.nextLesson);
  const numbers = new Map(lessons.map((lesson, i) => [lesson.slug, i + 1]));

  return (
    <>
      <header className="space-y-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <LanguageIcon language={course.language} className="size-4" />
          {LANGUAGES[course.language].label} · {LEVELS[course.level]} · {course.lessonCount} lessons
          · {formatMinutes(course.estimatedMinutes)}
        </div>
        <h1 className="font-heading text-3xl font-bold tracking-tight">{course.title}</h1>
        <p className="text-lg text-muted-foreground">{course.summary}</p>
        <div className="space-y-4 rounded-2xl border bg-card p-4 sm:flex sm:items-center sm:gap-6 sm:space-y-0">
          <div className="flex-1 space-y-2">
            <p className="text-sm">
              {next ? (
                <>
                  <span className="text-muted-foreground">
                    {started ? "Up next:" : "Start with:"}
                  </span>{" "}
                  <span className="font-medium">{next.title}</span>
                </>
              ) : (
                <span className="font-medium text-success">You&apos;ve finished this course.</span>
              )}
            </p>
            <ProgressBar value={course.completedCount} max={course.lessonCount} />
            <p className="text-xs text-muted-foreground tabular-nums">
              {course.completedCount} of {course.lessonCount} lessons done
            </p>
          </div>
          {next && (
            <Button
              nativeButton={false}
              render={<Link href={lessonHref(course.slug, next.slug)} />}
            >
              {started ? "Continue" : "Start the course"}
              <ArrowRightIcon />
            </Button>
          )}
        </div>
      </header>

      <Markdown className="text-[0.95rem]">{course.description}</Markdown>

      <div className="space-y-6">
        {course.sections.map((section) => {
          const done = section.lessons.filter((l) => l.completed).length;
          return (
            <section key={section.title} className="space-y-2">
              <div className="flex items-baseline justify-between">
                <h2 className="font-heading text-lg font-semibold">{section.title}</h2>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {done} / {section.lessons.length}
                </span>
              </div>
              <ol className="divide-y overflow-hidden rounded-2xl border">
                {section.lessons.map((lesson) => {
                  const isNext = lesson.slug === course.nextLesson;
                  return (
                    <li key={lesson.slug}>
                      <Link
                        href={lessonHref(course.slug, lesson.slug)}
                        className={cn(
                          "group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40",
                          isNext && "bg-highlight/5",
                        )}
                      >
                        {lesson.completed ? (
                          <CheckCircleIcon
                            weight="fill"
                            className="size-6 shrink-0 text-success"
                            aria-label="Completed"
                          />
                        ) : (
                          <span
                            className={cn(
                              "flex size-6 shrink-0 items-center justify-center rounded-full border text-xs tabular-nums",
                              isNext ? "border-highlight text-highlight" : "text-muted-foreground",
                            )}
                          >
                            {numbers.get(lesson.slug)}
                          </span>
                        )}
                        <span className="min-w-0 flex-1 truncate font-medium">{lesson.title}</span>
                        {lesson.hasExercise && (
                          <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                            <CodeIcon className="size-3.5" />
                            Exercise
                          </span>
                        )}
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                          <ClockIcon className="size-3.5" />
                          {lesson.estimatedMinutes} min
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </>
  );
}
