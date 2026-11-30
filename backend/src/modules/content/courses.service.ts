import {
  ErrorCode,
  type ContentBulkStatusResult,
  type ContentCourse,
  type ContentCoursesQuerySchema,
  type ContentCourseSummary,
  type ContentLesson,
  type ContentLessonSummary,
  type ContentStatus,
  type CourseImportSchema,
  type CoursePatchSchema,
  type CourseInput,
  type LanguageId,
  type LessonInput,
  type LessonPatchSchema,
  type Page,
} from "@codefrnd/shared";
import type { z } from "zod";
import type { Prisma } from "../../generated/prisma/client";
import type { Actor } from "../../lib/actor";
import { lower, upper } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import {
  authorInclude,
  authorOf,
  creatorColumns,
  listRevisions,
  recordChange,
  rethrowSlugTaken,
  revisionInput,
  statusData,
} from "./content.history";
import { assertCanChangeStatus, assertCanEdit } from "./content.policy";
import { setProblemStatus } from "./problems.service";

const PAGE_SIZE = 25;
const reviewerInclude = { reviewedBy: { select: { id: true, username: true } } } as const;

const lessonInclude = {
  ...authorInclude,
  ...reviewerInclude,
  exercise: { select: { id: true, slug: true, status: true } },
} satisfies Prisma.LessonInclude;
type LessonRow = Prisma.LessonGetPayload<{ include: typeof lessonInclude }>;

const courseInclude = {
  ...authorInclude,
  ...reviewerInclude,
  lessons: { include: lessonInclude, orderBy: [{ position: "asc" }, { createdAt: "asc" }] },
} satisfies Prisma.CourseInclude;
type CourseRow = Prisma.CourseGetPayload<{ include: typeof courseInclude }>;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// ---- Courses

function courseInputOf(row: CourseRow): CourseInput {
  return {
    title: row.title,
    summary: row.summary,
    description: row.description,
    language: row.language as LanguageId,
    level: lower(row.level),
    access: lower(row.access),
    freeLessons: row.freeLessons,
    editor: row.editor,
  };
}

