import type { Metadata } from "next";
import { IntegrationsTable } from "@/components/admin/integrations-table";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "API keys" };

export default function IntegrationsPage() {
  return (
    <RequirePermission permission="integrations:manage">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">API keys</h1>
          <p className="text-muted-foreground">
            Keys let n8n, Claude or your scripts write content through the content API. By default
            they can only send drafts for you to review; give a key Publish or Delete when
            you&apos;re happy for it to act on its own.
          </p>
        </div>
        <IntegrationsTable />
      </div>
    </RequirePermission>
  );
}
