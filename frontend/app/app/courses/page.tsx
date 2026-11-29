import type { Metadata } from "next";
import { CourseList } from "@/components/courses/course-list";
import { LEVEL_SLUGS } from "@/lib/courses";

export const metadata: Metadata = { title: "Courses" };

export default async function CoursesPage({ searchParams }: PageProps<"/app/courses">) {
  const { level } = await searchParams;
  const linked = LEVEL_SLUGS.find((slug) => slug === level) ?? null;
  return <CourseList level={linked} />;
}
