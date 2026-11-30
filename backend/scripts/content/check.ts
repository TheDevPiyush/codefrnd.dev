/**
 * Checks course and problem sources before they are pushed, with nothing but local toolchains
 * (python3, javac/java, gcc/g++, sqlite3, and sql.js for SQL Try its): every Try it block prints exactly what its lesson says, every
 * reference solution runs on every test and the languages agree, and the writing follows the rules
 * in docs/content-guide.md.
 *   bun run content:check [content/courses/python-beginners | content/problems/... ]
 */
import { parseSqlRows, type ProblemInput } from "@codefrnd/shared";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import {
  CONTENT_LANGUAGES,
  findTryIts,
  isCourseDir,
  isProblemDir,
  loadAllCourses,
  loadAllProblems,
  loadCourse,
  loadProblem,
  normalizeOutput,
  withoutTypedInput,
  type ContentLanguage,
  type CourseSource,
  type LessonSource,
  type ProblemSource,
} from "./content";
import { runSqlScript } from "./sql";

const ROOT = resolve(import.meta.dir, "../../../content");
const RUN_TIMEOUT_MS = 10_000;

const BANNED_PHRASES = [
  "delve",
  "dive in",
  "let's dive",
  "it's important to note",
  "in conclusion",
  "crucial",
  "powerful",
  "seamless",
  "robust",
  "journey",
  "in this lesson, we will",
  "embark",
  "unlock",
  "leverage",
];

const errors: string[] = [];
const warnings: string[] = [];
const where = (path: string) => relative(process.cwd(), path);

interface RunResult {
  stdout: string;
  stderr: string;
  ok: boolean;
}

function run(command: string[], cwd: string, stdin: string): RunResult {
  const proc = Bun.spawnSync(command, {
    cwd,
    stdin: new TextEncoder().encode(stdin),
    timeout: RUN_TIMEOUT_MS,
  });
  return {
    stdout: proc.stdout.toString(),
    stderr: proc.stderr.toString(),
    ok: proc.exitCode === 0,
  };
}

