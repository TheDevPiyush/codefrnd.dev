import type { Metadata } from "next";
import { CohortsList } from "@/components/admin/cohorts/cohorts-list";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Cohorts" };

export default function AdminCohortsPage() {
  return (
    <RequirePermission permission="cohorts:manage">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Cohorts</h1>
          <p className="text-muted-foreground">
            Live batches of each track. One cohort per track can be active and taking applications.
            Review applications, and reviewed learners get an email to pay.
          </p>
        </div>
        <CohortsList />
      </div>
    </RequirePermission>
  );
}