function toCourseSummary(
  row: Prisma.CourseGetPayload<{ include: typeof authorInclude }>,
  lessonCount: number,
): ContentCourseSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    language: row.language as LanguageId,
    level: lower(row.level),
    access: lower(row.access),
    status: lower(row.status),
    source: lower(row.source),
    author: authorOf(row),
    lessonCount,
    deletedAt: row.deletedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toContentCourse(row: CourseRow): ContentCourse {
  return {
    ...toCourseSummary(row, row.lessons.filter((l) => !l.deletedAt).length),
    input: courseInputOf(row),
    lessons: row.lessons.map(toLessonSummary),
    reviewedBy: row.reviewedBy,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

function recordCourseChange(
  tx: Prisma.TransactionClient,
  actor: Actor,
  row: CourseRow,
  action: string,
  metadata?: Prisma.InputJsonObject,
) {
  const entity = { type: "course" as const, ...row, input: courseInputOf(row) };
  return recordChange(tx, actor, entity, action, metadata);
}

async function findCourse(where: Prisma.CourseWhereUniqueInput): Promise<CourseRow> {
  const row = await prisma.course.findUnique({ where, include: courseInclude });
  if (!row) throw notFound("Course");
  return row;
}

const courseData = ({ access, ...input }: CourseInput) => ({
  ...input,
  level: upper(input.level),
  ...(access && { access: upper(access) }),
});

/** The one write path for a course's own content (its lessons are saved one by one). */
async function saveCourse(
  actor: Actor,
  existing: CourseRow | null,
  slug: string,
  input: CourseInput,
  action: "create" | "update" | "revert",
): Promise<CourseRow> {
  // Left out, access stays as it is, so an integration rewriting the text never unlocks a course.
  input = {
    ...input,
    access: input.access ?? (existing ? lower(existing.access) : "free"),
    freeLessons: input.freeLessons ?? existing?.freeLessons ?? 0,
    editor: input.editor ?? existing?.editor ?? true,
  };
  if (existing) {
    assertCanEdit(actor, existing);
    if (existing.slug === slug && same(courseInputOf(existing), input)) return existing;
  }
  return prisma.$transaction((tx) => writeCourse(tx, actor, existing, slug, input, action));
}

async function writeCourse(
  tx: Prisma.TransactionClient,
  actor: Actor,
  existing: CourseRow | null,
  slug: string,
  input: CourseInput,
  action: "create" | "update" | "revert",
  metadata?: Prisma.InputJsonObject,
) {
  const row = existing
    ? await tx.course.update({
        where: { id: existing.id },
        data: { ...courseData(input), slug },
        include: courseInclude,
      })
    : await tx.course.create({
        data: {
          ...courseData(input),
          slug,
          position: await nextCoursePosition(tx),
          ...creatorColumns(actor),
        },
        include: courseInclude,
      });
  await recordCourseChange(tx, actor, row, action, metadata);
  return row;
}

export async function listCourses({
  status,
  source,
  deleted,
  q,
  cursor,
}: z.output<typeof ContentCoursesQuerySchema>): Promise<Page<ContentCourseSummary>> {
  const rows = await prisma.course.findMany({
    where: {
      deletedAt: deleted ? { not: null } : null,
      ...(status && { status: upper(status) }),
      ...(source && { source: upper(source) }),
      ...(q && { title: { contains: q, mode: "insensitive" } }),
    },
    include: { ...authorInclude, _count: { select: { lessons: { where: { deletedAt: null } } } } },
    orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });
  const items = rows.slice(0, PAGE_SIZE).map((row) => toCourseSummary(row, row._count.lessons));
  return { items, nextCursor: rows.length > PAGE_SIZE ? (items.at(-1)?.id ?? null) : null };
}

/** A new course goes to the end of the catalog. */
async function nextCoursePosition(tx: Prisma.TransactionClient) {
  const { _max } = await tx.course.aggregate({ _max: { position: true } });
  return (_max.position ?? 0) + 10;
}

/** Every course not in the trash, in catalog order (learners see each level's courses apart). */
export async function listCourseOrder(): Promise<ContentCourseSummary[]> {
  const rows = await prisma.course.findMany({
    where: { deletedAt: null },
    include: { ...authorInclude, _count: { select: { lessons: { where: { deletedAt: null } } } } },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
  });
  return rows.map((row) => toCourseSummary(row, row._count.lessons));
}

export async function reorderCourses(actor: Actor, order: string[]) {
  const rows = await prisma.course.findMany({
    where: { id: { in: order }, deletedAt: null },
    include: courseInclude,
  });
  if (new Set(order).size !== order.length || rows.length !== order.length) {
    throw new AppError(
      ErrorCode.BadRequest,
      "List each course once, and only courses that aren't in the trash",
    );
  }
  // The listed courses swap places among the positions they already hold.
  const slots = rows.map((row) => row.position).sort((a, b) => a - b);
  const moved = order.flatMap((id, i) => {
    const course = rows.find((row) => row.id === id);
    const position = slots[i] ?? 0;
    return course && course.position !== position ? [{ course, position }] : [];
  });
  for (const { course } of moved) assertCanEdit(actor, course);

  await prisma.$transaction(async (tx) => {
    for (const { course, position } of moved) {
      const row = await tx.course.update({
        where: { id: course.id },
        data: { position },
        include: courseInclude,
      });
      await recordCourseChange(tx, actor, row, "reorder", { position });
    }
  });
  return listCourseOrder();
}

export async function getCourse(where: { id: string } | { slug: string }) {
  return toContentCourse(await findCourse(where));
}

export async function upsertCourse(actor: Actor, slug: string, input: CourseInput) {
  const existing = await prisma.course.findUnique({ where: { slug }, include: courseInclude });
  const row = await saveCourse(actor, existing, slug, input, existing ? "update" : "create").catch(
    rethrowSlugTaken,
  );
  return { course: toContentCourse(row), created: !existing };
}

export async function patchCourse(
  actor: Actor,
  id: string,
  { slug, ...patch }: z.output<typeof CoursePatchSchema>,
) {
  const existing = await findCourse({ id });
  const input = { ...courseInputOf(existing), ...patch };
  const row = await saveCourse(actor, existing, slug ?? existing.slug, input, "update").catch(
    rethrowSlugTaken,
  );
  return toContentCourse(row);
}

export async function setCourseStatus(actor: Actor, id: string, status: ContentStatus) {
  const existing = await findCourse({ id });
  const to = upper(status);
  assertCanChangeStatus(actor, existing, to);
  if (existing.status === to) return toContentCourse(existing);
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.course.update({
      where: { id },
      data: statusData(actor, to),
      include: courseInclude,
    });
    await recordCourseChange(tx, actor, updated, "status", {
      from: lower(existing.status),
      to: status,
    });
    return updated;
  });
  return toContentCourse(row);
}

