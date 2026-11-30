import {
  canAccess,
  canOpenLesson,
  ErrorCode,
  LESSON_POINTS,
  type CourseAnalytics,
  type CourseOutline,
  type CourseSummary,
  type LanguageId,
  type LessonView,
  type Tier,
} from "@codefrnd/shared";
import type { Prisma } from "../../generated/prisma/client";
import { lower } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { recordFirstCompletion } from "../activity/activity.service";
import { getEntitlement, planRequired } from "../billing/billing.service";
import { getProblem } from "../practice/practice.service";

// Learners read courses and lessons that the content module publishes; they never write them.
// A lesson shows only while both it and its course are published.

const published = { status: "PUBLISHED", deletedAt: null } as const;

const courseInclude = {
  lessons: {
    where: published,
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      slug: true,
      title: true,
      section: true,
      estimatedMinutes: true,
      exerciseId: true,
    },
  },
} satisfies Prisma.CourseInclude;
type CourseRow = Prisma.CourseGetPayload<{ include: typeof courseInclude }>;

/** When the learner completed each of these lessons they have completed. */
async function completedLessons(userId: string, lessonIds: string[]) {
  const rows = await prisma.lessonProgress.findMany({
    where: { userId, lessonId: { in: lessonIds } },
    select: { lessonId: true, completedAt: true },
  });
  return new Map(rows.map((row) => [row.lessonId, row.completedAt]));
}

const tierOf = async (userId: string) => (await getEntitlement(userId)).tier;
const accessOf = (course: { access: CourseRow["access"]; freeLessons: number }) => ({
  access: lower(course.access),
  freeLessons: course.freeLessons,
});

function summarize(course: CourseRow, completed: Map<string, Date>, tier: Tier): CourseSummary {
  const next = course.lessons.find((l) => !completed.has(l.id));
  const studied = course.lessons.flatMap((l) => completed.get(l.id)?.getTime() ?? []);
  return {
    slug: course.slug,
    title: course.title,
    summary: course.summary,
    language: course.language as LanguageId,
    level: lower(course.level),
    access: lower(course.access),
    locked: !canAccess(tier, lower(course.access)),
    lessonCount: course.lessons.length,
    completedCount: course.lessons.filter((l) => completed.has(l.id)).length,
    estimatedMinutes: course.lessons.reduce((sum, l) => sum + l.estimatedMinutes, 0),
    nextLesson: next ? { slug: next.slug, title: next.title } : null,
    lastStudiedAt: studied.length ? new Date(Math.max(...studied)).toISOString() : null,
  };
}

async function findCourse(slug: string) {
  const course = await prisma.course.findFirst({
    where: { slug, ...published },
    include: courseInclude,
  });
  if (!course) throw notFound("Course");
  return course;
}

export async function listCourses(userId: string): Promise<CourseSummary[]> {
  const [courses, tier] = await Promise.all([
    prisma.course.findMany({
      where: published,
      include: courseInclude,
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    }),
    tierOf(userId),
  ]);
  const completed = await completedLessons(
    userId,
    courses.flatMap((c) => c.lessons.map((l) => l.id)),
  );
  return courses.filter((c) => c.lessons.length > 0).map((c) => summarize(c, completed, tier));
}

export async function getCourse(userId: string, slug: string): Promise<CourseOutline> {
  const [course, tier] = await Promise.all([findCourse(slug), tierOf(userId)]);
  const completed = await completedLessons(
    userId,
    course.lessons.map((l) => l.id),
  );
  const access = accessOf(course);
  const sections: CourseOutline["sections"] = [];
  for (const [index, lesson] of course.lessons.entries()) {
    const item = {
      slug: lesson.slug,
      title: lesson.title,
      estimatedMinutes: lesson.estimatedMinutes,
      hasExercise: lesson.exerciseId !== null,
      completed: completed.has(lesson.id),
      locked: !canOpenLesson(tier, access, index),
      preview: access.access !== "free" && index < access.freeLessons,
    };
    const last = sections.at(-1);
    if (last?.title === lesson.section) last.lessons.push(item);
    else sections.push({ title: lesson.section, lessons: [item] });
  }
  return {
    ...summarize(course, completed, tier),
    description: course.description,
    sections,
  };
}

