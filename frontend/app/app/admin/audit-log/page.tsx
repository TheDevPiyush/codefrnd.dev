import type { Metadata } from "next";
import { AuditLogTable } from "@/components/admin/audit-log-table";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Audit log" };

export default function AuditLogPage() {
  return (
    <RequirePermission permission="auditLog:read">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Audit log</h1>
          <p className="text-muted-foreground">
            Every change made from the admin panel or with an API key.
          </p>
        </div>
        <AuditLogTable />
      </div>
    </RequirePermission>
  );
}
