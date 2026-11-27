import { z } from "zod";
import {
  CourseInputSchema,
  LessonInputSchema,
  SlugSchema,
  type CourseInput,
} from "./schemas/content";

// A course written in a spreadsheet: one "course" row, then one "lesson" row per lesson, in order.

export const COURSE_CSV_COLUMNS = [
  "type",
  "slug",
  "title",
  "summary",
  "description",
  "language",
  "level",
  "access",
  "free_lessons",
  "section",
  "body",
  "estimated_minutes",
  "code",
  "exercise",
] as const;

export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const ImportLessonSchema = LessonInputSchema.omit({ position: true }).extend({
  slug: SlugSchema,
});
export type ImportLesson = z.output<typeof ImportLessonSchema>;

/** A whole course with its lessons, saved in one go. Lessons keep the order given. */
export const CourseImportSchema = z
  .object({
    slug: SlugSchema,
    course: CourseInputSchema,
    lessons: z.array(ImportLessonSchema).min(1).max(300),
  })
  .superRefine(({ lessons }, ctx) => {
    const slugs = new Set<string>();
    const exercises = new Set<string>();
    lessons.forEach((lesson, i) => {
      if (slugs.has(lesson.slug)) {
        ctx.addIssue({ code: "custom", path: ["lessons", i, "slug"], message: "Slug used twice" });
      }
      slugs.add(lesson.slug);
      if (lesson.exercise && exercises.has(lesson.exercise)) {
        ctx.addIssue({
          code: "custom",
          path: ["lessons", i, "exercise"],
          message: "Exercise used by two lessons",
        });
      }
      if (lesson.exercise) exercises.add(lesson.exercise);
    });
  });
export type CourseImport = z.input<typeof CourseImportSchema>;

