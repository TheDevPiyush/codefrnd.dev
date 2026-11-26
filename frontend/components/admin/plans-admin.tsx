"use client";

import {
  PAYMENT_STATUSES,
  PAID_TIERS,
  type AdminPass,
  type AdminPayment,
  type AdminPlan,
  type AdminPricing,
  type Page,
  type PaidTier,
  type PaymentStatus,
} from "@codefrnd/shared";
import {
  ArchiveIcon,
  ArrowCounterClockwiseIcon,
  ArrowSquareOutIcon,
  DotsSixVerticalIcon,
  PencilSimpleIcon,
  PlusIcon,
} from "@phosphor-icons/react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent, type KeyboardEvent, type ReactElement } from "react";
import { toast } from "sonner";
import { Choice, Section, useSyncedForm } from "@/components/admin/form-parts";
import { runtimeProfilesQuery } from "@/components/admin/runtime-profiles-table";
import { TierBadge } from "@/components/billing/tier-badge";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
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
import { formatDate, formatPrice, perMonthPaise, TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

const adminPricingQuery = {
  queryKey: ["admin", "pricing"],
  queryFn: () => apiFetch<AdminPricing>("/admin/billing/pricing"),
};

const errorMessage = (err: unknown) =>
  err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong";

const DEFAULT_PROFILE = "default";

export function PlansAdmin() {
  const [tab, setTab] = useState<"passes" | "plans" | "payments">("passes");
  return (
    <div className="space-y-6">
      <PanelTabs
        value={tab}
        onChange={setTab}
        className="border-b"
        tabs={[
          { value: "passes", label: "Passes & prices" },
          { value: "plans", label: "Plans" },
          { value: "payments", label: "Payments" },
        ]}
      />
      {tab === "payments" ? <Payments /> : <Pricing tab={tab} />}
    </div>
  );
}

function Pricing({ tab }: { tab: "passes" | "plans" }) {
  const pricing = useQuery(adminPricingQuery);
  if (pricing.isPending) return <Skeleton className="h-96 rounded-2xl" />;
  if (pricing.isError) {
    return <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load plans.</p>;
  }
  if (tab === "passes") return <Passes passes={pricing.data.passes} />;
  return (
    <div className="space-y-6">
      {pricing.data.plans.map((plan) => (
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
        }),
      }),
    onSuccess: () => {
      toast.success(`${form.name} saved`);
      void queryClient.invalidateQueries({ queryKey: adminPricingQuery.queryKey });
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
          ? "What everyone has. It has no passes."
          : `Content marked ${TIER_NAMES[plan.tier]} or lower opens for its learners.`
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
            One per line, shown as a checklist on the pricing page.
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

/**
 * The passes, on sale or retired. Drag an on-sale pass by its handle (or focus the handle and use
 * the arrow keys) to move it; the pricing page shows them in this order and opens on the first.
 */
function Passes({ passes }: { passes: AdminPass[] }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<"live" | "retired">("live");
  const live = passes.filter((pass) => pass.active);
  const retired = passes.filter((pass) => !pass.active);
  const [order, setOrder] = useState(() => live.map((pass) => pass.id));
  const [synced, setSynced] = useState(live.map((pass) => pass.id).join());
  const [dragging, setDragging] = useState<string | null>(null);
  // Follows the server when passes are added, retired or restored.
  if (live.map((pass) => pass.id).join() !== synced) {
    setSynced(live.map((pass) => pass.id).join());
    setOrder(live.map((pass) => pass.id));
  }
  const ordered = order.flatMap((id) => live.find((pass) => pass.id === id) ?? []);

  const refresh = () => queryClient.invalidateQueries({ queryKey: adminPricingQuery.queryKey });
  const saveOrder = useMutation({
    mutationFn: (next: string[]) =>
      apiFetch<void>("/admin/billing/passes/order", {
        method: "PUT",
        body: JSON.stringify({ passes: next }),
      }),
    onSuccess: () => {
      toast.success("Order saved");
      void refresh();
    },
    onError: (err) => {
      setOrder(live.map((pass) => pass.id));
      toast.error(errorMessage(err));
    },
  });
  const setActive = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      apiFetch<void>(`/admin/billing/passes/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ active }),
      }),
    onSuccess: (_data, { active }) => {
      toast.success(active ? "Back on sale" : "Retired");
      void refresh();
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const commit = (next: string[]) => {
    if (next.join() !== live.map((pass) => pass.id).join()) saveOrder.mutate(next);
  };
  const moveTo = (id: string, index: number) =>
    setOrder((prev) => {
      const next = prev.filter((other) => other !== id);
      next.splice(index, 0, id);
      return next;
    });
  const onHandleKey = (event: KeyboardEvent, id: string, index: number) => {
    const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    const target = index + by;
    if (!by || target < 0 || target >= order.length) return;
    event.preventDefault();
    const next = order.filter((other) => other !== id);
    next.splice(target, 0, id);
    setOrder(next);
    commit(next);
  };

  const shown = tab === "live" ? ordered : retired;

  return (
    <Section
      title="Passes"
      description="How long learners can buy a plan for. Each pass has a price on every paid tier."
      action={
        <PassDialog
          trigger={
            <Button>
              <PlusIcon />
              New pass
            </Button>
          }
        />
      }
    >
      <PanelTabs
        value={tab}
        onChange={setTab}
        className="border-b"
        tabs={[
          { value: "live", label: `On sale (${live.length})` },
          { value: "retired", label: `Retired (${retired.length})` },
        ]}
      />
      {shown.length === 0 ? (
        <p className="rounded-xl bg-muted/50 p-4 text-sm text-muted-foreground">
          {tab === "live"
            ? "Nothing on sale, so paid plans show as “coming soon” on the pricing page."
            : "No retired passes. Retire one to take it off the pricing page; it stays here with its sales."}
        </p>
      ) : (
        <>
          {tab === "live" && live.length > 1 && (
            <p className="text-xs text-muted-foreground">
              Drag to reorder. The pricing page lists them in this order and opens on the first.
            </p>
          )}
          <ol
            className={cn("overflow-hidden rounded-xl border", saveOrder.isPending && "opacity-70")}
          >
            {shown.map((pass, i) => (
              <li
                key={pass.id}
                draggable={tab === "live"}
                onDragStart={(e) => {
                  setDragging(pass.id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragOver={(e) => {
                  if (!dragging) return;
                  e.preventDefault();
                  if (dragging !== pass.id) moveTo(dragging, i);
                }}
                onDragEnd={() => {
                  setDragging(null);
                  commit(order);
                }}
                className={cn(
                  "flex flex-wrap items-center gap-x-4 gap-y-2 bg-card px-2 py-3 pr-3",
                  i > 0 && "border-t",
                  dragging === pass.id && "opacity-50",
                )}
              >
                {tab === "live" ? (
                  <button
                    type="button"
                    aria-label={`Move ${pass.label}: drag, or use the arrow keys`}
                    className="cursor-grab rounded-lg p-1.5 text-muted-foreground hover:bg-muted active:cursor-grabbing"
                    onKeyDown={(e) => onHandleKey(e, pass.id, i)}
                  >
                    <DotsSixVerticalIcon weight="bold" className="size-4" />
                  </button>
                ) : (
                  <span className="w-1" />
                )}
                <div className="w-28 min-w-0">
                  <div className="truncate font-medium">{pass.label}</div>
                  <div className="text-xs text-muted-foreground">{pass.days} days</div>
                </div>
                {PAID_TIERS.map((tier) => {
                  const price = pass.prices[tier];
                  return (
                    <div key={tier} className="min-w-36 flex-1 space-y-0.5 text-sm">
                      <TierBadge tier={tier} />
                      {price ? (
                        <div>
                          {formatPrice(price.pricePaise)}
                          {price.comparePaise && (
                            <s className="ml-1.5 text-xs text-muted-foreground">
                              {formatPrice(price.comparePaise)}
                            </s>
                          )}
                          <span className="ml-1.5 text-xs text-muted-foreground">
                            {formatPrice(perMonthPaise(price.pricePaise, pass.days))}/mo
                          </span>
                        </div>
                      ) : (
                        <div className="text-xs text-warning">No price yet</div>
                      )}
                    </div>
                  );
                })}
                <div className="w-14 text-sm">
                  <div className="font-medium tabular-nums">{pass.sold}</div>
                  <div className="text-xs text-muted-foreground">sold</div>
                </div>
                <div className="ml-auto flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={setActive.isPending}
                    onClick={() => setActive.mutate({ id: pass.id, active: !pass.active })}
                  >
                    {pass.active ? <ArchiveIcon /> : <ArrowCounterClockwiseIcon />}
                    {pass.active ? "Retire" : "Put on sale"}
                  </Button>
                  <PassDialog
                    pass={pass}
                    trigger={
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${pass.label}`}>
                        <PencilSimpleIcon />
                      </Button>
                    }
                  />
                </div>
              </li>
            ))}
          </ol>
        </>
      )}
    </Section>
  );
}

