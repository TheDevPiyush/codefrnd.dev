/**
 * Reads the course and problem sources in `content/` into the shapes the content API takes.
 * Layout and rules: docs/content-guide.md.
 */
import {
  CourseInputSchema,
  LANGUAGES,
  LessonInputSchema,
  ProblemInputSchema,
  SlugSchema,
  type CourseInput,
  type LanguageId,
  type LessonInput,
  type ProblemInput,
} from "@codefrnd/shared";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join } from "node:path";

export const CONTENT_LANGUAGES = [
  "python",
  "java",
  "c",
  "cpp",
  "javascript",
  "sql",
] as const satisfies LanguageId[];
export type ContentLanguage = (typeof CONTENT_LANGUAGES)[number];

/** Next to the starter, e.g. python/main.py and python/solution.py. Java's keeps `class Main`. */
const SOLUTION_FILES: Record<ContentLanguage, string> = {
  python: "solution.py",
  java: "Solution.java",
  c: "solution.c",
  cpp: "solution.cpp",
  javascript: "solution.js",
  sql: "solution.sql",
};

export interface ProblemSource {
  slug: string;
  dir: string;
  input: ProblemInput;
}

export interface LessonSource {
  slug: string;
  file: string;
  input: LessonInput;
}

export interface CourseSource {
  slug: string;
  dir: string;
  input: CourseInput;
  lessons: LessonSource[];
}

export interface TryIt {
  line: number;
  code: string;
  stdin: string[];
  expected: string;
}

const read = (path: string) => readFileSync(path, "utf8");

function subdirs(dir: string) {
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(dir, entry.name))
    .sort();
}

export const isCourseDir = (dir: string) => existsSync(join(dir, "course.json"));
export const isProblemDir = (dir: string) => existsSync(join(dir, "problem.json"));

/** A problem's folder: problem.json, statement.md, setup.sql (SQL) and per language the starter
 * (`python/main.py`) and the reference solution (`python/solution.py`). */
export function loadProblem(dir: string): ProblemSource {
  const slug = SlugSchema.parse(basename(dir));
  const meta = JSON.parse(read(join(dir, "problem.json"))) as Record<string, unknown>;
  const setupPath = join(dir, "setup.sql");

  const languages = CONTENT_LANGUAGES.filter((lang) => existsSync(join(dir, lang))).map((lang) => {
    const entryPath = LANGUAGES[lang].entryFile;
    const solution = join(dir, lang, SOLUTION_FILES[lang]);
    return {
      language: lang,
      entryPath,
      starterFiles: [{ path: entryPath, content: read(join(dir, lang, entryPath)) }],
      solutionFiles: [{ path: entryPath, content: read(solution) }],
    };
  });

  const input = ProblemInputSchema.parse({
    ...meta,
    statement: read(join(dir, "statement.md")),
    ...(existsSync(setupPath) && { setupSql: read(setupPath) }),
    languages,
  });
  return { slug, dir, input };
}

/** Lessons are `lessons/NN-name.md`, in file order, each with YAML frontmatter
 * (slug, title, section, minutes, and exercise or code). */
export function loadCourse(dir: string): CourseSource {
  const slug = SlugSchema.parse(basename(dir));
  const input = CourseInputSchema.parse(JSON.parse(read(join(dir, "course.json"))));
  const lessonDir = join(dir, "lessons");
  const files = (existsSync(lessonDir) ? readdirSync(lessonDir) : [])
    .filter((name) => name.endsWith(".md"))
    .sort()
    .map((name) => join(lessonDir, name));

  const lessons = files.map((file, index) => {
    const { data, body } = splitFrontmatter(read(file), file);
    const lesson = {
      slug: SlugSchema.parse(data.slug),
      file,
      input: LessonInputSchema.parse({
        title: data.title,
        section: data.section,
        position: (index + 1) * 10,
        body,
        estimatedMinutes: data.minutes,
        code: data.code ?? null,
        exercise: data.exercise ?? null,
      }),
    };
    return lesson;
  });
  return { slug, dir, input, lessons };
}

