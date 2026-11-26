"use client";

import { REFUND_WINDOW_HOURS, type PaymentStatus, type Purchase } from "@codefrnd/shared";
import { ArrowRightIcon, ConfettiIcon, ReceiptIcon, SparkleIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { TIER_ICONS, TIER_TEXT, TierBadge } from "@/components/billing/tier-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, ApiError } from "@/lib/api";
import {
  billingQuery,
  daysLeft,
  formatDate,
  formatPrice,
  PRICING_HREF,
  TIER_NAMES,
} from "@/lib/billing";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

const STATUS: Record<PaymentStatus, { label: string; className: string }> = {
  created: { label: "Not paid", className: "bg-muted text-muted-foreground" },
  expired: { label: "Not paid", className: "bg-muted text-muted-foreground" },
  paid: { label: "Paid", className: "bg-success/10 text-success" },
  failed: { label: "Failed", className: "bg-destructive/10 text-destructive" },
  refund_pending: { label: "Refund processing", className: "bg-warning/10 text-warning" },
  refunded: { label: "Refunded", className: "bg-muted text-muted-foreground" },
};

const formatTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

export function Purchases({ upgraded }: { upgraded: boolean }) {
  const billing = useQuery(billingQuery);
  const queryClient = useQueryClient();
  const [refunding, setRefunding] = useState<Purchase | null>(null);
  const refund = useMutation({
    mutationFn: (id: string) =>
      apiFetch<void>(`/billing/payments/${id}/refund`, { method: "POST" }),
    onSuccess: () => {
      toast.success("Refund requested", {
        description: "You keep your plan until the money is back with you.",
      });
    },
    onError: (err) => {
      toast.error(err instanceof ApiError ? err.message : "Couldn't start the refund. Try again.");
    },
    onSettled: () => {
      setRefunding(null);
      void queryClient.invalidateQueries({ queryKey: billingQuery.queryKey });
    },
  });

  if (billing.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }
  if (billing.isError) {
    return <p className="py-12 text-center text-muted-foreground">Couldn&apos;t load your plan.</p>;
  }

  const { tier, until, times, purchases } = billing.data;
  const paused = times.slice(1);
  const Icon = tier === "free" ? SparkleIcon : TIER_ICONS[tier];

  return (
    <div className="space-y-8">
      {upgraded && tier !== "free" && (
        <div className="flex items-center gap-3 rounded-2xl bg-success/10 p-4 text-success motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2">
          <ConfettiIcon weight="fill" className="size-6 shrink-0" />
          <p className="text-sm font-medium">
            Payment received: {TIER_NAMES[tier]} is on. A receipt is on its way to your email.
          </p>
        </div>
      )}

      <section className="flex flex-col gap-5 rounded-2xl border bg-card p-5 sm:flex-row sm:items-center">
        <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-muted">
          <Icon
            weight="fill"
            className={cn("size-7", tier === "free" ? "text-muted-foreground" : TIER_TEXT[tier])}
          />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-sm text-muted-foreground">Your plan</p>
          <p className="font-heading text-2xl font-bold">{TIER_NAMES[tier]}</p>
          {until ? (
            <p className="text-sm text-muted-foreground">
              Until {formatDate(until)} · {daysLeft(until)} days left
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Free courses, puzzles and drills, and the first lessons of every course.
            </p>
          )}
          {paused.map((time) => (
            <p key={time.tier} className="text-sm text-muted-foreground">
              {TIER_NAMES[time.tier]}: {daysLeft(time.until) - daysLeft(until ?? time.until)} days
              waiting, starting {formatDate(until ?? time.until)}
            </p>
          ))}
        </div>
        {/* A full page load: see PRICING_HREF. */}
        <Button
          variant={tier === "free" ? "default" : "outline"}
          nativeButton={false}
          render={<a href={PRICING_HREF} />}
        >
          {tier === "free" ? "See plans" : "Add time or upgrade"}
          <ArrowRightIcon />
        </Button>
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Purchase history</h2>
        {purchases.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border px-6 py-12 text-center">
            <ReceiptIcon className="size-8 text-muted-foreground" />
            <p className="font-medium">No purchases yet</p>
            <p className="text-sm text-muted-foreground">Passes you buy show up here.</p>
          </div>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
            {purchases.map((purchase) => (
              <li key={purchase.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="flex items-center gap-2 font-medium">
                    <TierBadge tier={purchase.tier} />
                    {purchase.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(purchase.paidAt ?? purchase.createdAt)}
                    {purchase.razorpayPaymentId && (
                      <span className="font-mono"> · {purchase.razorpayPaymentId}</span>
                    )}
                  </p>
                  {purchase.refundFailed && (
                    <p className="text-xs text-destructive">
                      The refund didn&apos;t go through. Write to{" "}
                      <a href={`mailto:${site.supportEmail}`} className="underline">
                        {site.supportEmail}
                      </a>{" "}
                      and we&apos;ll sort it out.
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-medium tabular-nums">
                    {formatPrice(purchase.amountPaise)}
                  </span>
                  <Badge className={STATUS[purchase.status].className}>
                    {STATUS[purchase.status].label}
                  </Badge>
                </div>
                {purchase.refundableUntil && (
                  <div className="flex w-full items-center justify-between gap-3 rounded-xl bg-muted/50 px-3 py-2 text-xs text-muted-foreground">
                    <span>
                      Changed your mind? Refundable until {formatTime(purchase.refundableUntil)}.
                    </span>
                    <Button variant="outline" size="sm" onClick={() => setRefunding(purchase)}>
                      Request refund
                    </Button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs text-muted-foreground">
          Passes can be refunded within {REFUND_WINDOW_HOURS} hours of paying. See the{" "}
          <a href="/refund-policy" className="underline underline-offset-2">
            refund policy
          </a>
          .
        </p>
      </section>

      <AlertDialog open={refunding !== null} onOpenChange={(open) => !open && setRefunding(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Refund this pass?</AlertDialogTitle>
            <AlertDialogDescription>
              {refunding &&
                `${formatPrice(refunding.amountPaise)} goes back to how you paid, usually within 5–7 working days. You keep ${TIER_NAMES[refunding.tier]} until then; once the refund is done, this pass's ${refunding.days} days come off your plan.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={refund.isPending}
              onClick={() => refunding && refund.mutate(refunding.id)}
            >
              Refund {refunding && formatPrice(refunding.amountPaise)}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
