import type { Metadata } from "next";
import { RuntimeProfilesTable } from "@/components/admin/runtime-profiles-table";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Runtime profiles" };

export default function RuntimeProfilesPage() {
  return (
    <RequirePermission permission="lab:manageLimits">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Runtime profiles</h1>
          <p className="text-muted-foreground">
            Time, memory and usage limits for code runs. Assign a profile to a user from the Users
            page; a project&apos;s profile can only raise its owner&apos;s limits.
          </p>
        </div>
        <RuntimeProfilesTable />
      </div>
    </RequirePermission>
  );
}
