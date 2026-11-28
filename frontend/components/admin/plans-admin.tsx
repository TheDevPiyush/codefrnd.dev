"use client";

import {
  PAYMENT_STATUSES,
  type AdminPayment,
  type AdminPlan,
  type Page,
  type PaymentStatus,
} from "@codefrnd/shared";
import { ArrowSquareOutIcon } from "@phosphor-icons/react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Choice, Section, useSyncedForm } from "@/components/admin/form-parts";
import { runtimeProfilesQuery } from "@/components/admin/runtime-profiles-table";
import { TierBadge } from "@/components/billing/tier-badge";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate, formatPrice, TIER_NAMES } from "@/lib/billing";

const adminPlansQuery = {
  queryKey: ["admin", "plans"],
  queryFn: () => apiFetch<AdminPlan[]>("/admin/billing/plans"),
};

const errorMessage = (err: unknown) =>
  err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong";

const DEFAULT_PROFILE = "default";

export function PlansAdmin() {
  const [tab, setTab] = useState<"plans" | "payments">("plans");
  return (
    <div className="space-y-6">
      <PanelTabs
        value={tab}
        onChange={setTab}
        className="border-b"
        tabs={[
          { value: "plans", label: "Plans" },
          { value: "payments", label: "Payments" },
        ]}
      />
      {tab === "payments" ? <Payments /> : <Plans />}
    </div>
  );
}

function Plans() {
  const plans = useQuery(adminPlansQuery);
  if (plans.isPending) return <Skeleton className="h-96 rounded-2xl" />;
  if (plans.isError) {
    return <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load plans.</p>;
  }
  return (
    <div className="space-y-6">
      {plans.data.map((plan) => (
        <PlanEditor key={plan.tier} plan={plan} />
      ))}
    </div>
  );
}

