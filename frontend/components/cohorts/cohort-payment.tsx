"use client";

import { ArrowLeftIcon, LockSimpleIcon, ReceiptIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { cohortsQuery, formatDateTime, formatPrice, payForCohort } from "@/lib/billing";

/**
 * Pays an application's fee. It lives outside /app because Razorpay Checkout breaks under the
 * app's cross-origin isolation; every way in and out of it is a full page load.
 */
export function CohortPayment({ applicationId }: { applicationId: string }) {
  const { status, user, openSignIn } = useAuth();
  const cohorts = useQuery({
    ...cohortsQuery(user?.id ?? null),
    enabled: status === "authenticated",
  });
  const [paying, setPaying] = useState(false);

  if (status === "anonymous") {
    return (
      <Centered>
        <p className="text-muted-foreground">Sign in to pay for your cohort.</p>
        <Button onClick={() => openSignIn({ returnTo: `/cohorts/pay/${applicationId}` })}>
          Sign in
        </Button>
      </Centered>
    );
  }
  if (status === "loading" || cohorts.isPending) {
    return (
      <Centered>
        <Skeleton className="h-64 w-full rounded-3xl" />
      </Centered>
    );
  }

  const track = cohorts.data?.tracks.find((t) => t.application?.id === applicationId);
  const cohort = track?.cohort;
  if (!track || !cohort || track.application?.status !== "payment_pending") {
    return (
      <Centered>
        <p className="font-medium">
          {track?.application?.status === "enrolled"
            ? "You're already enrolled in this cohort."
            : "This application isn't waiting for a payment."}
        </p>
        <BackLink />
      </Centered>
    );
  }

  async function pay() {
    setPaying(true);
    try {
      const paid = await payForCohort(applicationId, (message) => {
        toast.error("The payment didn't go through", { description: message });
      });
      if (paid) {
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- a full page load gives the app its cross-origin isolation back (see COHORTS_HREF)
        window.location.assign("/app/cohorts?enrolled=1");
        return;
      }
    } catch (err) {
      toast.error(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      );
    }
    setPaying(false);
  }

  return (
    <Centered>
      <div className="w-full space-y-6 rounded-3xl border bg-card p-6 text-left shadow-sm">
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">{track.plan.name}</p>
          <h1 className="font-heading text-2xl font-bold tracking-tight">{cohort.title}</h1>
          <p className="text-sm text-muted-foreground">
            {cohort.startsAt
              ? `Starts ${formatDateTime(cohort.startsAt)}`
              : "Start date coming soon"}
            {cohort.timing && ` · ${cohort.timing}`}
          </p>
        </div>
        <div className="flex items-baseline justify-between border-y py-4">
          <span className="text-muted-foreground">Cohort fee, paid once</span>
          <span className="font-heading text-3xl font-bold">{formatPrice(cohort.pricePaise)}</span>
        </div>
        <Button size="lg" className="w-full" disabled={paying} onClick={() => void pay()}>
          {paying ? <Spinner /> : <ReceiptIcon />}
          Pay {formatPrice(cohort.pricePaise)}
        </Button>
        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
          <LockSimpleIcon className="size-3.5" />
          UPI, cards, net banking and wallets. Full refund until the cohort starts.
        </p>
      </div>
      <BackLink />
    </Centered>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-5 px-4 py-16 text-center">
      {children}
    </div>
  );
}

function BackLink() {
  return (
    // A full page load back into the isolated app.
    <a
      href="/app/cohorts"
      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
    >
      <ArrowLeftIcon className="size-4" />
      Back to your cohorts
    </a>
  );
}
