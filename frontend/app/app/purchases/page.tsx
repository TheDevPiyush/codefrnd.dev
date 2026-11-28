import type { Metadata } from "next";
import { Purchases } from "@/components/billing/purchases";

export const metadata: Metadata = { title: "Access & purchases" };

export default function PurchasesPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Access &amp; purchases</h1>
        <p className="text-muted-foreground">
          What you have access to, the cohort fees you&apos;ve paid, and refunds.
        </p>
      </div>
      <Purchases />
    </div>
  );
}
