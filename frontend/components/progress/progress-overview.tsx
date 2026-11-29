"use client";

import {
  DIFFICULTIES as DIFFICULTY_IDS,
  type CourseSummary,
  type Difficulty,
  type PracticeProgress,
} from "@codefrnd/shared";
import {
  ArrowRightIcon,
  BookOpenTextIcon,
  CalendarCheckIcon,
  GraduationCapIcon,
  PuzzlePieceIcon,
  type Icon,
} from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import type { ReactNode } from "react";
import { Bar, BarChart, Label, Pie, PieChart, XAxis, YAxis } from "recharts";
import { LanguageIcon } from "@/components/language-icon";
import { ProgressBar } from "@/components/progress-bar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Skeleton } from "@/components/ui/skeleton";
import { coursesQuery, lessonHref } from "@/lib/courses";
import { practiceProgressQuery } from "@/lib/practice";
import { activityQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

// The brand's chart scale, light to deep, so harder problems read as "more".
const DIFFICULTY_STYLE: Record<Difficulty, { label: string; color: string; dot: string }> = {
  easy: { label: "Easy", color: "var(--chart-1)", dot: "bg-chart-1" },
  medium: { label: "Medium", color: "var(--chart-3)", dot: "bg-chart-3" },
  hard: { label: "Hard", color: "var(--chart-5)", dot: "bg-chart-5" },
};

const CHART_CONFIG = {
  solved: { label: "Solved" },
  ...Object.fromEntries(
    DIFFICULTY_IDS.map((d) => [
      d,
      { label: DIFFICULTY_STYLE[d].label, color: DIFFICULTY_STYLE[d].color },
    ]),
  ),
} satisfies ChartConfig;

/** Stats, charts and course progress for the signed-in learner. Used on the dashboard and profile. */
export function ProgressOverview() {
  const progress = useQuery(practiceProgressQuery);
  const courses = useQuery(coursesQuery);
  const activity = useQuery(activityQuery);

  if (progress.isError || courses.isError) {
    return <p className="text-muted-foreground">Couldn&apos;t load your progress.</p>;
  }
  if (!progress.data || !courses.data) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-32 rounded-3xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-5">
          <Skeleton className="h-72 rounded-4xl lg:col-span-2" />
          <Skeleton className="h-72 rounded-4xl lg:col-span-3" />
        </div>
      </div>
    );
  }

  const practice = progress.data;
  const byDifficulty = DIFFICULTY_IDS.map((difficulty) => ({
    difficulty,
    solved: practice.puzzle[difficulty].solved + practice.drill[difficulty].solved,
    total: practice.puzzle[difficulty].total + practice.drill[difficulty].total,
  }));
  const solved = byDifficulty.reduce((sum, d) => sum + d.solved, 0);
  const problems = byDifficulty.reduce((sum, d) => sum + d.total, 0);
  const lessonsDone = courses.data.reduce((sum, c) => sum + c.completedCount, 0);
  const lessons = courses.data.reduce((sum, c) => sum + c.lessonCount, 0);
  const inProgress = courses.data.filter((c) => c.completedCount > 0 && c.nextLesson).length;
  const finished = courses.data.filter((c) => c.lessonCount > 0 && !c.nextLesson).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile icon={PuzzlePieceIcon} label="Problems solved" value={solved} of={problems} />
        <StatTile
          icon={BookOpenTextIcon}
          label="Lessons completed"
          value={lessonsDone}
          of={lessons}
        />
        <StatTile
          icon={GraduationCapIcon}
          label="Courses in progress"
          value={inProgress}
          note={`${finished} finished`}
        />
        <StatTile
          icon={CalendarCheckIcon}
          label="Active days"
          value={activity.data?.days.length ?? 0}
          note={`Best streak: ${activity.data?.streak.longestStreak ?? 0} days`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <DifficultyCard rows={byDifficulty} solved={solved} className="lg:col-span-2" />
        <KindsCard practice={practice} className="lg:col-span-3" />
      </div>

      <CourseProgressCard courses={courses.data} />
    </div>
  );
}

function StatTile({
  icon: TileIcon,
  label,
  value,
  of,
  note,
}: {
  icon: Icon;
  label: string;
  value: number;
  of?: number;
  note?: string;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-3xl bg-card p-5 shadow-sm ring-1 ring-foreground/5 dark:ring-foreground/10">
      <div className="flex items-center gap-2.5">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-highlight/10 text-highlight">
          <TileIcon weight="duotone" className="size-5" />
        </span>
        <span className="text-sm leading-tight text-muted-foreground">{label}</span>
      </div>
      <p className="font-heading text-3xl font-bold tabular-nums">
        {value}
        {of !== undefined && (
          <span className="text-base font-medium text-muted-foreground"> / {of}</span>
        )}
      </p>
      {of !== undefined ? (
        <ProgressBar value={value} max={of} />
      ) : (
        <p className="text-xs text-muted-foreground">{note}</p>
      )}
    </div>
  );
}

