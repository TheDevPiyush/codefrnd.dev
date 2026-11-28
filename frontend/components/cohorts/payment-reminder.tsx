"use client";

import { useQuery } from "@tanstack/react-query";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { cohortsQuery, COHORTS_HREF, formatPrice } from "@/lib/billing";

/**
 * Each time the app opens, reminds a learner whose application was accepted that their seat is
 * waiting for payment, until they pay or staff move the application. (A stand-in until there's a
 * notification centre.)
 */
export function PaymentReminder() {
  const { user } = useAuth();
  const pathname = usePathname();
  const cohorts = useQuery({ ...cohortsQuery(user?.id ?? null), enabled: user !== null });
  const reminded = useRef(false);

  useEffect(() => {
    if (reminded.current || !cohorts.data) return;
    reminded.current = true;
    const waiting = cohorts.data.tracks.find(
      (track) => track.cohort && track.application?.status === "payment_pending",
    );
    // The cohorts page shows the Pay button itself.
    if (!waiting?.cohort || !waiting.application || pathname.startsWith("/app/cohorts")) return;
    const { cohort, application } = waiting;
    toast.success(`Your seat in ${cohort.title} is waiting`, {
      description: `Your application was accepted. Pay ${formatPrice(cohort.pricePaise)} to confirm your seat.`,
      duration: 15_000,
      action: {
        label: "Pay now",
        // Checkout runs outside the app's isolation: a full page load, see COHORTS_HREF.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- see above
        onClick: () => window.location.assign(`${COHORTS_HREF}/pay/${application.id}`),
      },
    });
  }, [cohorts.data, pathname]);

  return null;
}
