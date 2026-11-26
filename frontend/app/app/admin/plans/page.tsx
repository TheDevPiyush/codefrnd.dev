import type { Metadata } from "next";
import { PlansAdmin } from "@/components/admin/plans-admin";
import { RequirePermission } from "@/components/auth/require-auth";

export const metadata: Metadata = { title: "Plans & payments" };

export default function PlansPage() {
  return (
    <RequirePermission permission="plans:manage">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight">Plans &amp; payments</h1>
          <p className="text-muted-foreground">
            What each tier includes and costs, and every payment made through Razorpay. Mark
            courses, puzzles and drills Gold or Diamond in their editors.
          </p>
        </div>
        <PlansAdmin />
      </div>
    </RequirePermission>
  );
}
