import { LessonPage } from "@/components/courses/lesson-page";

export default async function CourseLessonPage({
  params,
}: PageProps<"/app/courses/[course]/[lesson]">) {
  const { course, lesson } = await params;
  return <LessonPage course={course} lesson={lesson} />;
}