function DifficultyCard({
  rows,
  solved,
  className,
}: {
  rows: { difficulty: Difficulty; solved: number; total: number }[];
  solved: number;
  className?: string;
}) {
  const data =
    solved > 0
      ? rows.map((r) => ({ ...r, fill: `var(--color-${r.difficulty})` }))
      : // An empty ring until the first solve, so the chart never looks broken.
        [{ difficulty: "none", solved: 1, fill: "var(--muted)" }];

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Solved by difficulty</CardTitle>
        <CardDescription>Puzzles and drills together</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col items-center gap-6 sm:flex-row">
        <ChartContainer config={CHART_CONFIG} className="aspect-square h-44 shrink-0">
          <PieChart>
            {solved > 0 && (
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel nameKey="difficulty" />}
              />
            )}
            <Pie
              data={data}
              dataKey="solved"
              nameKey="difficulty"
              innerRadius={56}
              outerRadius={80}
              paddingAngle={solved > 0 ? 3 : 0}
              cornerRadius={6}
              stroke="none"
            >
              <Label
                content={({ viewBox }) =>
                  viewBox && "cx" in viewBox && "cy" in viewBox ? (
                    <text
                      x={viewBox.cx}
                      y={viewBox.cy}
                      textAnchor="middle"
                      dominantBaseline="middle"
                    >
                      <tspan
                        x={viewBox.cx}
                        y={viewBox.cy}
                        className="fill-foreground font-heading text-3xl font-bold"
                      >
                        {solved}
                      </tspan>
                      <tspan
                        x={viewBox.cx}
                        y={(viewBox.cy ?? 0) + 22}
                        className="fill-muted-foreground text-xs"
                      >
                        solved
                      </tspan>
                    </text>
                  ) : null
                }
              />
            </Pie>
          </PieChart>
        </ChartContainer>
        <ul className="w-full space-y-4">
          {rows.map((row) => (
            <li key={row.difficulty} className="space-y-1.5">
              <div className="flex items-center gap-2 text-sm">
                <span
                  className={cn("size-2.5 rounded-full", DIFFICULTY_STYLE[row.difficulty].dot)}
                />
                <span className="font-medium">{DIFFICULTY_STYLE[row.difficulty].label}</span>
                <span className="ml-auto text-muted-foreground tabular-nums">
                  {row.solved} / {row.total}
                </span>
              </div>
              <ProgressBar
                value={row.solved}
                max={row.total}
                fillClassName={DIFFICULTY_STYLE[row.difficulty].dot}
              />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function KindsCard({ practice, className }: { practice: PracticeProgress; className?: string }) {
  const kinds = [
    { name: "Puzzles", href: "/app/puzzles", counts: practice.puzzle },
    { name: "Drills", href: "/app/drills", counts: practice.drill },
  ];
  const data = kinds.map(({ name, counts }) => ({
    name,
    easy: counts.easy.solved,
    medium: counts.medium.solved,
    hard: counts.hard.solved,
  }));
  const anySolved = data.some((d) => d.easy + d.medium + d.hard > 0);

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Puzzles vs drills</CardTitle>
        <CardDescription>Problems solved of each kind, split by difficulty</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-5">
        {anySolved ? (
          <ChartContainer config={CHART_CONFIG} className="h-36 w-full">
            <BarChart data={data} layout="vertical" barSize={26} margin={{ left: 0, right: 8 }}>
              <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={64} />
              <XAxis type="number" hide allowDecimals={false} />
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Bar dataKey="easy" stackId="solved" fill="var(--color-easy)" radius={[6, 0, 0, 6]} />
              <Bar dataKey="medium" stackId="solved" fill="var(--color-medium)" />
              <Bar dataKey="hard" stackId="solved" fill="var(--color-hard)" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ChartContainer>
        ) : (
          <EmptyState>Solve your first puzzle or drill and it shows up here.</EmptyState>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 border-t pt-4">
          {DIFFICULTY_IDS.map((d) => (
            <span key={d} className="flex items-center gap-2 text-sm text-muted-foreground">
              <span className={cn("size-2.5 rounded-full", DIFFICULTY_STYLE[d].dot)} />
              {DIFFICULTY_STYLE[d].label}
            </span>
          ))}
          <span className="ml-auto flex gap-4 text-sm">
            {kinds.map(({ name, href }) => (
              <Link
                key={name}
                href={href}
                className="flex items-center gap-1 font-medium text-highlight hover:underline"
              >
                {name}
                <ArrowRightIcon className="size-3.5" />
              </Link>
            ))}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function CourseProgressCard({ courses }: { courses: CourseSummary[] }) {
  const started = courses
    .filter((c) => c.completedCount > 0)
    .sort((a, b) => (b.lastStudiedAt ?? "").localeCompare(a.lastStudiedAt ?? ""));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Course progress</CardTitle>
        <CardDescription>
          {started.length > 0
            ? "The courses you've started, most recent first"
            : "You haven't started a course yet"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {started.length > 0 ? (
          <ul className="divide-y">
            {started.map((course) => (
              <li key={course.slug} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted">
                  <LanguageIcon language={course.language} className="size-5" />
                </span>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex items-baseline gap-3">
                    <Link
                      href={`/app/courses/${course.slug}`}
                      className="truncate font-medium hover:underline"
                    >
                      {course.title}
                    </Link>
                    <span className="ml-auto shrink-0 text-sm text-muted-foreground tabular-nums">
                      {course.completedCount} / {course.lessonCount} lessons
                    </span>
                  </div>
                  <ProgressBar value={course.completedCount} max={course.lessonCount} />
                </div>
                {course.nextLesson && (
                  <Link
                    href={lessonHref(course.slug, course.nextLesson.slug)}
                    className="hidden shrink-0 items-center gap-1 text-sm font-medium text-highlight hover:underline sm:flex"
                  >
                    Continue
                    <ArrowRightIcon className="size-3.5" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState>
            <Link href="/app/courses" className="font-medium text-highlight hover:underline">
              Browse the courses
            </Link>{" "}
            and finish your first lesson to see it here.
          </EmptyState>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-28 flex-1 items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center text-sm text-muted-foreground">
      <p>{children}</p>
    </div>
  );
}
