import type { ActivityOverview, ProjectSummary } from "@codefrnd/shared";
import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

/** Queries read by more than one screen. Invalidate them by their `queryKey`. */
export const projectsQuery = queryOptions({
  queryKey: ["projects"],
  queryFn: () => apiFetch<ProjectSummary[]>("/projects"),
});

export const activityQuery = queryOptions({
  queryKey: ["activity"],
  queryFn: () => apiFetch<ActivityOverview>("/activity"),
});
