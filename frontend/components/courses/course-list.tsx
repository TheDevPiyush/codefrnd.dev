"use client";

import { LANGUAGES, type CourseSummary, type Difficulty } from "@codefrnd/shared";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckCircleIcon,
  ClockIcon,
  MountainsIcon,
  PlantIcon,
  TreeIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { FreeBadge, TierBadge } from "@/components/billing/tier-badge";
import { LanguageIcon, brandColorClass } from "@/components/language-icon";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { ProgressBar } from "@/components/progress-bar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { coursesQuery, lessonHref, type LevelSlug } from "@/lib/courses";
import { cn } from "@/lib/utils";

export const LEVELS: Record<Difficulty, string> = {
  easy: "Beginner",
  medium: "Intermediate",
  hard: "Advanced",
};

export function formatMinutes(minutes: number) {
  return minutes < 60 ? `${minutes} min` : `${Math.round((minutes / 60) * 10) / 10} h`;
}

export const LEVEL_TABS = [
  {
    level: "easy",
    slug: "beginner",
    icon: PlantIcon,
    tint: "bg-success/10 text-success",
    blurb: "Start from zero. Every idea is explained in plain English before you use it.",
  },
  {
    level: "medium",
    slug: "intermediate",
    icon: TreeIcon,
    tint: "bg-warning/10 text-warning",
    blurb:
      "For when you know the basics: fill the gaps and start writing real programs on your own.",
  },
  {
    level: "hard",
    slug: "advanced",
    icon: MountainsIcon,
    tint: "bg-highlight/10 text-highlight",
    blurb:
      "Bigger ideas and harder problems, for learners who are comfortable building on their own.",
  },
] as const satisfies {
  level: Difficulty;
  slug: LevelSlug;
  icon: Icon;
  tint: string;
  blurb: string;
}[];

const PAGE_SIZE = 6;

export function CourseList({ level: linkedLevel }: { level: LevelSlug | null }) {
  const courses = useQuery(coursesQuery);
  const [view, setView] = useState({ level: linkedLevel ?? "beginner", page: 0 });
  const tab = LEVEL_TABS.find((t) => t.slug === view.level) ?? LEVEL_TABS[0];

  // The level goes in the URL, so a link can open straight on it.
  function choose(level: LevelSlug) {
    setView({ level, page: 0 });
    const params = new URLSearchParams(window.location.search);
    params.set("level", level);
    window.history.replaceState(null, "", `?${params}`);
  }

  const inLevel = (courses.data ?? []).filter((c) => c.level === tab.level);
  const pages = Math.max(1, Math.ceil(inLevel.length / PAGE_SIZE));
  const page = Math.min(view.page, pages - 1);
  const shown = inLevel.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  const TabIcon = tab.icon;

  return (
    <div className="mx-auto max-w-[58rem] space-y-6">
      <header className="space-y-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Courses</h1>
        <p className="text-muted-foreground">
          Short lessons with the editor right beside them. Each one ends with something to try.
        </p>
      </header>

      <PanelTabs
        size="lg"
        value={tab.slug}
        onChange={choose}
        tabs={LEVEL_TABS.map(({ slug, level, icon: Icon }) => {
          const count = courses.data?.filter((c) => c.level === level).length;
          return {
            value: slug,
            label: (
              <>
                <Icon weight="duotone" className="size-5" />
                {LEVELS[level]}
                {count ? (
                  <span className="rounded-full bg-foreground/10 px-1.5 text-xs tabular-nums">
                    {count}
                  </span>
                ) : null}
              </>
            ),
          };
        })}
      />

      <div className="flex items-center gap-4">
        <span
          className={cn("flex size-14 shrink-0 items-center justify-center rounded-2xl", tab.tint)}
        >
          <TabIcon weight="duotone" className="size-8" />
        </span>
        <div className="space-y-0.5">
          <h2 className="font-heading text-xl font-semibold">{LEVELS[tab.level]} courses</h2>
          <p className="text-sm text-muted-foreground">{tab.blurb}</p>
        </div>
      </div>

      {courses.isPending && (
        <div className="grid gap-5 md:grid-cols-2">
          {Array.from({ length: 2 }, (_, i) => (
            <Skeleton key={i} className="h-72 rounded-3xl" />
          ))}
        </div>
      )}
      {courses.isError && (
        <p className="py-12 text-center text-muted-foreground">Couldn&apos;t load courses.</p>
      )}
      {courses.isSuccess && inLevel.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed px-6 py-16 text-center">
          <span className={cn("flex size-20 items-center justify-center rounded-3xl", tab.tint)}>
            <TabIcon weight="duotone" className="size-11" />
          </span>
          <p className="font-heading text-lg font-semibold">
            {LEVELS[tab.level]} courses are being prepared
          </p>
          <p className="max-w-md text-sm text-pretty text-muted-foreground">
            We&apos;re writing them now, lesson by lesson. Until then, keep going with the other
            courses, or sharpen your skills with puzzles and drills.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/app/puzzles" />}
            >
              Try a puzzle
            </Button>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<Link href="/app/drills" />}
            >
              Do a drill
            </Button>
          </div>
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2">
        {shown.map((course, i) => (
          <CourseCard key={course.slug} course={course} index={i} />
        ))}
      </div>

      {pages > 1 && (
        <nav aria-label="Course pages" className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground tabular-nums">
            Page {page + 1} of {pages}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setView({ level: tab.slug, page: page - 1 })}
            >
              <ArrowLeftIcon />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page === pages - 1}
              onClick={() => setView({ level: tab.slug, page: page + 1 })}
            >
              Next
              <ArrowRightIcon />
            </Button>
          </div>
        </nav>
      )}
    </div>
  );
}

