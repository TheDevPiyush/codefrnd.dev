import {
  canAccess,
  DEFAULT_TEST_TIME_LIMIT_MS,
  DIFFICULTIES,
  ErrorCode,
  solvePoints,
  type LanguageId,
  type Page,
  type ProblemAnalytics,
  type PracticeProblemsQuerySchema,
  type PracticeProgress,
  type ProblemListItem,
  type ProblemView,
  type RunFinishedJob,
  type SubmissionSummary,
  type SubmitCodeSchema,
  type Tier,
} from "@codefrnd/shared";
import type { z } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { cached } from "../../lib/cache";
import { lower, upper } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import { recordFirstCompletion } from "../activity/activity.service";
import { getEntitlement, planRequired } from "../billing/billing.service";
import { startGradedRun } from "../lab/lab.service";
import { assertExerciseOpen, completeExerciseLesson } from "../learn/learn.service";
import { ensurePracticeWorkspace, listPracticeWorkspaces } from "../projects/projects.service";

// Learners read problems that the content module publishes; they never write them.

const PAGE_SIZE = 30;
const VIEW_TTL_SECONDS = 300;
/** Dropped by the content module whenever a problem changes. */
export const problemViewCacheKey = (slug: string) => `practice:problem:${slug}`;

type Files = { path: string; content: string }[];

const published = { status: "PUBLISHED", deletedAt: null } satisfies Prisma.ProblemWhereInput;

type SharedView = Omit<ProblemView, "solved" | "drafts"> & { id: string; access: Tier };

/** What every learner sees of a problem: cached, since it is the same for all of them. */
function loadView(slug: string): Promise<SharedView | null> {
  return cached(problemViewCacheKey(slug), VIEW_TTL_SECONDS, async () => {
    const row = await prisma.problem.findFirst({
      where: { slug, ...published },
      include: {
        languages: { orderBy: { language: "asc" } },
        tests: { orderBy: { position: "asc" } },
      },
    });
    if (!row) return null;
    return {
      id: row.id,
      access: lower(row.access),
      slug: row.slug,
      kind: lower(row.kind),
      title: row.title,
      difficulty: lower(row.difficulty),
      tags: row.tags,
      statement: row.statement,
      hints: row.hints,
      languages: row.languages.map((lang) => ({
        language: lang.language as LanguageId,
        entryPath: lang.entryPath,
        starterFiles: lang.starterFiles as Files,
      })),
      samples: row.tests
        .filter((test) => test.isSample)
        .map((test) => ({
          input: test.input,
          expected: test.expected ?? "",
          ...(test.explanation && { explanation: test.explanation }),
        })),
      compare: lower(row.compare),
      testCount: row.tests.length,
      timeLimitMs: row.timeLimitMs ?? DEFAULT_TEST_TIME_LIMIT_MS,
    };
  });
}

/** Finds a problem the learner's tier opens; an exercise opens with its lesson. */
async function findView(userId: string, slug: string) {
  const view = await loadView(slug);
  if (!view) throw notFound("Problem");
  await assertCanOpen(userId, { id: view.id, kind: view.kind, access: view.access });
  return view;
}

async function assertCanOpen(
  userId: string,
  problem: { id: string; kind: ProblemView["kind"]; access: Tier },
) {
  if (problem.kind === "exercise") {
    await assertExerciseOpen(userId, problem.id);
  } else if (!canAccess((await getEntitlement(userId)).tier, problem.access)) {
    throw planRequired(problem.access);
  }
}

export async function listProblems(
  userId: string,
  { kind, difficulty, status, q, cursor }: z.output<typeof PracticeProblemsQuerySchema>,
): Promise<Page<ProblemListItem>> {
  const solvedByUser = { userId, status: "SOLVED" } as const;
  const { tier } = await getEntitlement(userId);
  const rows = await prisma.problem.findMany({
    where: {
      ...published,
      kind: upper(kind),
      ...(difficulty && { difficulty: upper(difficulty) }),
      ...(status === "solved" && { progress: { some: solvedByUser } }),
      ...(status === "unsolved" && { progress: { none: solvedByUser } }),
      ...(q && {
        OR: [{ title: { contains: q, mode: "insensitive" } }, { tags: { has: q } }],
      }),
    },
    select: {
      id: true,
      slug: true,
      kind: true,
      title: true,
      difficulty: true,
      tags: true,
      access: true,
      progress: { where: { userId }, select: { status: true } },
    },
    orderBy: [{ difficulty: "asc" }, { createdAt: "asc" }, { id: "asc" }],
    take: PAGE_SIZE + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });
  const items = rows.slice(0, PAGE_SIZE);
  return {
    items: items.map((row) => ({
      slug: row.slug,
      kind: lower(row.kind),
      title: row.title,
      difficulty: lower(row.difficulty),
      tags: row.tags,
      status: row.progress[0] ? lower(row.progress[0].status) : null,
      access: lower(row.access),
      locked: !canAccess(tier, lower(row.access)),
    })),
    nextCursor: rows.length > PAGE_SIZE ? (items.at(-1)?.id ?? null) : null,
  };
}