/** Runs a program the way the lab does: a fresh folder, the entry file, stdin piped in. */
function runProgram(
  language: ContentLanguage,
  code: string,
  stdin: string,
  sql?: { setup: string; json: boolean },
): RunResult {
  const dir = mkdtempSync(join(tmpdir(), "codefrnd-content-"));
  try {
    if (language === "python") {
      writeFileSync(join(dir, "main.py"), code);
      return run(["python3", "main.py"], dir, stdin);
    }
    if (language === "java") {
      writeFileSync(join(dir, "Main.java"), code);
      const compiled = run(["javac", "-d", ".", "Main.java"], dir, "");
      return compiled.ok ? run(["java", "-cp", ".", "Main"], dir, stdin) : compiled;
    }
    if (language === "javascript") {
      writeFileSync(join(dir, "index.js"), code);
      return run(["bun", "index.js"], dir, stdin);
    }
    if (language === "c" || language === "cpp") {
      // The lab's flags (lab/src/languages.ts), plus warnings: lesson code should compile cleanly.
      const [compiler, file, std, libs] =
        language === "c"
          ? ["gcc", "main.c", "-std=c17", ["-lm"]]
          : ["g++", "main.cpp", "-std=c++20", []];
      writeFileSync(join(dir, file), code);
      const compiled = run(
        [
          compiler,
          "-O2",
          std,
          "-fsigned-char",
          "-Wall",
          "-Werror",
          "-Wno-sign-compare",
          "-o",
          "program",
          file,
          ...libs,
        ],
        dir,
        "",
      );
      return compiled.ok ? run(["./program"], dir, stdin) : compiled;
    }
    if (!sql) return runSqlScript(code);
    writeFileSync(join(dir, "main.sql"), code);
    const script = `${sql.setup}\n${stdin}\n.read main.sql\n`;
    return run(["sqlite3", "-bail", sql.json ? "-json" : "-box", ":memory:"], dir, script);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function checkWriting(file: string, body: string) {
  const lower = body.toLowerCase();
  for (const phrase of BANNED_PHRASES) {
    if (lower.includes(phrase)) errors.push(`${where(file)}: avoid "${phrase}" (content guide)`);
  }
  // Code blocks don't count: they hold real program output, which can contain symbols like ✔.
  const prose = body.replace(/```[\s\S]*?```/g, "");
  if (/\p{Extended_Pictographic}/u.test(prose)) errors.push(`${where(file)}: no emojis`);
  if (/^# /m.test(prose)) errors.push(`${where(file)}: no # headings, start topics at ##`);
  const exclamations = (prose.match(/!(?=\s|$)/g) ?? []).length;
  if (exclamations > 2) warnings.push(`${where(file)}: ${exclamations} exclamation marks`);
}

function checkLesson(
  course: CourseSource,
  lesson: LessonSource,
  problems: Map<string, ProblemSource>,
) {
  const language = course.input.language as ContentLanguage;
  const file = where(lesson.file);
  checkWriting(lesson.file, lesson.input.body);

  const topics = lesson.input.body.split(/^## /m).slice(1);
  const tryIts = findTryIts(lesson.input.body, language);
  if (topics.length < 2) warnings.push(`${file}: only ${topics.length} ## topic(s)`);
  const reading = !lesson.input.exercise && !lesson.input.code;
  for (const topic of topics) {
    const isLast = topic === topics.at(-1);
    if (!isLast && !reading && !topic.includes("> **Try it:**")) {
      warnings.push(`${file}: topic "${topic.split("\n")[0]}" has no Try it block`);
    }
  }

  for (const tryIt of tryIts) {
    const result = runProgram(language, tryIt.code, tryIt.stdin.map((l) => `${l}\n`).join(""));
    const expected = normalizeOutput(withoutTypedInput(`${tryIt.expected}\n`, tryIt.stdin));
    const actual = normalizeOutput(result.stdout);
    if (!result.ok) {
      errors.push(`${file}:${tryIt.line}: the Try it program failed\n${result.stderr.trim()}`);
    } else if (actual !== expected) {
      errors.push(
        `${file}:${tryIt.line}: output differs\n--- lesson\n${expected}\n--- actual\n${actual}`,
      );
    }
  }

  const { exercise } = lesson.input;
  // A lesson with neither is a reading lesson, followed on the learner's own computer, so it
  // ends with its own steps and the output they should see.
  if (reading) {
    const turn = lesson.input.body.split(/^## Your turn$/m)[1] ?? "";
    if (!/^- \[ \] /m.test(turn) || !turn.includes("```")) {
      warnings.push(
        `${file}: reading lesson without a "## Your turn" checklist and expected output`,
      );
    }
  }
  if (exercise) {
    const problem = problems.get(exercise);
    if (!problem) errors.push(`${file}: exercise ${exercise} has no folder in content/problems`);
    else if (problem.input.kind !== "exercise")
      errors.push(`${file}: ${exercise} isn't kind exercise`);
    else if (!problem.input.languages.every((l) => l.language === language)) {
      errors.push(`${file}: ${exercise} must be in ${language} only`);
    }
  }
  return tryIts.length;
}

function checkCourse(course: CourseSource, problems: Map<string, ProblemSource>) {
  if (!CONTENT_LANGUAGES.includes(course.input.language as ContentLanguage)) {
    errors.push(`${where(course.dir)}: language ${course.input.language} isn't supported here`);
    return;
  }
  const slugs = new Set<string>();
  let tryIts = 0;
  for (const lesson of course.lessons) {
    if (slugs.has(lesson.slug))
      errors.push(`${where(lesson.file)}: slug ${lesson.slug} is used twice`);
    slugs.add(lesson.slug);
    tryIts += checkLesson(course, lesson, problems);
  }
  console.log(`course ${course.slug}: ${course.lessons.length} lessons, ${tryIts} Try it blocks`);
}

function rowsOf(result: RunResult) {
  return result.stdout.trim() ? parseSqlRows(result.stdout) : [];
}

function checkProblem(problem: ProblemSource) {
  const dir = where(problem.dir);
  const { input } = problem;
  checkWriting(join(problem.dir, "statement.md"), input.statement);
  if (input.kind !== "exercise" && !input.tags?.length) warnings.push(`${dir}: no tags`);
  const samples = input.tests.filter((t) => t.sample).length;
  const readsInput = input.tests.some((t) => t.input !== "");
  if (readsInput && samples < 2) warnings.push(`${dir}: ${samples} sample test(s), 2 is the norm`);
  if (!readsInput && input.tests.length > 1)
    warnings.push(`${dir}: no input, so one test is enough`);

  const outputs = input.languages.map((lang) =>
    input.tests.map((test, index) => {
      const solution = lang.solutionFiles.find((f) => f.path === lang.entryPath)?.content ?? "";
      const setup = input.setupSql ?? "";
      const language = lang.language as ContentLanguage;
      const result =
        language === "sql"
          ? runProgram(language, solution, test.input, { setup, json: true })
          : runProgram(language, solution, test.input);
      if (!result.ok) {
        errors.push(
          `${dir}: ${lang.language} solution fails test ${index + 1}\n${result.stderr.trim()}`,
        );
        return null;
      }
      if (language === "sql") return JSON.stringify(sortRows(input, rowsOf(result)));
      const out = normalizeOutput(result.stdout);
      return input.compare === "tokens" ? out.split(/\s+/).join(" ") : out;
    }),
  );

  input.tests.forEach((test, index) => {
    const [first, ...others] = outputs.map((o) => o[index]);
    if (first == null) return;
    if (others.some((other) => other != null && other !== first)) {
      errors.push(`${dir}: languages disagree on test ${index + 1}`);
    }
    if (first === "" || first === "[]") warnings.push(`${dir}: test ${index + 1} has empty output`);
    const isSql = input.languages.some((l) => l.language === "sql");
    if (!isSql && test.expected != null && normalizeOutput(test.expected) !== first) {
      errors.push(`${dir}: test ${index + 1} expected doesn't match the solution`);
    }
  });
  console.log(
    `${input.kind} ${problem.slug}: ${input.tests.length} tests × ${input.languages.map((l) => l.language).join(", ")}`,
  );
}

/** Like the lab's judge: rows compare by their values in column order, not their names. */
function sortRows(input: ProblemInput, rows: Record<string, unknown>[] | null) {
  const values = rows?.map((row) => JSON.stringify(Object.values(row))) ?? null;
  return input.compare === "rows_unordered" ? values?.sort() : values;
}

const target = resolve(process.argv[2] ?? ROOT);
const problems = loadAllProblems(ROOT);

if (isCourseDir(target)) {
  const course = loadCourse(target);
  checkCourse(course, problems);
  for (const lesson of course.lessons) {
    const exercise = lesson.input.exercise && problems.get(lesson.input.exercise);
    if (exercise) checkProblem(exercise);
  }
} else if (isProblemDir(target)) {
  checkProblem(loadProblem(target));
} else {
  for (const course of loadAllCourses(ROOT)) checkCourse(course, problems);
  for (const problem of problems.values()) checkProblem(problem);
}

for (const warning of warnings) console.warn(`warning  ${warning}`);
for (const error of errors) console.error(`error  ${error}`);
console.log(`\n${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