export async function getLesson(
  userId: string,
  courseSlug: string,
  lessonSlug: string,
): Promise<LessonView> {
  const [course, tier] = await Promise.all([findCourse(courseSlug), tierOf(userId)]);
  const index = course.lessons.findIndex((l) => l.slug === lessonSlug);
  const listed = course.lessons[index];
  if (!listed) throw notFound("Lesson");
  if (!canOpenLesson(tier, accessOf(course), index)) throw planRequired(lower(course.access));
  const lesson = await prisma.lesson.findUniqueOrThrow({
    where: { id: listed.id },
    include: {
      exercise: { select: { slug: true, status: true, deletedAt: true } },
      progress: { where: { userId }, select: { completedAt: true } },
    },
  });
  const live = lesson.exercise?.status === "PUBLISHED" && !lesson.exercise.deletedAt;
  const neighbour = (i: number) => {
    const other = course.lessons[i];
    return other ? { slug: other.slug, title: other.title } : null;
  };

  return {
    slug: lesson.slug,
    title: lesson.title,
    section: lesson.section,
    body: lesson.body,
    estimatedMinutes: lesson.estimatedMinutes,
    completed: lesson.progress.length > 0,
    course: {
      slug: course.slug,
      title: course.title,
      language: course.language as LanguageId,
      editor: course.editor,
    },
    number: index + 1,
    lessonCount: course.lessons.length,
    previous: neighbour(index - 1),
    next: neighbour(index + 1),
    code: lesson.code,
    exercise: live && lesson.exercise ? await getProblem(userId, lesson.exercise.slug) : null,
  };
}

async function markCompleted(
  tx: Prisma.TransactionClient,
  userId: string,
  lessonId: string,
  timeZone: string,
  at: Date,
) {
  const { count } = await tx.lessonProgress.createMany({
    data: { userId, lessonId, completedAt: at },
    skipDuplicates: true,
  });
  if (count === 1) {
    await recordFirstCompletion(tx, userId, timeZone, "lesson", at, LESSON_POINTS);
  }
}

export async function courseAnalytics(courseId: string): Promise<CourseAnalytics> {
  const lessons = await prisma.lesson.findMany({
    where: { courseId, ...published },
    orderBy: [{ position: "asc" }, { createdAt: "asc" }],
    select: { id: true, title: true },
  });
  const lessonIds = lessons.map((l) => l.id);
  const [perLesson, perLearner] = await Promise.all([
    prisma.lessonProgress.groupBy({
      by: ["lessonId"],
      where: { lessonId: { in: lessonIds } },
      _count: true,
    }),
    prisma.lessonProgress.groupBy({
      by: ["userId"],
      where: { lessonId: { in: lessonIds } },
      _count: true,
    }),
  ]);
  return {
    learners: perLearner.length,
    finished: perLearner.filter((row) => row._count === lessons.length).length,
    lessons: lessons.map((lesson) => ({
      ...lesson,
      completed: perLesson.find((row) => row.lessonId === lesson.id)?._count ?? 0,
    })),
  };
}

/** A lesson without an exercise is completed by the learner saying so. */
export async function completeLesson(
  userId: string,
  timeZone: string,
  courseSlug: string,
  lessonSlug: string,
) {
  const [course, tier] = await Promise.all([findCourse(courseSlug), tierOf(userId)]);
  const index = course.lessons.findIndex((l) => l.slug === lessonSlug);
  const lesson = course.lessons[index];
  if (!lesson) throw notFound("Lesson");
  if (!canOpenLesson(tier, accessOf(course), index)) throw planRequired(lower(course.access));
  if (lesson.exerciseId) {
    throw new AppError(ErrorCode.Conflict, "Solve the exercise to complete this lesson");
  }
  await prisma.$transaction((tx) => markCompleted(tx, userId, lesson.id, timeZone, new Date()));
}

/** Called when a learner first solves an exercise: completes the lesson it belongs to. */
export async function completeExerciseLesson(
  tx: Prisma.TransactionClient,
  userId: string,
  problemId: string,
  timeZone: string,
  at: Date,
) {
  const lesson = await tx.lesson.findUnique({
    where: { exerciseId: problemId },
    select: { id: true },
  });
  if (lesson) await markCompleted(tx, userId, lesson.id, timeZone, at);
}

/** A lesson's exercise opens with its lesson. Practice asks before showing or grading one. */
export async function assertExerciseOpen(userId: string, problemId: string) {
  const lesson = await prisma.lesson.findUnique({
    where: { exerciseId: problemId },
    select: { id: true, courseId: true },
  });
  if (!lesson) return;
  const [course, tier] = await Promise.all([
    prisma.course.findFirst({
      where: { id: lesson.courseId, ...published },
      include: courseInclude,
    }),
    tierOf(userId),
  ]);
  if (!course) return;
  const index = course.lessons.findIndex((l) => l.id === lesson.id);
  if (index >= 0 && !canOpenLesson(tier, accessOf(course), index)) {
    throw planRequired(lower(course.access));
  }
}