export async function getProgress(userId: string): Promise<PracticeProgress> {
  const where = {
    ...published,
    kind: { in: ["PUZZLE", "DRILL"] },
  } satisfies Prisma.ProblemWhereInput;
  const [totals, solved] = await Promise.all([
    prisma.problem.groupBy({ by: ["kind", "difficulty"], where, _count: true }),
    prisma.problem.groupBy({
      by: ["kind", "difficulty"],
      where: { ...where, progress: { some: { userId, status: "SOLVED" } } },
      _count: true,
    }),
  ]);
  const empty = () =>
    Object.fromEntries(
      DIFFICULTIES.map((d) => [d, { solved: 0, total: 0 }]),
    ) as PracticeProgress["puzzle"];
  const progress: PracticeProgress = { puzzle: empty(), drill: empty() };
  for (const row of totals) {
    if (row.kind !== "EXERCISE")
      progress[lower(row.kind)][lower(row.difficulty)].total = row._count;
  }
  for (const row of solved) {
    if (row.kind !== "EXERCISE")
      progress[lower(row.kind)][lower(row.difficulty)].solved = row._count;
  }
  return progress;
}

export async function getProblem(userId: string, slug: string): Promise<ProblemView> {
  const { id, access: _access, ...view } = await findView(userId, slug);
  const [progress, drafts] = await Promise.all([
    prisma.problemProgress.findUnique({
      where: { userId_problemId: { userId, problemId: id } },
      select: { status: true },
    }),
    listPracticeWorkspaces(userId, id),
  ]);
  return { ...view, solved: progress?.status === "SOLVED", drafts };
}

/** The workspace that keeps the learner's code for this problem in `language`. */
export async function startDraft(userId: string, slug: string, language: LanguageId) {
  const view = await findView(userId, slug);
  const lang = view.languages.find((l) => l.language === language);
  if (!lang)
    throw new AppError(ErrorCode.BadRequest, "This problem isn't offered in that language");
  const workspaceId = await ensurePracticeWorkspace({
    ownerId: userId,
    problemId: view.id,
    name: view.title,
    language,
    entryPath: lang.entryPath,
    files: lang.starterFiles,
  });
  return { workspaceId };
}

/** Grades the learner's code: the examples only, or every test as a saved submission. */
export async function submit(
  userId: string,
  slug: string,
  { language, files, mode }: z.output<typeof SubmitCodeSchema>,
) {
  const problem = await prisma.problem.findFirst({
    where: { slug, ...published },
    include: { languages: true, tests: { orderBy: { position: "asc" } } },
  });
  if (!problem) throw notFound("Problem");
  await assertCanOpen(userId, {
    id: problem.id,
    kind: lower(problem.kind),
    access: lower(problem.access),
  });
  // Tests that changed since publishing may not have their expected output yet.
  if (problem.validation !== "PASSED") {
    throw new AppError(ErrorCode.Conflict, "This problem is being updated. Try again in a minute.");
  }
  const lang = problem.languages.find((l) => l.language === language);
  if (!lang)
    throw new AppError(ErrorCode.BadRequest, "This problem isn't offered in that language");
  if (!files.some((file) => file.path === lang.entryPath)) {
    throw new AppError(ErrorCode.BadRequest, `Include ${lang.entryPath}`);
  }

  const tests = mode === "samples" ? problem.tests.filter((t) => t.isSample) : problem.tests;
  const runId = await startGradedRun({
    userId,
    purpose: { type: "submission", problemId: problem.id, version: problem.version, mode },
    language,
    entryPath: lang.entryPath,
    files,
    grading: {
      tests: tests.map((test) => ({
        input: test.input,
        expected: test.expected,
        sample: test.isSample,
      })),
      compare: lower(problem.compare),
      setupSql: problem.setupSql,
      stopAtFirstFailure: mode === "all",
    },
    timeLimitMs: problem.timeLimitMs,
    memoryMb: problem.memoryMb,
  });
  if (mode === "all") {
    await prisma.submission.create({
      data: {
        id: runId,
        userId,
        problemId: problem.id,
        problemVersion: problem.version,
        language,
        files,
        total: tests.length,
      },
    });
  }
  return { runId };
}

/**
 * Called by the lab results consumer, in the same transaction that saves the run, so a retried
 * result is never counted twice. The first accepted submission solves the problem for good, and
 * solving a lesson's exercise completes the lesson.
 */
