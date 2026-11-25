/**
 * Adds the sample practice problems and courses, validates them and publishes them. Safe to run
 * again: everything is upserted by its slug. Needs the API and a lab worker running, since
 * validation results come back through the API.
 *   bun run seed:content <admin-username>
 */
import { can, CourseInputSchema, LessonInputSchema, ProblemInputSchema } from "@codefrnd/shared";
import { prisma } from "../src/lib/prisma";
import { redis } from "../src/lib/redis";
import {
  setCourseStatus,
  setLessonStatus,
  upsertCourse,
  upsertLesson,
} from "../src/modules/content/courses.service";
import {
  getProblem,
  setProblemStatus,
  upsertProblem,
} from "../src/modules/content/problems.service";
import { closeLab } from "../src/modules/lab/lab.service";
import { loadProfile } from "../src/modules/me/me.service";
import { SAMPLE_COURSES, SAMPLE_EXERCISES } from "./sample-courses";
import { SAMPLE_PROBLEMS } from "./sample-problems";

const VALIDATION_TIMEOUT_MS = 120_000;

const [username] = process.argv.slice(2);
const owner = username
  ? await prisma.profile.findUnique({ where: { username: username.toLowerCase() } })
  : null;
const profile = owner ? await loadProfile(owner.id) : null;
if (!profile || !can(profile.role, "content:publish")) {
  console.error("Usage: bun run seed:content <username of a MOD or ADMIN>");
  process.exit(1);
}
const actor = { kind: "user", profile } as const;

let failed = 0;
for (const { slug, ...sample } of [...SAMPLE_PROBLEMS, ...SAMPLE_EXERCISES]) {
  const { problem } = await upsertProblem(actor, slug, ProblemInputSchema.parse(sample));
  let current = problem;
  const deadline = Date.now() + VALIDATION_TIMEOUT_MS;
  while (current.validation === "pending" && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    current = await getProblem({ id: problem.id });
  }

  if (current.validation !== "passed") {
    failed++;
    console.error(`✗ ${slug}: validation ${current.validation}`);
    console.error(JSON.stringify(current.validationReport, null, 2));
    continue;
  }
  if (current.status !== "published") await setProblemStatus(actor, problem.id, "published");
  console.log(
    `✓ ${current.kind} ${slug} (${current.input.languages.map((l) => l.language).join(", ")})`,
  );
}

for (const sample of SAMPLE_COURSES) {
  const { course } = await upsertCourse(actor, sample.slug, CourseInputSchema.parse(sample.course));
  for (const { slug, ...lesson } of sample.lessons) {
    const saved = await upsertLesson(actor, course.id, slug, LessonInputSchema.parse(lesson));
    if (saved.lesson.status !== "published") {
      await setLessonStatus(actor, saved.lesson.id, "published");
    }
  }
  if (course.status !== "published") await setCourseStatus(actor, course.id, "published");
  console.log(`✓ course ${sample.slug} (${sample.lessons.length} lessons)`);
}

await closeLab();
await Promise.allSettled([prisma.$disconnect(), redis.quit()]);
process.exit(failed ? 1 : 0);
