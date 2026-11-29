import type { CourseOutline, CourseSummary, LessonView } from "@codefrnd/shared";
import { queryOptions } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";

/** Every learn query sits under ["learn"], so finishing a lesson can refresh them all at once. */
export const coursesQuery = queryOptions({
  queryKey: ["learn", "courses"],
  queryFn: () => apiFetch<CourseSummary[]>("/courses"),
});

export const courseQuery = (slug: string) =>
  queryOptions({
    queryKey: ["learn", "course", slug],
    queryFn: () => apiFetch<CourseOutline>(`/courses/${slug}`),
  });

/** Not kept once the page is left: it carries the exercise's saved code, which the page changes. */
export const lessonQuery = (course: string, lesson: string) =>
  queryOptions({
    queryKey: ["learn", "lesson", course, lesson],
    queryFn: () => apiFetch<LessonView>(`/courses/${course}/lessons/${lesson}`),
    gcTime: 0,
  });

export const lessonHref = (course: string, lesson: string) => `/app/courses/${course}/${lesson}`;

/** The course levels as they appear in the URL (`/app/courses?level=…`). */
export const LEVEL_SLUGS = ["beginner", "intermediate", "advanced"] as const;
export type LevelSlug = (typeof LEVEL_SLUGS)[number];