export async function recordSubmissionResult(
  tx: Prisma.TransactionClient,
  { runId, userId, purpose, result, finishedAt }: RunFinishedJob,
  timeZone: string,
) {
  if (purpose.type !== "submission" || purpose.mode !== "all") return;
  const { grading } = result;
  const verdict = grading?.verdict ?? "error";
  const { problem } = await tx.submission.update({
    where: { id: runId },
    data: {
      verdict: upper(verdict),
      passed: grading?.passed ?? 0,
      timeMs: grading?.timeMs ?? null,
      memoryBytes: grading?.memoryBytes ?? null,
      result: grading ? { ...grading } : Prisma.DbNull,
    },
    select: { problem: { select: { kind: true, difficulty: true } } },
  });
  // The lab failed, not the learner: it isn't an attempt.
  if (verdict === "error") return;

  const key = { userId_problemId: { userId, problemId: purpose.problemId } };
  const before = await tx.problemProgress.findUnique({
    where: key,
    select: { status: true, attempts: true },
  });
  const accepted = verdict === "accepted";
  const solvedNow = accepted && before?.status !== "SOLVED";
  const solvedAt = new Date(finishedAt);
  const { attempts } = await tx.problemProgress.upsert({
    where: key,
    create: {
      userId,
      problemId: purpose.problemId,
      status: accepted ? "SOLVED" : "ATTEMPTED",
      attempts: 1,
      solvedAt: accepted ? solvedAt : null,
      solvedOnAttempt: accepted ? 1 : null,
    },
    update: {
      attempts: { increment: 1 },
      ...(solvedNow && {
        status: "SOLVED",
        solvedAt,
        solvedOnAttempt: (before?.attempts ?? 0) + 1,
      }),
    },
    select: { attempts: true },
  });
  if (!solvedNow) return;
  if (problem.kind === "EXERCISE") {
    await completeExerciseLesson(tx, userId, purpose.problemId, timeZone, solvedAt);
  } else {
    const points = solvePoints(lower(problem.difficulty), attempts);
    await recordFirstCompletion(tx, userId, timeZone, lower(problem.kind), solvedAt, points);
  }
}

const RECENT_LEARNERS = 100;

export async function problemAnalytics(problemId: string): Promise<ProblemAnalytics> {
  const graded = { problemId, verdict: { not: null } } satisfies Prisma.SubmissionWhereInput;
  const [statuses, tries, verdicts, languages, recent] = await Promise.all([
    prisma.problemProgress.groupBy({ by: ["status"], where: { problemId }, _count: true }),
    prisma.problemProgress.groupBy({
      by: ["solvedOnAttempt"],
      where: { problemId, status: "SOLVED" },
      _count: true,
    }),
    prisma.submission.groupBy({ by: ["verdict"], where: graded, _count: true }),
    prisma.submission.groupBy({ by: ["language"], where: graded, _count: true }),
    prisma.problemProgress.findMany({
      where: { problemId },
      orderBy: { updatedAt: "desc" },
      take: RECENT_LEARNERS,
      include: { user: { select: { username: true, displayName: true, avatarUrl: true } } },
    }),
  ]);

  const triesToSolve = [1, 2, 3, 4, 5].map((n) =>
    tries
      .filter((row) => Math.min(row.solvedOnAttempt ?? 1, 5) === n)
      .reduce((sum, row) => sum + row._count, 0),
  );
  const byCount = (a: { count: number }, b: { count: number }) => b.count - a.count;
  return {
    learners: statuses.reduce((sum, row) => sum + row._count, 0),
    solved: statuses.find((row) => row.status === "SOLVED")?._count ?? 0,
    submissions: verdicts.reduce((sum, row) => sum + row._count, 0),
    triesToSolve,
    verdicts: verdicts
      .flatMap((row) => (row.verdict ? [{ verdict: lower(row.verdict), count: row._count }] : []))
      .sort(byCount),
    languages: languages
      .map((row) => ({ language: row.language as LanguageId, count: row._count }))
      .sort(byCount),
    recent: recent.map((row) => ({
      user: row.user,
      status: lower(row.status),
      attempts: row.attempts,
      solvedOnAttempt: row.solvedOnAttempt,
      solvedAt: row.solvedAt?.toISOString() ?? null,
      lastAttemptAt: row.updatedAt.toISOString(),
    })),
  };
}

export async function listSubmissions(userId: string, slug: string): Promise<SubmissionSummary[]> {
  // The learner's own history stays readable, whatever their tier is now.
  const view = await loadView(slug);
  if (!view) throw notFound("Problem");
  const rows = await prisma.submission.findMany({
    where: { userId, problemId: view.id, verdict: { not: null } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  return rows.flatMap((row) =>
    row.verdict
      ? [
          {
            id: row.id,
            verdict: lower(row.verdict),
            language: row.language as LanguageId,
            passed: row.passed,
            total: row.total,
            timeMs: row.timeMs ?? 0,
            createdAt: row.createdAt.toISOString(),
          },
        ]
      : [],
  );
}
