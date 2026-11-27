import type { Metadata } from "next";
import { FormsList } from "@/components/admin/forms/forms-list";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Forms" };

export default function FormsPage() {
  return (
    <RequirePermission permission="forms:manage">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Forms</h1>
          <p className="text-muted-foreground">
            Feedback, invitations, cohort interest: build a form, share its link, read the answers
            here. Anyone with the link can fill it in, signed in or not.
          </p>
        </div>
        <FormsList />
      </div>
    </RequirePermission>
  );
}
