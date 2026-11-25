import { CourseOutline } from "@/components/courses/course-outline";

export default async function CoursePage({ params }: PageProps<"/app/courses/[course]">) {
  const { course } = await params;
  return <CourseOutline slug={course} />;
}
