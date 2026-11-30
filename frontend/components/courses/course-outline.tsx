"use client";

import { LANGUAGES, type CourseOutline as Outline } from "@codefrnd/shared";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ClockIcon,
  CodeIcon,
  LockSimpleIcon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FreeBadge, TierBadge } from "@/components/billing/tier-badge";
import { formatMinutes, LEVELS } from "@/components/courses/course-list";
import { LanguageIcon } from "@/components/language-icon";
import { Markdown } from "@/components/markdown";
import { ProgressBar } from "@/components/progress-bar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { COHORTS_HREF, TIER_NAMES } from "@/lib/billing";
import { courseQuery, lessonHref } from "@/lib/courses";
import { cn } from "@/lib/utils";

export function CourseOutline({ slug }: { slug: string }) {
  const course = useQuery(courseQuery(slug));

  if (course.isPending) {
    return (
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)] xl:gap-12">
        <Skeleton className="h-96 rounded-2xl" />
        <div className="space-y-3">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }
  if (course.isError) {
    return (
      <div className="mx-auto max-w-md space-y-4 py-16 text-center">
        <p className="text-muted-foreground">
          {course.error instanceof ApiError && course.error.status === 404
            ? "This course isn't available."
            : "Couldn't load this course."}
        </p>
        <Button variant="outline" nativeButton={false} render={<Link href="/app/courses" />}>
          All courses
        </Button>
      </div>
    );
  }
  return <OutlineBody course={course.data} />;
}

