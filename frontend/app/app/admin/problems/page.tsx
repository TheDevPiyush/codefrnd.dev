import type { Metadata } from "next";
import { ProblemsTable } from "@/components/admin/problems/problems-table";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Problems" };

export default function AdminProblemsPage() {
  return (
    <RequirePermission permission="content:read">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Problems</h1>
          <p className="text-muted-foreground">
            Review drafts, write and fix problems, and see how learners get on with them.
          </p>
        </div>
        <ProblemsTable />
      </div>
    </RequirePermission>
  );
}
