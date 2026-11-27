import type { Metadata } from "next";
import { FormAdmin } from "@/components/admin/forms/form-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Form" };

export default async function AdminFormPage({
  params,
  searchParams,
}: PageProps<"/app/admin/forms/[id]">) {
  const [{ id }, { tab }] = await Promise.all([params, searchParams]);
  return (
    <RequirePermission permission="forms:manage">
      <FormAdmin id={id} initialTab={tab === "responses" ? "responses" : undefined} />
    </RequirePermission>
  );
}
