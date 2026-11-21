import type { Metadata } from "next";
import { UsersTable } from "@/components/admin/users-table";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Users" };

export default function AdminUsersPage() {
  return (
    <RequirePermission permission="users:read">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Users</h1>
          <p className="text-muted-foreground">Search accounts and manage roles.</p>
        </div>
        <UsersTable />
      </div>
    </RequirePermission>
  );
}