const rupees = (paise: number | null | undefined) => (paise == null ? "" : String(paise / 100));
const paise = (value: string) => Math.round(Number(value) * 100);

function PassDialog({ pass, trigger }: { pass?: AdminPass; trigger: ReactElement }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const initial = {
    label: pass?.label ?? "",
    days: String(pass?.days ?? 90),
    active: pass?.active ?? true,
    prices: Object.fromEntries(
      PAID_TIERS.map((tier) => [
        tier,
        {
          price: rupees(pass?.prices[tier]?.pricePaise),
          compare: rupees(pass?.prices[tier]?.comparePaise),
        },
      ]),
    ) as Record<PaidTier, { price: string; compare: string }>,
  };
  const [form, setForm] = useState(initial);
  const set = (patch: Partial<typeof form>) => setForm((prev) => ({ ...prev, ...patch }));
  const setPrice = (tier: PaidTier, patch: Partial<{ price: string; compare: string }>) =>
    setForm((prev) => ({
      ...prev,
      prices: { ...prev.prices, [tier]: { ...prev.prices[tier], ...patch } },
    }));

  const save = useMutation({
    mutationFn: () => {
      const body = {
        label: form.label.trim(),
        active: form.active,
        prices: Object.fromEntries(
          PAID_TIERS.map((tier) => {
            const { price, compare } = form.prices[tier];
            return [
              tier,
              { pricePaise: paise(price), comparePaise: compare.trim() ? paise(compare) : null },
            ];
          }),
        ),
      };
      return pass
        ? apiFetch<void>(`/admin/billing/passes/${pass.id}`, {
            method: "PATCH",
            body: JSON.stringify(body),
          })
        : apiFetch<void>("/admin/billing/passes", {
            method: "POST",
            body: JSON.stringify({ ...body, days: Number(form.days) }),
          });
    },
    onSuccess: () => {
      toast.success(pass ? "Pass saved" : "Pass created");
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: adminPricingQuery.queryKey });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setForm(initial);
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-lg">
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate();
          }}
        >
          <DialogHeader>
            <DialogTitle>{pass ? `Edit ${pass.label}` : "New pass"}</DialogTitle>
            <DialogDescription>
              {pass
                ? "New prices apply to orders made from now on. Its length can't change once sold: retire it and make a new one instead."
                : "A length of time, paid once, with a price for each paid tier. Learners can stack passes."}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="pass-label">Label</FieldLabel>
              <Input
                id="pass-label"
                required
                placeholder="3 months"
                maxLength={40}
                value={form.label}
                onChange={(e) => set({ label: e.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="pass-days">Days</FieldLabel>
              <Input
                id="pass-days"
                type="number"
                min={1}
                max={3650}
                required
                disabled={Boolean(pass)}
                value={form.days}
                onChange={(e) => set({ days: e.target.value })}
              />
            </Field>
          </div>

          <div className="space-y-3">
            {PAID_TIERS.map((tier) => (
              <div key={tier} className="grid gap-3 rounded-xl border p-3 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <TierBadge tier={tier} />
                </div>
                <Field>
                  <FieldLabel htmlFor={`pass-${tier}-price`}>Price (₹)</FieldLabel>
                  <Input
                    id={`pass-${tier}-price`}
                    type="number"
                    min={1}
                    step="0.01"
                    required
                    value={form.prices[tier].price}
                    onChange={(e) => setPrice(tier, { price: e.target.value })}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor={`pass-${tier}-compare`}>Struck-through (₹)</FieldLabel>
                  <Input
                    id={`pass-${tier}-compare`}
                    type="number"
                    min={1}
                    step="0.01"
                    placeholder="Optional"
                    value={form.prices[tier].compare}
                    onChange={(e) => setPrice(tier, { compare: e.target.value })}
                  />
                </Field>
              </div>
            ))}
          </div>

          <Field orientation="horizontal" className="items-center">
            <Switch
              id="pass-active"
              checked={form.active}
              onCheckedChange={(active) => set({ active })}
            />
            <FieldLabel htmlFor="pass-active">On sale</FieldLabel>
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending && <Spinner />}
              {pass ? "Save" : "Create pass"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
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
              <TableHead>Pass</TableHead>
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
