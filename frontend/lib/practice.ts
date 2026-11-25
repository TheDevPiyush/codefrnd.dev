import type {
  GradingMode,
  GradingResult,
  LanguageId,
  PracticeProgress,
  ProblemView,
  SubmissionSummary,
  TestOutcome,
} from "@codefrnd/shared";
import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { followRun } from "@/lib/lab";

/** Not kept once the page is left: it carries the learner's saved code, which the page then changes. */
export const problemQuery = (slug: string) =>
  queryOptions({
    queryKey: ["practice", "problem", slug],
    queryFn: () => apiFetch<ProblemView>(`/problems/${slug}`),
    gcTime: 0,
  });

export const submissionsQuery = (slug: string) =>
  queryOptions({
    queryKey: ["practice", "submissions", slug],
    queryFn: () => apiFetch<SubmissionSummary[]>(`/problems/${slug}/submissions`),
  });

export const practiceProgressQuery = queryOptions({
  queryKey: ["practice", "progress"],
  queryFn: () => apiFetch<PracticeProgress>("/problems/progress"),
});

export interface GradeRequest {
  mode: GradingMode;
  language: LanguageId;
  files: { path: string; content: string }[];
}

/** Grades code against a problem's examples or, as a submission, all of its tests. */
export async function gradeCode(
  slug: string,
  request: GradeRequest,
  onTest: (outcome: TestOutcome) => void,
  signal: AbortSignal,
): Promise<GradingResult> {
  const { runId } = await apiFetch<{ runId: string }>(`/problems/${slug}/submissions`, {
    method: "POST",
    body: JSON.stringify(request),
  });
  const result = await followRun(runId, { onTest }, signal);
  if (!result.grading) {
    throw new Error(result.message ?? "Couldn't grade your code. Please try again in a moment.");
  }
  return result.grading;
}