export function splitFrontmatter(text: string, file = "lesson") {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
  if (!match) throw new Error(`${file}: missing the --- frontmatter --- block`);
  const data = Bun.YAML.parse(match[1] ?? "") as Record<string, unknown>;
  return { data, body: text.slice(match[0].length).trim() };
}

/** Every problem folder under `content/problems`, by slug. */
export function loadAllProblems(root: string): Map<string, ProblemSource> {
  const problemsDir = join(root, "problems");
  const problems = new Map<string, ProblemSource>();
  if (!existsSync(problemsDir)) return problems;
  for (const dir of subdirs(problemsDir).filter(isProblemDir)) {
    const problem = loadProblem(dir);
    problems.set(problem.slug, problem);
  }
  return problems;
}

export function loadAllCourses(root: string): CourseSource[] {
  const coursesDir = join(root, "courses");
  return existsSync(coursesDir) ? subdirs(coursesDir).filter(isCourseDir).map(loadCourse) : [];
}

/**
 * The Try it blocks of a lesson: the code block right before a `> **Try it:**` quote, the
 * output in the quote's `text` block, and what to type, from "Type `Asha` and press Enter".
 */
export function findTryIts(body: string, language: ContentLanguage): TryIt[] {
  const lines = body.split("\n");
  const found: TryIt[] = [];
  const at = (i: number) => lines[i] ?? "";
  let lastCode: string | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = at(i);
    if (line.startsWith("```")) {
      const lang = line.slice(3).trim();
      const start = i;
      i++;
      while (i < lines.length && !at(i).startsWith("```")) i++;
      lastCode = lang === language ? lines.slice(start + 1, i).join("\n") : null;
      continue;
    }
    if (!line.startsWith("> **Try it:**")) {
      if (line.trim() !== "") lastCode = null;
      continue;
    }

    const quote: string[] = [];
    const quoteStart = i;
    while (i < lines.length && at(i).startsWith(">")) {
      quote.push(at(i).replace(/^> ?/, ""));
      i++;
    }
    i--;
    if (lastCode === null) {
      throw new Error(
        `line ${quoteStart + 1}: a Try it block must follow a ${language} code block`,
      );
    }
    found.push({
      line: quoteStart + 1,
      code: lastCode,
      stdin: typedInput(quote),
      expected: outputBlock(quote, quoteStart + 1),
    });
    lastCode = null;
  }
  return found;
}

/** Values in backticks in the paragraphs that say "press Enter", before the output block. */
function typedInput(quote: string[]) {
  const fence = quote.findIndex((l) => l.trim().startsWith("```"));
  const prose = (fence === -1 ? quote : quote.slice(0, fence)).join("\n");
  return prose
    .split(/\n\s*\n/)
    .filter((paragraph) => /press(ing)?\s+Enter/i.test(paragraph))
    .flatMap((paragraph) => [...paragraph.matchAll(/`([^`]*)`/g)].map((m) => m[1] ?? ""));
}

function outputBlock(quote: string[], line: number) {
  const start = quote.findIndex((l) => l.trim() === "```text");
  const end = quote.findIndex((l, i) => i > start && l.trim() === "```");
  if (start === -1 || end === -1) throw new Error(`line ${line}: Try it has no \`\`\`text output`);
  return quote.slice(start + 1, end).join("\n");
}

/**
 * What the program itself prints, from a terminal transcript: the transcript also shows what the
 * learner typed (echoed by the terminal), so each typed line is taken out where it appears.
 */
export function withoutTypedInput(transcript: string, stdin: string[]) {
  let rest = transcript;
  let out = "";
  for (const typed of stdin) {
    const at = rest.indexOf(`${typed}\n`);
    if (at === -1) return transcript;
    out += rest.slice(0, at);
    rest = rest.slice(at + typed.length + 1);
  }
  return out + rest;
}

/** The lab's `exact` comparison: line by line, ignoring trailing spaces and trailing blank lines. */
export function normalizeOutput(text: string) {
  return text
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trimEnd();
}
