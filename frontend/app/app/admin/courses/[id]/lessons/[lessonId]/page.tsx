import type { Metadata } from "next";
import { LessonAdmin } from "@/components/admin/courses/lesson-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Lesson" };

export default async function AdminLessonPage({
  params,
}: PageProps<"/app/admin/courses/[id]/lessons/[lessonId]">) {
  const { id, lessonId } = await params;
  return (
    <RequirePermission permission="content:read">
      <LessonAdmin courseId={id} lessonId={lessonId} />
    </RequirePermission>
  );
}
