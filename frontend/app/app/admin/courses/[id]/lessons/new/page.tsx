import type { Metadata } from "next";
import { NewLesson } from "@/components/admin/courses/lesson-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "New lesson" };

export default async function NewLessonPage({
  params,
}: PageProps<"/app/admin/courses/[id]/lessons/new">) {
  const { id } = await params;
  return (
    <RequirePermission permission="content:draft">
      <NewLesson courseId={id} />
    </RequirePermission>
  );
}
