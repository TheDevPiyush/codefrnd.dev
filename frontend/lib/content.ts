import type {
  ContentCourse,
  ContentCourseSummary,
  ContentLesson,
  ContentProblem,
  ContentRevisionSummary,
  CourseAnalytics,
  ProblemAnalytics,
} from "@codefrnd/shared";
import { queryOptions } from "@tanstack/react-query";
import { apiFetch, ApiError } from "@/lib/api";

/** Every authoring query sits under ["content"], so a write can refresh them all at once. */
export const contentProblemQuery = (id: string) =>
  queryOptions({
    queryKey: ["content", "problem", id],
    queryFn: () => apiFetch<ContentProblem>(`/content/problems/${id}`),
    // Validation runs in the background after a save; follow it until it settles.
    refetchInterval: (query) => (query.state.data?.validation === "pending" ? 2000 : false),
  });

export const problemAnalyticsQuery = (id: string) =>
  queryOptions({
    queryKey: ["content", "problem", id, "analytics"],
    queryFn: () => apiFetch<ProblemAnalytics>(`/content/problems/${id}/analytics`),
  });

export const contentCourseQuery = (id: string) =>
  queryOptions({
    queryKey: ["content", "course", id],
    queryFn: () => apiFetch<ContentCourse>(`/content/courses/${id}`),
  });

/** Every course not in the trash, in catalog order. */
export const courseOrderQuery = queryOptions({
  queryKey: ["content", "courses", "order"],
  queryFn: () => apiFetch<ContentCourseSummary[]>("/content/courses/order"),
});

export const courseAnalyticsQuery = (id: string) =>
  queryOptions({
    queryKey: ["content", "course", id, "analytics"],
    queryFn: () => apiFetch<CourseAnalytics>(`/content/courses/${id}/analytics`),
  });

export const contentLessonQuery = (id: string) =>
  queryOptions({
    queryKey: ["content", "lesson", id],
    queryFn: () => apiFetch<ContentLesson>(`/content/lessons/${id}`),
  });

export const revisionsQuery = (path: string) =>
  queryOptions({
    queryKey: ["content", "revisions", path],
    queryFn: () => apiFetch<ContentRevisionSummary[]>(`${path}/revisions`),
  });

/** The API's message, with the first few field problems when the input didn't validate. */
export function contentErrorMessage(err: unknown, fallback: string) {
  if (!(err instanceof ApiError)) return fallback;
  if (!Array.isArray(err.details)) return err.message;
  const issues = (err.details as { path?: unknown[]; message?: string }[])
    .slice(0, 3)
    .map((issue) => `${(issue.path ?? []).join(".") || "input"}: ${issue.message ?? "invalid"}`);
  return issues.length ? issues.join("\n") : err.message;
}