function CourseCard({ course, index }: { course: CourseSummary; index: number }) {
  const started = course.completedCount > 0;
  const done = course.nextLesson === null;
  const href = `/app/courses/${course.slug}`;

  return (
    <article
      className="group relative flex flex-col rounded-3xl border bg-card p-2 transition-all hover:-translate-y-0.5 hover:border-foreground/15 hover:shadow-lg hover:shadow-foreground/5 motion-safe:animate-in motion-safe:fill-mode-backwards motion-safe:fade-in motion-safe:slide-in-from-bottom-2"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div
        className={cn(
          "relative flex h-28 items-center justify-center overflow-hidden rounded-2xl bg-current/10",
          brandColorClass(course.language),
        )}
      >
        <LanguageIcon
          language={course.language}
          brand
          className="absolute -right-5 -bottom-8 size-36 rotate-12 opacity-10 transition-transform duration-500 group-hover:rotate-6"
        />
        <span className="flex size-16 items-center justify-center rounded-2xl bg-card shadow-sm ring-1 ring-current/15 transition-transform duration-300 group-hover:scale-105">
          <LanguageIcon language={course.language} brand className="size-9" />
        </span>
      </div>

      <div className="flex flex-1 flex-col px-3 pt-4 pb-2">
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {LANGUAGES[course.language].label}
          </p>
          {done ? (
            <Badge className="bg-success/10 text-success">
              <CheckCircleIcon weight="fill" />
              Completed
            </Badge>
          ) : course.access === "free" ? (
            <FreeBadge />
          ) : (
            <TierBadge tier={course.access} locked={course.locked} />
          )}
        </div>
        <h2 className="mt-1.5 font-heading text-lg leading-snug font-semibold">
          {/* The whole card is the link to the course; the button below goes straight to a lesson. */}
          <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl">
            {course.title}
          </Link>
        </h2>
        <p className="mt-1.5 line-clamp-2 text-sm text-pretty text-muted-foreground">
          {course.summary}
        </p>

        {started && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Your progress</span>
              <span className="tabular-nums">
                {course.completedCount} of {course.lessonCount} lessons
              </span>
            </div>
            <ProgressBar value={course.completedCount} max={course.lessonCount} />
          </div>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <BookOpenIcon className="size-4" />
                {course.lessonCount} lessons
              </span>
              <span className="flex items-center gap-1.5">
                <ClockIcon className="size-4" />
                {formatMinutes(course.estimatedMinutes)}
              </span>
            </div>
            <Button
              size="sm"
              variant={done ? "outline" : "default"}
              className="relative z-10 shrink-0"
              nativeButton={false}
              render={
                <Link
                  href={course.nextLesson ? lessonHref(course.slug, course.nextLesson.slug) : href}
                />
              }
            >
              {done ? "Review" : started ? "Continue" : "Start"}
              <ArrowRightIcon />
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
