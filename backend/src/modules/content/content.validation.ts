import type {
  LanguageId,
  OutputCompare,
  ProblemInput,
  RunFinishedJob,
  ValidationReport,
} from "@codefrnd/shared";
import { invalidate } from "../../lib/cache";
import { AppError } from "../../lib/errors";
import { logger } from "../../lib/logger";
import { prisma } from "../../lib/prisma";
import { startGradedRun } from "../lab/lab.service";
import { problemViewCacheKey } from "../practice/practice.service";

// Validation runs belong to no user: nothing is charged, saved as a lab run or counted as practice.
const VALIDATION_USER = "system";

type Files = ProblemInput["languages"][number]["solutionFiles"];

async function saveReport(
  problemId: string,
  version: number,
  validation: "PENDING" | "PASSED" | "FAILED",
  report: ValidationReport,
) {
  // Only for the version that was checked: an edit since then starts its own validation.
  await prisma.problem.updateMany({
    where: { id: problemId, version },
    data: { validation, validationReport: { ...report } },
  });
}

/** Runs one language's reference solution against every test, with the expected output known so far. */
async function validateLanguage(problemId: string, index: number) {
  const problem = await prisma.problem.findUnique({
    where: { id: problemId },
    include: {
      languages: { orderBy: { language: "asc" } },
      tests: { orderBy: { position: "asc" } },
    },
  });
  const lang = problem?.languages[index];
  if (!problem || !lang) return;

  try {
    await startGradedRun({
      userId: VALIDATION_USER,
      purpose: { type: "validation", problemId, version: problem.version },
      language: lang.language as LanguageId,
      entryPath: lang.entryPath,
      files: lang.solutionFiles as Files,
      grading: {
        tests: problem.tests.map((test) => ({
          input: test.input,
          expected: test.expected,
          sample: test.isSample,
        })),
        compare: problem.compare.toLowerCase() as OutputCompare,
        setupSql: problem.setupSql,
        stopAtFirstFailure: true,
      },
      timeLimitMs: problem.timeLimitMs,
      memoryMb: problem.memoryMb,
    });
  } catch (err) {
    const report = (problem.validationReport as ValidationReport | null) ?? {
      version: problem.version,
      languages: [],
    };
    const error = err instanceof AppError ? err.message : "Couldn't start validation.";
    await saveReport(problemId, problem.version, "FAILED", { ...report, error });
    if (!(err instanceof AppError)) logger.error({ err, problemId }, "starting validation failed");
  }
}

/**
 * Checks a problem by running its reference solutions, one language after another. The first
 * language's output fills in any expected output that was left out; every other language must
 * then agree with it. Publishing waits for this to pass.
 */
export async function startValidation(problemId: string, version: number) {
  await saveReport(problemId, version, "PENDING", { version, languages: [] });
  await validateLanguage(problemId, 0);
}

/** Called by the lab results consumer when a reference solution has run. */
export async function recordValidation({ purpose, language, result, outputs }: RunFinishedJob) {
  if (purpose.type !== "validation") return;
  const problem = await prisma.problem.findUnique({
    where: { id: purpose.problemId },
    include: {
      languages: { orderBy: { language: "asc" }, select: { language: true } },
      tests: { orderBy: { position: "asc" } },
    },
  });
  if (problem?.version !== purpose.version || problem.validation !== "PENDING") return;

  const previous = (problem.validationReport as ValidationReport | null)?.languages ?? [];
  const { grading } = result;
  if (!grading) {
    await saveReport(problem.id, problem.version, "FAILED", {
      version: problem.version,
      languages: previous,
      error: result.message ?? "The code runner couldn't run the reference solution.",
    });
    return;
  }

  const failedTest = grading.failed && problem.tests[grading.failed.index];
  const languages = [
    ...previous.filter((entry) => entry.language !== language),
    {
      language,
      verdict: grading.verdict,
      passed: grading.passed,
      total: grading.total,
      ...(grading.failed && {
        failed: {
          index: grading.failed.index,
          input: failedTest?.input ?? "",
          expected: failedTest?.expected ?? null,
          actual: outputs?.[grading.failed.index] ?? null,
          message: grading.failed.message,
        },
      }),
    },
  ];
  const accepted = grading.verdict === "accepted";
  const next = problem.languages.findIndex((l) => l.language === language) + 1;
  const done = !accepted || next >= problem.languages.length;

  await prisma.$transaction(async (tx) => {
    if (accepted) {
      for (const test of problem.tests) {
        const output = outputs?.[test.position];
        if (test.expected === null && output !== undefined) {
          await tx.problemTest.update({ where: { id: test.id }, data: { expected: output } });
        }
      }
    }
    await tx.problem.updateMany({
      where: { id: problem.id, version: problem.version },
      data: {
        validation: !accepted ? "FAILED" : done ? "PASSED" : "PENDING",
        validationReport: { version: problem.version, languages },
      },
    });
  });
  // Filled-in expected output shows up in the examples learners see.
  if (accepted) await invalidate(problemViewCacheKey(problem.slug));
  if (!done) await validateLanguage(problem.id, next);
}