function OutlineBody({ course }: { course: Outline }) {
  const started = course.completedCount > 0;
  const lessons = course.sections.flatMap((s) => s.lessons);
  const next = course.nextLesson;
  const numbers = new Map(lessons.map((lesson, i) => [lesson.slug, i + 1]));
  const nextLocked = lessons.find((lesson) => lesson.slug === next?.slug)?.locked ?? false;
  const percent = course.lessonCount
    ? Math.round((course.completedCount / course.lessonCount) * 100)
    : 0;

  return (
    <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)] xl:gap-12">
      {/* Stays in view beside the lessons on desktop; scrolls itself if it ever outgrows the screen. */}
      <aside className="space-y-6 lg:sticky lg:top-6 lg:-m-1 lg:max-h-[calc(100svh-3rem)] lg:overflow-y-auto lg:p-1">
        <Button
          variant="ghost"
          size="sm"
          className="-ml-2"
          nativeButton={false}
          render={<Link href="/app/courses" />}
        >
          <ArrowLeftIcon />
          All courses
        </Button>

        <header className="space-y-5 rounded-2xl border bg-card p-5">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-muted">
              <LanguageIcon language={course.language} brand className="size-6" />
            </span>
            <div className="text-sm leading-tight">
              <p className="font-medium">{LANGUAGES[course.language].label}</p>
              <p className="text-muted-foreground">{LEVELS[course.level]}</p>
            </div>
            {course.access === "free" ? (
              <FreeBadge className="ml-auto" />
            ) : (
              <TierBadge tier={course.access} locked={course.locked} className="ml-auto" />
            )}
          </div>
          <div className="space-y-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight text-balance">
              {course.title}
            </h1>
            <p className="text-muted-foreground">{course.summary}</p>
          </div>
          <dl className="grid grid-cols-3 divide-x rounded-xl bg-muted/50 py-2.5 text-center">
            {[
              { label: "Lessons", value: course.lessonCount },
              { label: "Sections", value: course.sections.length },
              { label: "Time", value: formatMinutes(course.estimatedMinutes) },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse gap-0.5">
                <dt className="text-xs text-muted-foreground">{stat.label}</dt>
                <dd className="font-heading font-semibold tabular-nums">{stat.value}</dd>
              </div>
            ))}
          </dl>
          <div className="space-y-2">
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-muted-foreground tabular-nums">
                {course.completedCount} of {course.lessonCount} lessons done
              </span>
              <span className="font-medium tabular-nums">{percent}%</span>
            </div>
            <ProgressBar value={course.completedCount} max={course.lessonCount} />
          </div>
          {next ? (
            <div className="space-y-2">
              {nextLocked && course.access !== "free" ? (
                // A full page load: see COHORTS_HREF.
                <Button
                  className="w-full"
                  nativeButton={false}
                  render={<a href={`${COHORTS_HREF}#${course.access}`} />}
                >
                  <LockSimpleIcon weight="fill" />
                  Unlock with the {TIER_NAMES[course.access]} cohort
                </Button>
              ) : (
                <Button
                  className="w-full"
                  nativeButton={false}
                  render={<Link href={lessonHref(course.slug, next.slug)} />}
                >
                  {started ? "Continue" : "Start the course"}
                  <ArrowRightIcon />
                </Button>
              )}
              <p className="truncate text-center text-xs text-muted-foreground">
                {started ? "Up next" : "Starts with"}:{" "}
                <span className="text-foreground">{next.title}</span>
              </p>
            </div>
          ) : (
            <p className="flex items-center justify-center gap-2 rounded-xl bg-success/10 py-2.5 text-sm font-medium text-success">
              <CheckCircleIcon weight="fill" className="size-4" />
              You&apos;ve finished this course
            </p>
          )}
        </header>

        {course.description && <AboutCourse description={course.description} />}
      </aside>

      <div className="space-y-6">
        <div className="flex items-baseline justify-between gap-4 lg:pt-12">
          <h2 className="font-heading text-xl font-semibold">Course content</h2>
          <span className="text-sm text-muted-foreground">
            {course.sections.length} sections · {course.lessonCount} lessons
          </span>
        </div>
        {course.sections.map((section, sectionIndex) => {
          const done = section.lessons.filter((l) => l.completed).length;
          return (
            <section key={section.title} className="space-y-2">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="font-heading font-semibold">
                  <span className="mr-2 text-muted-foreground tabular-nums">
                    {String(sectionIndex + 1).padStart(2, "0")}
                  </span>
                  {section.title}
                </h3>
                <span
                  className={cn(
                    "text-xs tabular-nums",
                    done === section.lessons.length ? "text-success" : "text-muted-foreground",
                  )}
                >
                  {done} / {section.lessons.length}
                </span>
              </div>
              <ol className="divide-y overflow-hidden rounded-2xl border bg-card">
                {section.lessons.map((lesson) => {
                  const isNext = lesson.slug === next?.slug;
                  return (
                    <li key={lesson.slug}>
                      <Link
                        href={lessonHref(course.slug, lesson.slug)}
                        className={cn(
                          "group flex items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/40",
                          isNext && "bg-highlight/5 hover:bg-highlight/10",
                        )}
                      >
                        {lesson.locked ? (
                          <span
                            className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
                            aria-label="Locked"
                          >
                            <LockSimpleIcon weight="fill" className="size-3" />
                          </span>
                        ) : lesson.completed ? (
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
                        <span
                          className={cn(
                            "min-w-0 flex-1 truncate font-medium",
                            lesson.locked && "text-muted-foreground",
                          )}
                        >
                          {lesson.title}
                        </span>
                        {lesson.preview && (
                          <span className="rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                            Free preview
                          </span>
                        )}
                        {isNext && !lesson.locked && (
                          <span className="rounded-full bg-highlight/10 px-2 py-0.5 text-xs font-medium text-highlight">
                            Up next
                          </span>
                        )}
                        {lesson.hasExercise && (
                          <span className="hidden items-center gap-1 text-xs text-muted-foreground sm:flex">
                            <CodeIcon className="size-3.5" />
                            Exercise
                          </span>
                        )}
                        <span className="flex w-14 items-center justify-end gap-1 text-xs text-muted-foreground">
                          <ClockIcon className="size-3.5" />
                          {lesson.estimatedMinutes} min
                        </span>
                        <ArrowRightIcon className="hidden size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 sm:block" />
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/** The course's long description, folded to a few lines until asked for. */
function AboutCourse({ description }: { description: string }) {
  const body = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = body.current;
    if (!element || expanded) return;
    const observer = new ResizeObserver(() =>
      setOverflows(element.scrollHeight > element.clientHeight + 1),
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded]);

  return (
    <section className="space-y-2 px-1">
      <h2 className="font-heading text-sm font-semibold">About this course</h2>
      <div
        ref={body}
        className={cn(
          !expanded && "max-h-40 overflow-hidden",
          !expanded && overflows && "mask-b-from-50%",
        )}
      >
        <Markdown className="text-sm text-muted-foreground [&_h2]:mt-4 [&_h2]:text-sm [&_h2]:text-foreground [&_h3]:text-sm [&_h3]:text-foreground">
          {description}
        </Markdown>
      </div>
      {(overflows || expanded) && (
        <Button
          variant="link"
          size="sm"
          className="h-auto px-0"
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? "Show less" : "Read more"}
        </Button>
      )}
    </section>
  );
}
