import type { Metadata } from "next";
import { CohortPayment } from "@/components/cohorts/cohort-payment";
import { QueryProvider } from "@/components/query-provider";

export const metadata: Metadata = { title: "Pay for your cohort", robots: { index: false } };

export default async function CohortPayPage({ params }: PageProps<"/cohorts/pay/[id]">) {
  const { id } = await params;
  return (
    <QueryProvider>
      <CohortPayment applicationId={id} />
    </QueryProvider>
  );
}
