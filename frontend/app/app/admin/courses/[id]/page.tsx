import type { Metadata } from "next";
import { CourseAdmin } from "@/components/admin/courses/course-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Course" };

export default async function AdminCoursePage({ params }: PageProps<"/app/admin/courses/[id]">) {
  const { id } = await params;
  return (
    <RequirePermission permission="content:read">
      <CourseAdmin id={id} />
    </RequirePermission>
  );
}
