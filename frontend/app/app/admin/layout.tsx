import type { ReactNode } from "react";
import { RequirePermission } from "@/components/auth/require-auth";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <RequirePermission permission="admin:access">{children}</RequirePermission>;
}