/** Soft delete: the course and all its lessons are hidden until it is restored. */
export async function setCourseDeleted(actor: Actor, id: string, deleted: boolean) {
  const existing = await findCourse({ id });
  if (Boolean(existing.deletedAt) === deleted) return toContentCourse(existing);
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.course.update({
      where: { id },
      data: { deletedAt: deleted ? new Date() : null },
      include: courseInclude,
    });
    await recordCourseChange(tx, actor, updated, deleted ? "delete" : "restore");
    return updated;
  });
  return toContentCourse(row);
}

export function listCourseRevisions(id: string) {
  return listRevisions("course", id);
}

export async function restoreCourseRevision(actor: Actor, id: string, revisionId: string) {
  const existing = await findCourse({ id });
  const input = await revisionInput<CourseInput>("course", id, revisionId);
  return toContentCourse(await saveCourse(actor, existing, existing.slug, input, "revert"));
}

// ---- Lessons

function normalizeLesson(input: LessonInput): LessonInput {
  return {
    title: input.title,
    section: input.section,
    position: input.position,
    body: input.body,
    estimatedMinutes: input.estimatedMinutes,
    code: input.code ?? null,
    exercise: input.exercise ?? null,
  };
}

function lessonInputOf(row: LessonRow): LessonInput {
  return normalizeLesson({ ...row, exercise: row.exercise?.slug ?? null });
}

function toLessonSummary(row: LessonRow): ContentLessonSummary {
  return {
    id: row.id,
    courseId: row.courseId,
    slug: row.slug,
    title: row.title,
    section: row.section,
    position: row.position,
    exercise: row.exercise?.slug ?? null,
    status: lower(row.status),
    source: lower(row.source),
    author: authorOf(row),
    deletedAt: row.deletedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
  };
}

function toContentLesson(row: LessonRow): ContentLesson {
  return {
    ...toLessonSummary(row),
    input: lessonInputOf(row),
    reviewedBy: row.reviewedBy,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    createdAt: row.createdAt.toISOString(),
  };
}

function recordLessonChange(
  tx: Prisma.TransactionClient,
  actor: Actor,
  row: LessonRow,
  action: string,
  metadata?: Prisma.InputJsonObject,
) {
  const entity = { type: "lesson" as const, ...row, input: lessonInputOf(row) };
  return recordChange(tx, actor, entity, action, { courseId: row.courseId, ...metadata });
}

async function findLesson(id: string): Promise<LessonRow> {
  const row = await prisma.lesson.findUnique({ where: { id }, include: lessonInclude });
  if (!row) throw notFound("Lesson");
  return row;
}

const invalidExercise = (message: string) =>
  new AppError(ErrorCode.BadRequest, message, { field: "exercise" });

/** The exercise a lesson points at: a live problem of kind exercise, in the course's language. */
async function resolveExercise(slug: string | null, courseLanguage: string, lessonId?: string) {
  if (!slug) return null;
  const problem = await prisma.problem.findUnique({
    where: { slug },
    select: { id: true, kind: true, deletedAt: true, languages: true, lesson: true },
  });
  if (!problem || problem.deletedAt) throw invalidExercise(`No problem has the slug "${slug}"`);
  if (problem.kind !== "EXERCISE") throw invalidExercise(`"${slug}" isn't an exercise`);
  if (!problem.languages.some((l) => l.language === courseLanguage)) {
    throw invalidExercise(`"${slug}" can't be solved in ${courseLanguage}`);
  }
  if (problem.lesson && problem.lesson.id !== lessonId) {
    throw invalidExercise(`"${slug}" already belongs to another lesson`);
  }
  return problem.id;
}