/** RFC 4180, plus what spreadsheet apps add: a byte order mark, CRLF, and ";" or tab separators. */
export function parseCsv(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "");
  const firstLine = source.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = [",", ";", "\t"].reduce((best, d) =>
    firstLine.split(d).length > firstLine.split(best).length ? d : best,
  );
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < source.length; i++) {
    const char = source.charAt(i);
    if (quoted) {
      if (char === '"' && source[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"' && cell === "") {
      quoted = true;
    } else if (char === delimiter) {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  rows.push(row);
  return rows.filter((r) => r.some((value) => value.trim() !== ""));
}

/** With a byte order mark, so Excel reads it as UTF-8. */
export function toCsv(rows: string[][]): string {
  const cell = (value: string) =>
    /[",;\n\r\t]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n") + "\r\n";
}

export function courseCsvTemplate(): string {
  const row = (values: Partial<Record<(typeof COURSE_CSV_COLUMNS)[number], string>>) =>
    COURSE_CSV_COLUMNS.map((column) => values[column] ?? "");
  return toCsv([
    [...COURSE_CSV_COLUMNS],
    row({
      type: "course",
      slug: "python-basics",
      title: "Python basics",
      summary: "Your first steps in Python: values, names and decisions.",
      description:
        "## What you'll learn\n\n- Store values in variables\n- Make decisions with if\n\nNo experience needed.",
      language: "python",
      level: "easy",
      access: "free",
      free_lessons: "2",
    }),
    row({
      type: "lesson",
      slug: "variables",
      title: "Variables",
      section: "Getting started",
      body: "A **variable** is a name for a value.\n\n```python\nage = 12\nprint(age)\n```",
      estimated_minutes: "10",
      code: 'name = "Asha"\nprint(name)',
    }),
    row({
      type: "lesson",
      title: "Making decisions",
      body: "Use `if` to run code only when something is true.",
      estimated_minutes: "15",
      exercise: "",
    }),
  ]);
}

export interface ImportedRow<T> {
  /** The row's number in the spreadsheet, header included. */
  row: number;
  value: T | null;
  /** Problems by field ("title", "estimatedMinutes"…). */
  errors: Record<string, string>;
}

export interface CourseCsv {
  /** Problems with the file itself: missing columns, unknown row types, no course row. */
  fileErrors: string[];
  slug: string;
  course: ImportedRow<CourseInput> | null;
  lessons: (ImportedRow<ImportLesson> & { slug: string; title: string })[];
}

const LEVELS: Record<string, string> = {
  beginner: "easy",
  intermediate: "medium",
  advanced: "hard",
};

const issuesByField = (issues: z.core.$ZodIssue[]) => {
  const errors: Record<string, string> = {};
  for (const issue of issues) errors[String(issue.path[0] ?? "row")] ??= issue.message;
  return errors;
};

/** Reads a course spreadsheet into what the import shows, field by field, before anything is saved. */
export function readCourseCsv(text: string): CourseCsv {
  const [header = [], ...rows] = parseCsv(text);
  const columns = header.map((name) => name.trim().toLowerCase().replace(/\s+/g, "_"));
  const fileErrors: string[] = [];
  for (const required of ["type", "title"]) {
    if (!columns.includes(required)) fileErrors.push(`The "${required}" column is missing.`);
  }
  if (fileErrors.length) return { fileErrors, slug: "", course: null, lessons: [] };

  const result: CourseCsv = { fileErrors, slug: "", course: null, lessons: [] };
  let section = "";
  rows.forEach((cells, i) => {
    const row = i + 2;
    const get = (column: string) => (cells[columns.indexOf(column)] ?? "").trim();
    const raw = (column: string) => cells[columns.indexOf(column)] ?? "";
    const number = (column: string, errors: Record<string, string>, field: string) => {
      const value = get(column);
      if (value === "") return undefined;
      if (!/^\d+$/.test(value)) errors[field] = "Enter a whole number";
      return Number(value);
    };
    const type = get("type").toLowerCase();

    if (type === "course") {
      if (result.course) {
        fileErrors.push(`Row ${row}: there's already a course row (row ${result.course.row}).`);
        return;
      }
      const errors: Record<string, string> = {};
      const level = get("level").toLowerCase();
      const candidate = {
        title: get("title"),
        summary: get("summary"),
        description: raw("description").trim(),
        language: get("language").toLowerCase(),
        level: LEVELS[level] ?? level,
        access: get("access").toLowerCase() || undefined,
        freeLessons: number("free_lessons", errors, "freeLessons"),
      };
      result.slug = get("slug") || slugify(candidate.title);
      const slug = SlugSchema.safeParse(result.slug);
      if (!slug.success) errors.slug = slug.error.issues[0]?.message ?? "Invalid slug";
      const parsed = CourseInputSchema.safeParse(candidate);
      const all = { ...(parsed.success ? {} : issuesByField(parsed.error.issues)), ...errors };
      result.course = {
        row,
        value: parsed.success && !Object.keys(all).length ? parsed.data : null,
        errors: all,
      };
    } else if (type === "lesson") {
      const errors: Record<string, string> = {};
      section = get("section") || section;
      const title = get("title");
      const slug = get("slug") || slugify(title);
      const parsed = ImportLessonSchema.safeParse({
        slug,
        title,
        section,
        body: raw("body").trim(),
        estimatedMinutes: number("estimated_minutes", errors, "estimatedMinutes"),
        code: raw("code").trim() ? raw("code") : null,
        exercise: get("exercise").toLowerCase() || null,
      });
      if (result.lessons.some((lesson) => lesson.slug === slug)) {
        errors.slug = "Another lesson already has this slug";
      }
      const all = { ...(parsed.success ? {} : issuesByField(parsed.error.issues)), ...errors };
      result.lessons.push({
        row,
        slug,
        title,
        value: parsed.success && !Object.keys(all).length ? parsed.data : null,
        errors: all,
      });
    } else {
      fileErrors.push(`Row ${row}: "type" must be course or lesson.`);
    }
  });
  if (!result.course) fileErrors.push("There's no course row (type: course).");
  if (result.course && result.lessons.length === 0) fileErrors.push("There are no lesson rows.");
  return result;
}
