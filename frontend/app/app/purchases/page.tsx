import type { Metadata } from "next";
import { Purchases } from "@/components/billing/purchases";

export const metadata: Metadata = { title: "Plan & purchases" };

export default async function PurchasesPage({ searchParams }: PageProps<"/app/purchases">) {
  const { upgraded } = await searchParams;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">Plan &amp; purchases</h1>
        <p className="text-muted-foreground">
          Your plan, every pass you&apos;ve bought, and refunds.
        </p>
      </div>
      <Purchases upgraded={upgraded === "1"} />
    </div>
  );
}
