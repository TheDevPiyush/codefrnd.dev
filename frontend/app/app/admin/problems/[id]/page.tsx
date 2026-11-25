import type { Metadata } from "next";
import { ProblemAdmin } from "@/components/admin/problems/problem-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Problem" };

export default async function AdminProblemPage({ params }: PageProps<"/app/admin/problems/[id]">) {
  const { id } = await params;
  return (
    <RequirePermission permission="content:read">
      <ProblemAdmin id={id} />
    </RequirePermission>
  );
}
