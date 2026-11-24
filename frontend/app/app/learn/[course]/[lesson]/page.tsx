import { LessonPage } from "@/components/learn/lesson-page";

export default async function CourseLessonPage({
  params,
}: PageProps<"/app/learn/[course]/[lesson]">) {
  const { course, lesson } = await params;
  return <LessonPage course={course} lesson={lesson} />;
}