/** The one write path for a lesson's content: create, upsert, patch and revision restore. */
async function saveLesson(
  actor: Actor,
  course: { id: string; language: string; deletedAt: Date | null },
  existing: LessonRow | null,
  slug: string,
  raw: LessonInput,
  action: "create" | "update" | "revert",
): Promise<LessonRow> {
  const input = normalizeLesson(raw);
  if (course.deletedAt) {
    throw new AppError(ErrorCode.Conflict, "This course is deleted. Restore it first.");
  }
  if (existing) {
    assertCanEdit(actor, existing);
    if (existing.slug === slug && same(lessonInputOf(existing), input)) return existing;
  }
  const exerciseId = await resolveExercise(input.exercise ?? null, course.language, existing?.id);
  return prisma.$transaction((tx) =>
    writeLesson(tx, actor, course.id, existing, slug, input, exerciseId, action),
  );
}

async function writeLesson(
  tx: Prisma.TransactionClient,
  actor: Actor,
  courseId: string,
  existing: LessonRow | null,
  slug: string,
  { exercise: _slug, ...fields }: LessonInput,
  exerciseId: string | null,
  action: "create" | "update" | "revert",
  metadata?: Prisma.InputJsonObject,
) {
  const data = { ...fields, slug, exerciseId };
  const row = existing
    ? await tx.lesson.update({ where: { id: existing.id }, data, include: lessonInclude })
    : await tx.lesson.create({
        data: { ...data, courseId, ...creatorColumns(actor) },
        include: lessonInclude,
      });
  await recordLessonChange(tx, actor, row, action, metadata);
  return row;
}

/**
 * A whole course from a spreadsheet, all or nothing: the course and every lesson are created in
 * one transaction, through the same writes (and revisions) as one-by-one saves. All drafts.
 */
export async function importCourse(
  actor: Actor,
  { slug, course, lessons }: z.output<typeof CourseImportSchema>,
) {
  if (await prisma.course.findUnique({ where: { slug }, select: { id: true } })) {
    throw new AppError(ErrorCode.Conflict, `A course with the slug "${slug}" already exists`, {
      field: "slug",
    });
  }
  const exerciseIds = await Promise.all(
    lessons.map((lesson, i) =>
      resolveExercise(lesson.exercise ?? null, course.language).catch((err: unknown) => {
        if (err instanceof AppError) {
          throw new AppError(err.code, `Lesson ${i + 1}: ${err.message}`, {
            lesson: i,
            field: "exercise",
          });
        }
        throw err;
      }),
    ),
  );
  const input = {
    ...course,
    access: course.access ?? "free",
    freeLessons: course.freeLessons ?? 0,
    editor: course.editor ?? true,
  };
  const row = await prisma
    .$transaction(
      async (tx) => {
        const created = await writeCourse(tx, actor, null, slug, input, "create", {
          imported: true,
        });
        for (const [i, { slug: lessonSlug, ...lesson }] of lessons.entries()) {
          const lessonInput = normalizeLesson({ ...lesson, position: i });
          await writeLesson(
            tx,
            actor,
            created.id,
            null,
            lessonSlug,
            lessonInput,
            exerciseIds[i] ?? null,
            "create",
            { imported: true },
          );
        }
        return created;
      },
      { timeout: 60_000 },
    )
    .catch(rethrowSlugTaken);
  return getCourse({ id: row.id });
}

/** Create or replace a lesson by its slug within the course. New lessons are always drafts. */
export async function upsertLesson(
  actor: Actor,
  courseId: string,
  slug: string,
  input: LessonInput,
) {
  const course = await findCourse({ id: courseId });
  const existing = await prisma.lesson.findUnique({
    where: { courseId_slug: { courseId, slug } },
    include: lessonInclude,
  });
  const action = existing ? "update" : "create";
  const row = await saveLesson(actor, course, existing, slug, input, action).catch(
    rethrowSlugTaken,
  );
  return { lesson: toContentLesson(row), created: !existing };
}

export async function getLesson(id: string) {
  return toContentLesson(await findLesson(id));
}

export async function patchLesson(
  actor: Actor,
  id: string,
  { slug, ...patch }: z.output<typeof LessonPatchSchema>,
) {
  const existing = await findLesson(id);
  const course = await findCourse({ id: existing.courseId });
  const input = { ...lessonInputOf(existing), ...patch };
  const row = await saveLesson(
    actor,
    course,
    existing,
    slug ?? existing.slug,
    input,
    "update",
  ).catch(rethrowSlugTaken);
  return toContentLesson(row);
}

