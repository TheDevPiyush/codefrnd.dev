import type { Metadata } from "next";
import { NewCourse } from "@/components/admin/courses/course-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "New course" };

export default function NewCoursePage() {
  return (
    <RequirePermission permission="content:draft">
      <NewCourse />
    </RequirePermission>
  );
}
