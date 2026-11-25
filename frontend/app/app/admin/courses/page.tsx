import type { Metadata } from "next";
import { CoursesTable } from "@/components/admin/courses/courses-table";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Courses" };

export default function AdminCoursesPage() {
  return (
    <RequirePermission permission="content:read">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Courses</h1>
          <p className="text-muted-foreground">
            Review drafts, write courses and their lessons, and see how far learners get.
          </p>
        </div>
        <CoursesTable />
      </div>
    </RequirePermission>
  );
}