export async function setLessonStatus(actor: Actor, id: string, status: ContentStatus) {
  const existing = await findLesson(id);
  const to = upper(status);
  const blocker =
    existing.exercise && existing.exercise.status !== "PUBLISHED"
      ? `Publish its exercise "${existing.exercise.slug}" first.`
      : undefined;
  assertCanChangeStatus(actor, existing, to, blocker);
  if (existing.status === to) return toContentLesson(existing);
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.lesson.update({
      where: { id },
      data: statusData(actor, to),
      include: lessonInclude,
    });
    await recordLessonChange(tx, actor, updated, "status", {
      from: lower(existing.status),
      to: status,
    });
    return updated;
  });
  return toContentLesson(row);
}

/**
 * Lessons of one course, in course order. Publishing a lesson publishes its exercise first when
 * that is still a draft, since a lesson can't go live before its exercise.
 */
export async function setLessonsStatus(
  actor: Actor,
  courseId: string,
  ids: string[],
  status: ContentStatus,
): Promise<ContentBulkStatusResult> {
  const course = await findCourse({ id: courseId });
  const wanted = new Set(ids);
  const lessons = course.lessons.filter((l) => wanted.has(l.id) && !l.deletedAt);
  const result: ContentBulkStatusResult = { done: 0, failed: [] };
  for (const id of wanted) {
    if (!lessons.some((l) => l.id === id)) {
      result.failed.push({ id, title: id, message: "Not a lesson of this course" });
    }
  }
  for (const lesson of lessons) {
    const { exercise } = lesson;
    let step = "";
    try {
      if (status === "published" && exercise && exercise.status !== "PUBLISHED") {
        step = `Its exercise "${exercise.slug}" can't be published: `;
        await setProblemStatus(actor, exercise.id, "published");
        step = "";
      }
      await setLessonStatus(actor, lesson.id, status);
      result.done++;
    } catch (err) {
      if (!(err instanceof AppError)) throw err;
      result.failed.push({ id: lesson.id, title: lesson.title, message: step + err.message });
    }
  }
  return result;
}

export async function setLessonDeleted(actor: Actor, id: string, deleted: boolean) {
  const existing = await findLesson(id);
  if (Boolean(existing.deletedAt) === deleted) return toContentLesson(existing);
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.lesson.update({
      where: { id },
      data: { deletedAt: deleted ? new Date() : null },
      include: lessonInclude,
    });
    await recordLessonChange(tx, actor, updated, deleted ? "delete" : "restore");
    return updated;
  });
  return toContentLesson(row);
}

/** Puts a course's lessons in a new order: one change per lesson that moved, all or nothing. */
export async function reorderLessons(actor: Actor, courseId: string, order: string[]) {
  const course = await findCourse({ id: courseId });
  if (course.deletedAt) {
    throw new AppError(ErrorCode.Conflict, "This course is deleted. Restore it first.");
  }
  const live = course.lessons.filter((l) => !l.deletedAt);
  const ids = new Set(order);
  if (ids.size !== order.length || ids.size !== live.length || live.some((l) => !ids.has(l.id))) {
    throw new AppError(ErrorCode.BadRequest, "List every lesson of the course exactly once");
  }
  const moved = order.flatMap((id, i) => {
    const lesson = live.find((l) => l.id === id);
    return lesson && lesson.position !== (i + 1) * 10 ? [{ lesson, position: (i + 1) * 10 }] : [];
  });
  for (const { lesson } of moved) assertCanEdit(actor, lesson);

  await prisma.$transaction(async (tx) => {
    for (const { lesson, position } of moved) {
      const row = await tx.lesson.update({
        where: { id: lesson.id },
        data: { position },
        include: lessonInclude,
      });
      await recordLessonChange(tx, actor, row, "reorder");
    }
  });
  return getCourse({ id: courseId });
}

export function listLessonRevisions(id: string) {
  return listRevisions("lesson", id);
}

export async function restoreLessonRevision(actor: Actor, id: string, revisionId: string) {
  const existing = await findLesson(id);
  const course = await findCourse({ id: existing.courseId });
  const input = await revisionInput<LessonInput>("lesson", id, revisionId);
  return toContentLesson(await saveLesson(actor, course, existing, existing.slug, input, "revert"));
}
