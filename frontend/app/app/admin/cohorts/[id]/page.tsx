import type { Metadata } from "next";
import { CohortAdmin } from "@/components/admin/cohorts/cohort-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Cohort" };

export default async function AdminCohortPage({
  params,
  searchParams,
}: PageProps<"/app/admin/cohorts/[id]">) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  return (
    <RequirePermission permission="cohorts:manage">
      <div className="mx-auto max-w-5xl">
        <CohortAdmin id={id} initialTab={tab === "applications" ? "applications" : "details"} />
      </div>
    </RequirePermission>
  );
}