function PlanEditor({ plan }: { plan: AdminPlan }) {
  const queryClient = useQueryClient();
  const profiles = useQuery(runtimeProfilesQuery);
  const { form, set, dirty, discard } = useSyncedForm({
    name: plan.name,
    tagline: plan.tagline,
    perks: plan.perks.join("\n"),
    runtimeProfileId: plan.runtimeProfileId ?? DEFAULT_PROFILE,
    accessDaysAfterEnd: String(plan.accessDaysAfterEnd),
  });
  const save = useMutation({
    mutationFn: () =>
      apiFetch<void>(`/admin/billing/plans/${plan.tier}`, {
        method: "PUT",
        body: JSON.stringify({
          name: form.name,
          tagline: form.tagline,
          perks: form.perks
            .split("\n")
            .map((perk) => perk.trim())
            .filter(Boolean),
          runtimeProfileId:
            form.runtimeProfileId === DEFAULT_PROFILE ? null : form.runtimeProfileId,
          accessDaysAfterEnd: Number(form.accessDaysAfterEnd),
        }),
      }),
    onSuccess: () => {
      toast.success(`${form.name} saved`);
      void queryClient.invalidateQueries({ queryKey: adminPlansQuery.queryKey });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <Section
      title={plan.name}
      description={
        plan.tier === "free"
          ? "What everyone has."
          : `What a ${TIER_NAMES[plan.tier]} cohort's learners get: content marked ${TIER_NAMES[plan.tier]} or lower, and these lab limits.`
      }
      action={<TierBadge tier={plan.tier} showFree />}
    >
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <Field>
          <FieldLabel htmlFor={`${plan.tier}-name`}>Name</FieldLabel>
          <Input
            id={`${plan.tier}-name`}
            value={form.name}
            maxLength={40}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>Lab limits</FieldLabel>
          <Choice
            value={form.runtimeProfileId}
            onChange={(runtimeProfileId) => set({ runtimeProfileId })}
            items={[
              { value: DEFAULT_PROFILE, label: "Default profile" },
              ...(profiles.data ?? [])
                .filter((profile) => !profile.isDefault)
                .map((profile) => ({ value: profile.id, label: profile.name })),
            ]}
          />
        </Field>
        {plan.tier !== "free" && (
          <Field>
            <FieldLabel htmlFor={`${plan.tier}-days`}>Access after a cohort ends</FieldLabel>
            <Input
              id={`${plan.tier}-days`}
              type="number"
              min={0}
              max={3650}
              required
              value={form.accessDaysAfterEnd}
              onChange={(e) => set({ accessDaysAfterEnd: e.target.value })}
            />
            <FieldDescription>
              Days its learners keep the content and lab limits after the cohort&apos;s end date.
              Changing it applies to everyone at once.
            </FieldDescription>
          </Field>
        )}
        <Field className="md:col-span-2">
          <FieldLabel htmlFor={`${plan.tier}-tagline`}>Tagline</FieldLabel>
          <Input
            id={`${plan.tier}-tagline`}
            value={form.tagline}
            maxLength={160}
            onChange={(e) => set({ tagline: e.target.value })}
          />
        </Field>
        <Field className="md:col-span-2">
          <FieldLabel htmlFor={`${plan.tier}-perks`}>Perks</FieldLabel>
          <Textarea
            id={`${plan.tier}-perks`}
            value={form.perks}
            rows={4}
            onChange={(e) => set({ perks: e.target.value })}
          />
          <FieldDescription>
            One per line, shown as a checklist on the pricing and cohort pages.
          </FieldDescription>
        </Field>
        {dirty && (
          <div className="flex justify-end gap-2 md:col-span-2">
            <Button type="button" variant="ghost" onClick={discard}>
              Discard
            </Button>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Spinner />}
              Save
            </Button>
          </div>
        )}
      </form>
    </Section>
  );
}

const STATUS_LABELS: Record<PaymentStatus, string> = {
  created: "Checkout opened",
  paid: "Paid",
  failed: "Failed",
  expired: "Never paid",
  refund_pending: "Refund processing",
  refunded: "Refunded",
};

function Payments() {
  const [status, setStatus] = useState<PaymentStatus | "all">("all");
  const [q, setQ] = useState("");
  const payments = useInfiniteQuery({
    queryKey: ["admin", "payments", status, q],
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams();
      if (status !== "all") params.set("status", status);
      if (q.trim()) params.set("q", q.trim());
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<AdminPayment>>(`/admin/billing/payments?${params}`);
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const rows = payments.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3">
        <Input
          className="max-w-xs"
          placeholder="Username, order or payment id"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="w-48">
          <Choice
            value={status}
            onChange={setStatus}
            items={[
              { value: "all", label: "Every status" },
              ...PAYMENT_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] })),
            ]}
          />
        </div>
      </div>
      <div className="overflow-x-auto rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Learner</TableHead>
              <TableHead>Cohort</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Razorpay</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {payments.isPending && (
              <TableRow>
                <TableCell colSpan={6}>
                  <Skeleton className="h-8 w-full" />
                </TableCell>
              </TableRow>
            )}
            {payments.isSuccess && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  No payments.
                </TableCell>
              </TableRow>
            )}
            {rows.map((payment) => (
              <TableRow key={payment.id}>
                <TableCell className="whitespace-nowrap">
                  {formatDate(payment.paidAt ?? payment.createdAt)}
                </TableCell>
                <TableCell>
                  {payment.user ? `@${payment.user.username}` : "Deleted account"}
                </TableCell>
                <TableCell>
                  <span className="flex items-center gap-2">
                    <TierBadge tier={payment.tier} />
                    {payment.label}
                  </span>
                </TableCell>
                <TableCell className="tabular-nums">{formatPrice(payment.amountPaise)}</TableCell>
                <TableCell>
                  <Badge variant="outline">{STATUS_LABELS[payment.status]}</Badge>
                </TableCell>
                <TableCell>
                  <a
                    href={`https://dashboard.razorpay.com/app/orders/${payment.razorpayOrderId}`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
                  >
                    {payment.razorpayPaymentId ?? payment.razorpayOrderId}
                    <ArrowSquareOutIcon className="size-3" />
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {payments.hasNextPage && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            disabled={payments.isFetchingNextPage}
            onClick={() => void payments.fetchNextPage()}
          >
            {payments.isFetchingNextPage && <Spinner />}
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}
