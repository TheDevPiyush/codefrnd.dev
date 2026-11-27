import type { Metadata } from "next";
import { CourseImport } from "@/components/admin/courses/course-import";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Import a course" };

export default function ImportCoursePage() {
  return (
    <RequirePermission permission="content:draft">
      <CourseImport />
    </RequirePermission>
  );
}
