/**
 * Sends course and problem sources to the content API as drafts, the same way every time:
 * problems (validated by the lab), then the course and its lessons. Everything is upserted by
 * slug and unchanged content is left alone, so it's safe to run again after any fix. It never
 * publishes; that's done in Admin after reading the result as a learner.
 *   CODEFRND_API_KEY=cfk_… bun run content:push content/courses/python-beginners
 * Content that is already published can only be changed by a key with content:publish.
 */
import type { ContentCourse, ContentProblem } from "@codefrnd/shared";
import { readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  isCourseDir,
  isProblemDir,
  loadAllProblems,
  loadCourse,
  loadProblem,
  type ProblemSource,
} from "./content";

const ROOT = resolve(import.meta.dir, "../../../content");
const API = (process.env.CODEFRND_API_URL ?? "https://api.codefrnd.dev").replace(/\/+$/, "");
const KEY = process.env.CODEFRND_API_KEY;
const VALIDATION_TIMEOUT_MS = 5 * 60_000;

if (!KEY || !process.argv[2]) {
  console.error("Usage: CODEFRND_API_KEY=cfk_… bun run content:push <course or problem folder>");
  process.exit(1);
}

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API}/api/content${path}`, {
    method,
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${await res.text()}`);
  return (await res.json()) as T;
}

async function pushProblem({ slug, input }: ProblemSource) {
  let problem = await api<ContentProblem>("PUT", `/problems/by-slug/${slug}`, input);
  if (problem.validation === "failed") {
    problem = await api<ContentProblem>("POST", `/problems/${problem.id}/validate`);
  }
  const deadline = Date.now() + VALIDATION_TIMEOUT_MS;
  while (problem.validation === "pending" && Date.now() < deadline) {
    await Bun.sleep(2000);
    problem = await api<ContentProblem>("GET", `/problems/${problem.id}`);
  }
  if (problem.validation !== "passed") {
    console.error(`✗ ${slug}: validation ${problem.validation}`);
    console.error(JSON.stringify(problem.validationReport, null, 2));
    return false;
  }
  console.log(`✓ ${problem.kind} ${slug} (${problem.status})`);
  return true;
}

const target = resolve(process.argv[2]);
let failed = 0;

if (isProblemDir(target)) {
  if (!(await pushProblem(loadProblem(target)))) failed++;
} else if (isCourseDir(target)) {
  const course = loadCourse(target);
  const problems = loadAllProblems(ROOT);
  for (const lesson of course.lessons) {
    const exercise = lesson.input.exercise;
    if (!exercise) continue;
    const problem = problems.get(exercise);
    if (!problem) throw new Error(`${lesson.slug}: no folder for exercise ${exercise}`);
    if (!(await pushProblem(problem))) failed++;
  }
  // A lesson can't link an exercise that failed, so stop before the course.
  if (failed) {
    console.error(`\n${failed} exercise(s) failed validation. Fix them and run this again.`);
    process.exit(1);
  }

  const saved = await api<ContentCourse>("PUT", `/courses/by-slug/${course.slug}`, course.input);
  console.log(`✓ course ${course.slug} (${saved.status})`);
  for (const lesson of course.lessons) {
    await api("PUT", `/courses/${saved.id}/lessons/by-slug/${lesson.slug}`, lesson.input);
    console.log(`  ✓ ${lesson.input.position / 10}. ${lesson.input.title}`);
  }

  const local = new Set(course.lessons.map((l) => l.slug));
  const { lessons } = await api<ContentCourse>("GET", `/courses/${saved.id}`);
  const extra = lessons.filter((l) => !l.deletedAt && !local.has(l.slug));
  for (const lesson of extra) {
    console.warn(`! ${lesson.slug} is on the site but not in ${course.dir}: delete it in Admin`);
  }
} else {
  const dirs = readdirSync(target, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => join(target, entry.name))
    .filter(isProblemDir)
    .sort();
  if (!dirs.length) {
    console.error(`${target} has no course.json, problem.json or problem folders`);
    process.exit(1);
  }
  for (const dir of dirs) if (!(await pushProblem(loadProblem(dir)))) failed++;
}

process.exit(failed ? 1 : 0);
