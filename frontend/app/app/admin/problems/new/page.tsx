import type { Metadata } from "next";
import { NewProblem } from "@/components/admin/problems/problem-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "New problem" };

export default function NewProblemPage() {
  return (
    <RequirePermission permission="content:draft">
      <NewProblem />
    </RequirePermission>
  );
}
