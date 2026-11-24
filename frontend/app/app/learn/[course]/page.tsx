import { CourseOutline } from "@/components/learn/course-outline";

export default async function CoursePage({ params }: PageProps<"/app/learn/[course]">) {
  const { course } = await params;
  return <CourseOutline slug={course} />;
}
