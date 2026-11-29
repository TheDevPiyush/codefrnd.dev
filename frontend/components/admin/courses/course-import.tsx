"use client";

import {
  courseCsvTemplate,
  LANGUAGES,
  readCourseCsv,
  type ContentCourse,
  type ContentProblem,
  type ContentProblemSummary,
  type CourseCsv,
  type LanguageId,
  type Page,
} from "@codefrnd/shared";
import {
  ArrowLeftIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckCircleIcon,
  DownloadSimpleIcon,
  FileCsvIcon,
  MagnifyingGlassIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react";
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Section } from "@/components/admin/form-parts";
import { LEVELS } from "@/components/courses/course-list";
import { Markdown } from "@/components/markdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch, ApiError } from "@/lib/api";
import { TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";
import { useRouter } from "@/components/route-progress";

export function downloadCourseTemplate() {
  const url = URL.createObjectURL(new Blob([courseCsvTemplate()], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "course-template.csv";
  link.click();
  URL.revokeObjectURL(url);
}

const COLUMN_HELP: [string, string][] = [
  ["type", "course for the first row, lesson for every lesson after it, in order."],
  ["slug", "The link name. Leave empty to make it from the title."],
  ["title", "Course or lesson title, 3 to 120 characters."],
  ["summary", "Course: one or two sentences for the catalog."],
  ["description", "Course: Markdown shown on the course page."],
  ["language", "Course: python, javascript, typescript, c, cpp, java, go, rust…"],
  ["level", "Course: easy, medium or hard (beginner, intermediate, advanced work too)."],
  ["access", "Course: free, zs (Zero to Syntax) or ss (Syntax to Server). Empty means free."],
  ["free_lessons", "Course: how many first lessons everyone can open."],
  ["section", "Lesson: the chapter. Leave empty to stay in the section above."],
  ["body", "Lesson: the lesson in Markdown. Line breaks inside the cell are fine."],
  ["estimated_minutes", "Lesson: a whole number, 1 to 180."],
  ["code", "Lesson: what the editor starts with when there's no exercise."],
  ["exercise", "Lesson: an exercise's slug. Optional; you can also pick one here."],
];

const COURSE_FIELDS: [string, string][] = [
  ["title", "Title"],
  ["slug", "Slug"],
  ["language", "Language"],
  ["level", "Level"],
  ["access", "Access"],
  ["freeLessons", "Free lessons"],
  ["summary", "Summary"],
];

const FIELD_LABELS: Record<string, string> = {
  slug: "Slug",
  title: "Title",
  section: "Section",
  body: "Body",
  estimatedMinutes: "Minutes",
  code: "Code",
  exercise: "Exercise",
  row: "Row",
};

const errorMessage = (err: unknown) =>
  err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong";

type Exercise =
  { status: "loading" } | { status: "ok"; title: string } | { status: "bad"; message: string };

export function CourseImport() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [file, setFile] = useState<{ name: string; csv: CourseCsv } | null>(null);
  // Exercises chosen here, by lesson index; they replace what the spreadsheet said.
  const [picked, setPicked] = useState<Record<number, string | null>>({});
  const [openLesson, setOpenLesson] = useState<number | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  const csv = file?.csv;
  const course = csv?.course?.value ?? null;
  const language = course?.language;
  const exerciseOf = (i: number) =>
    i in picked ? (picked[i] ?? null) : (csv?.lessons[i]?.value?.exercise ?? null);
  const exerciseSlugs = csv ? csv.lessons.map((_, i) => exerciseOf(i)) : [];
  const uniqueSlugs = [...new Set(exerciseSlugs.filter((slug): slug is string => Boolean(slug)))];

  const slugTaken = useQuery({
    queryKey: ["content", "course-slug-taken", csv?.slug],
    enabled: Boolean(csv?.slug),
    queryFn: () =>
      apiFetch(`/content/courses/by-slug/${csv?.slug}`).then(
        () => true,
        (err: unknown) => {
          if (err instanceof ApiError && err.status === 404) return false;
          throw err;
        },
      ),
  });

  const lookups = useQueries({
    queries: uniqueSlugs.map((slug) => ({
      queryKey: ["content", "exercise-by-slug", slug],
      queryFn: () => apiFetch<ContentProblem>(`/content/problems/by-slug/${slug}`),
      retry: false,
    })),
  });
  const exercises = new Map<string, Exercise>(
    uniqueSlugs.map((slug, i): [string, Exercise] => {
      const lookup = lookups[i];
      if (!lookup || lookup.isPending) return [slug, { status: "loading" }];
      if (lookup.isError) return [slug, { status: "bad", message: "No problem has this slug" }];
      const problem = lookup.data;
      if (problem.kind !== "exercise") return [slug, { status: "bad", message: "Not an exercise" }];
      if (problem.deletedAt) return [slug, { status: "bad", message: "In the trash" }];
      if (language && !problem.input.languages.some((l) => l.language === language)) {
        return [
          slug,
          { status: "bad", message: `Can't be solved in ${LANGUAGES[language].label}` },
        ];
      }
      return [slug, { status: "ok", title: problem.title }];
    }),
  );

  const lessonProblems = (i: number): string[] => {
    const lesson = csv?.lessons[i];
    if (!lesson) return [];
    const problems = Object.entries(lesson.errors)
      .filter(([field]) => field !== "exercise" || !(i in picked))
      .map(([field, message]) => `${FIELD_LABELS[field] ?? field}: ${message}`);
    const slug = exerciseOf(i);
    if (slug) {
      const exercise = exercises.get(slug);
      if (exercise?.status === "bad") problems.push(`Exercise: ${exercise.message}`);
      const first = exerciseSlugs.indexOf(slug);
      if (first !== i) problems.push(`Exercise: also used by lesson ${first + 1}`);
    }
    return problems;
  };

  const courseErrors: Record<string, string> = {
    ...csv?.course?.errors,
    ...(slugTaken.data && { slug: "A course with this slug already exists" }),
  };
  const problemCount = csv
    ? csv.fileErrors.length +
      Object.keys(courseErrors).length +
      csv.lessons.reduce((sum, _, i) => sum + lessonProblems(i).length, 0)
    : 0;
  const checking = slugTaken.isFetching || lookups.some((lookup) => lookup.isPending);

  const save = useMutation({
    mutationFn: () => {
      if (!csv || !course) throw new Error("Nothing to import");
      return apiFetch<ContentCourse>("/content/courses/import", {
        method: "POST",
        body: JSON.stringify({
          slug: csv.slug,
          course,
          lessons: csv.lessons.map((lesson, i) => ({ ...lesson.value, exercise: exerciseOf(i) })),
        }),
      });
    },
    onSuccess: (saved) => {
      toast.success(`Imported "${saved.title}" with ${saved.lessonCount} lessons, as drafts`);
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      router.push(`/app/admin/courses/${saved.id}`);
    },
    onError: (err) => {
      setImportError(errorMessage(err));
      toast.error(errorMessage(err));
    },
  });

  const readFile = async (chosen: File) => {
    try {
      const text = await chosen.text();
      setFile({ name: chosen.name, csv: readCourseCsv(text) });
      setPicked({});
      setOpenLesson(null);
      setImportError(null);
    } catch {
      toast.error("Couldn't read that file");
    }
  };

  const fileInput = (label: string, variant: "default" | "outline") => (
    <Button variant={variant} nativeButton={false} render={<label />}>
      <FileCsvIcon />
      {label}
      <input
        type="file"
        accept=".csv,text/csv"
        className="sr-only"
        onChange={(e) => {
          const chosen = e.target.files?.[0];
          if (chosen) void readFile(chosen);
          e.target.value = "";
        }}
      />
    </Button>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="space-y-1">
        <Link href="/app/admin/courses" className="text-sm text-muted-foreground hover:underline">
          Courses
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight">Import a course</h1>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={downloadCourseTemplate}>
              <DownloadSimpleIcon />
              CSV template
            </Button>
            {file && fileInput("Choose another file", "outline")}
          </div>
        </div>
        <p className="text-muted-foreground">
          Write the course in a spreadsheet, save it as CSV and choose it here. Nothing is saved
          until you press Import: check the course and its lessons, connect exercises, then import.
        </p>
      </div>

      {!csv ? (
        <>
          <div
            className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-card p-10 text-center"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const dropped = e.dataTransfer.files[0];
              if (dropped) void readFile(dropped);
            }}
          >
            <FileCsvIcon weight="duotone" className="size-10 text-highlight" />
            <p className="text-muted-foreground">Drop a CSV file here, or</p>
            {fileInput("Choose a CSV file", "default")}
          </div>
          <Section
            title="Columns"
            description="The first row names the columns. One course row, then one row per lesson in order."
          >
            <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[10rem_1fr]">
              {COLUMN_HELP.map(([name, help]) => (
                <div key={name} className="contents">
                  <dt className="font-mono text-foreground">{name}</dt>
                  <dd className="text-muted-foreground">{help}</dd>
                </div>
              ))}
            </dl>
          </Section>
        </>
      ) : (
        <>
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileCsvIcon className="size-4" />
            {file.name} · {csv.lessons.length} lessons
          </p>

          {csv.fileErrors.length > 0 && (
            <Problems title="Problems with the file" items={csv.fileErrors} />
          )}
          {importError && <Problems title="The import didn't go through" items={[importError]} />}

          {csv.course && (
            <Section
              title="Course"
              description={`From row ${csv.course.row}. Imported as a draft.`}
            >
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {COURSE_FIELDS.map(([field, label]) => (
                  <Detail
                    key={field}
                    label={label}
                    error={courseErrors[field]}
                    wide={field === "summary"}
                  >
                    {courseValue(field, csv)}
                  </Detail>
                ))}
              </dl>
              <Detail label="Description" error={courseErrors.description}>
                {course?.description ? (
                  <div className="rounded-xl border p-4">
                    <Markdown>{course.description}</Markdown>
                  </div>
                ) : null}
              </Detail>
            </Section>
          )}

          {openLesson !== null && csv.lessons[openLesson] ? (
            <LessonDetail
              csv={csv}
              index={openLesson}
              language={language}
              exercise={exerciseOf(openLesson)}
              exercises={exercises}
              usedBy={exerciseSlugs}
              problems={lessonProblems(openLesson)}
              onPick={(slug) => setPicked((prev) => ({ ...prev, [openLesson]: slug }))}
              onOpen={setOpenLesson}
            />
          ) : (
            <Section
              title={`Lessons (${csv.lessons.length})`}
              description="In this order. Open a lesson to check everything in it."
            >
              <div className="overflow-hidden rounded-xl border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-10">#</TableHead>
                      <TableHead>Lesson</TableHead>
                      <TableHead className="hidden md:table-cell">Section</TableHead>
                      <TableHead className="hidden sm:table-cell">Min</TableHead>
                      <TableHead>Exercise</TableHead>
                      <TableHead>Check</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {csv.lessons.map((lesson, i) => {
                      const problems = lessonProblems(i);
                      return (
                        <TableRow key={lesson.row}>
                          <TableCell className="text-muted-foreground">{i + 1}</TableCell>
                          <TableCell className="max-w-64">
                            <button
                              type="button"
                              className="block max-w-full truncate text-left font-medium hover:underline"
                              onClick={() => setOpenLesson(i)}
                            >
                              {lesson.title || "Untitled"}
                            </button>
                            <span className="block truncate text-xs text-muted-foreground">
                              {lesson.slug || "–"}
                            </span>
                          </TableCell>
                          <TableCell className="hidden max-w-40 truncate md:table-cell">
                            {lesson.value?.section ?? "–"}
                          </TableCell>
                          <TableCell className="hidden sm:table-cell">
                            {lesson.value?.estimatedMinutes ?? "–"}
                          </TableCell>
                          <TableCell>
                            <ExercisePicker
                              language={language}
                              value={exerciseOf(i)}
                              exercise={exercises.get(exerciseOf(i) ?? "")}
                              takenBy={(slug) => takenBy(exerciseSlugs, slug, i)}
                              onChange={(slug) => setPicked((prev) => ({ ...prev, [i]: slug }))}
                            />
                          </TableCell>
                          <TableCell>
                            <button type="button" onClick={() => setOpenLesson(i)}>
                              {problems.length ? (
                                <Badge variant="destructive">
                                  {problems.length} {problems.length === 1 ? "problem" : "problems"}
                                </Badge>
                              ) : (
                                <CheckCircleIcon
                                  weight="fill"
                                  className="size-5 text-success"
                                  aria-label="Looks good"
                                />
                              )}
                            </button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </Section>
          )}

          <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border bg-card/90 p-3 shadow-lg backdrop-blur">
            <p className="mr-auto pl-2 text-sm text-muted-foreground">
              {checking
                ? "Checking…"
                : problemCount
                  ? `${problemCount} ${problemCount === 1 ? "problem" : "problems"} to fix in the file before importing.`
                  : `Ready: 1 course and ${csv.lessons.length} lessons, all as drafts.`}
            </p>
            <Button
              disabled={checking || problemCount > 0 || !course || save.isPending}
              onClick={() => {
                setImportError(null);
                save.mutate();
              }}
            >
              {save.isPending && <Spinner />}
              Import course
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

function courseValue(field: string, csv: CourseCsv): ReactNode {
  const course = csv.course?.value;
  if (field === "slug") return csv.slug;
  if (!course) return null;
  switch (field) {
    case "language":
      return LANGUAGES[course.language].label;
    case "level":
      return LEVELS[course.level];
    case "access":
      return TIER_NAMES[course.access ?? "free"];
    case "freeLessons":
      return String(course.freeLessons ?? 0);
    default:
      return course[field as "title" | "summary"];
  }
}

const takenBy = (slugs: (string | null)[], slug: string, self: number) => {
  const at = slugs.findIndex((other, i) => other === slug && i !== self);
  return at === -1 ? null : at + 1;
};

function Problems({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="space-y-2 rounded-2xl border border-destructive/30 bg-destructive/5 p-4">
      <p className="flex items-center gap-2 font-medium text-destructive">
        <WarningCircleIcon weight="fill" className="size-5" />
        {title}
      </p>
      <ul className="ml-7 list-disc space-y-1 text-sm">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

function Detail({
  label,
  error,
  wide,
  children,
}: {
  label: string;
  error?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <div className={cn("min-w-0 space-y-1", wide && "sm:col-span-2 lg:col-span-3")}>
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="break-words">
        {children === null || children === undefined || children === "" ? (
          <span className="text-muted-foreground">–</span>
        ) : (
          children
        )}
      </dd>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

function LessonDetail({
  csv,
  index,
  language,
  exercise,
  exercises,
  usedBy,
  problems,
  onPick,
  onOpen,
}: {
  csv: CourseCsv;
  index: number;
  language: LanguageId | undefined;
  exercise: string | null;
  exercises: Map<string, Exercise>;
  usedBy: (string | null)[];
  problems: string[];
  onPick: (slug: string | null) => void;
  onOpen: (index: number | null) => void;
}) {
  const lesson = csv.lessons[index];
  if (!lesson) return null;
  const value = lesson.value;
  const count = csv.lessons.length;
  return (
    <Section
      title={lesson.title || "Untitled lesson"}
      description={`Lesson ${index + 1} of ${count} · row ${lesson.row}`}
      action={
        <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={() => onOpen(null)}>
            <ArrowLeftIcon />
            All lessons
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Previous lesson"
            disabled={index === 0}
            onClick={() => onOpen(index - 1)}
          >
            <CaretLeftIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Next lesson"
            disabled={index === count - 1}
            onClick={() => onOpen(index + 1)}
          >
            <CaretRightIcon />
          </Button>
        </div>
      }
    >
      {problems.length > 0 && <Problems title="Fix in the file" items={problems} />}
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Detail label="Title" error={lesson.errors.title}>
          {lesson.title || null}
        </Detail>
        <Detail label="Slug" error={lesson.errors.slug}>
          {lesson.slug || null}
        </Detail>
        <Detail label="Section" error={lesson.errors.section}>
          {value?.section ?? null}
        </Detail>
        <Detail label="Minutes" error={lesson.errors.estimatedMinutes}>
          {value?.estimatedMinutes ?? null}
        </Detail>
      </dl>
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Exercise</p>
        <ExercisePicker
          language={language}
          value={exercise}
          exercise={exercises.get(exercise ?? "")}
          takenBy={(slug) => takenBy(usedBy, slug, index)}
          onChange={onPick}
        />
        <p className="text-xs text-muted-foreground">
          Solving it completes the lesson. Without one, the lesson gets a scratchpad with the
          starter code below.
        </p>
      </div>
      <Detail label="Body" error={lesson.errors.body}>
        {value?.body ? (
          <div className="rounded-xl border p-4">
            <Markdown>{value.body}</Markdown>
          </div>
        ) : null}
      </Detail>
      <Detail label="Starter code" error={lesson.errors.code}>
        {value?.code ? (
          <pre className="overflow-x-auto rounded-xl border bg-muted/40 p-4 font-mono text-sm">
            {value.code}
          </pre>
        ) : null}
      </Detail>
    </Section>
  );
}

function ExercisePicker({
  language,
  value,
  exercise,
  takenBy,
  onChange,
}: {
  language: LanguageId | undefined;
  value: string | null;
  exercise: Exercise | undefined;
  takenBy: (slug: string) => number | null;
  onChange: (slug: string | null) => void;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const results = useQuery({
    queryKey: ["content", "/content/problems", "exercise-picker", language, query],
    enabled: open,
    queryFn: () => {
      const params = new URLSearchParams({ kind: "exercise", unlinked: "true" });
      if (language) params.set("language", language);
      if (query) params.set("q", query);
      return apiFetch<Page<ContentProblemSummary>>(`/content/problems?${params}`);
    },
  });

  const choose = (slug: string | null) => {
    onChange(slug);
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "max-w-56 justify-start",
              exercise?.status === "bad" && "border-destructive text-destructive",
            )}
          />
        }
      >
        <MagnifyingGlassIcon />
        <span className="truncate">
          {!value ? "Add exercise" : exercise?.status === "ok" ? exercise.title : value}
        </span>
        {exercise?.status === "loading" && <Spinner className="size-3" />}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80 gap-2 p-2">
        <Input
          autoFocus
          placeholder="Search exercises by title or slug"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="max-h-72 overflow-y-auto">
          {value && (
            <button
              type="button"
              className="w-full rounded-xl px-3 py-2 text-left text-sm text-muted-foreground hover:bg-muted"
              onClick={() => choose(null)}
            >
              No exercise
            </button>
          )}
          {results.isPending ? (
            <p className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
              <Spinner className="size-3" />
              Searching…
            </p>
          ) : results.isError ? (
            <p className="px-3 py-2 text-sm text-destructive">Couldn&apos;t search exercises.</p>
          ) : results.data.items.length === 0 ? (
            <p className="px-3 py-2 text-sm text-muted-foreground">
              No free exercises{language && ` in ${LANGUAGES[language].label}`} match. Exercises
              already in a lesson aren&apos;t listed.
            </p>
          ) : (
            results.data.items.map((problem) => {
              const used = takenBy(problem.slug);
              return (
                <button
                  key={problem.id}
                  type="button"
                  disabled={used !== null}
                  className={cn(
                    "w-full rounded-xl px-3 py-2 text-left hover:bg-muted disabled:opacity-50",
                    problem.slug === value && "bg-muted",
                  )}
                  onClick={() => choose(problem.slug)}
                >
                  <span className="block truncate text-sm font-medium">{problem.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {problem.slug}
                    {problem.status !== "published" && ` · ${problem.status}`}
                    {used !== null && ` · in lesson ${used}`}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
