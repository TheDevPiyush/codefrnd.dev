"use client";

import {
  PAID_TIERS,
  type AdminCohort,
  type AdminCohortSummary,
  type CohortStatus,
  type PaidTier,
} from "@codefrnd/shared";
import { PlusIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Choice } from "@/components/admin/form-parts";
import { TONE_SOFT, type Tone } from "@/components/practice/verdict";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch, ApiError } from "@/lib/api";
import { formatDate, TIER_NAMES } from "@/lib/billing";
import { useRouter } from "@/components/route-progress";

export const COHORTS_KEY = ["admin", "cohorts"] as const;

const STATUS: Record<CohortStatus, { label: string; tone: Tone }> = {
  draft: { label: "Draft", tone: "warning" },
  active: { label: "Active", tone: "success" },
  archived: { label: "Archived", tone: "muted" },
};

export function CohortStatusBadge({ status }: { status: CohortStatus }) {
  return <Badge className={TONE_SOFT[STATUS[status].tone]}>{STATUS[status].label}</Badge>;
}

export function CohortsList() {
  const [tier, setTier] = useState<PaidTier>("zs");
  const cohorts = useQuery({
    queryKey: COHORTS_KEY,
    queryFn: () => apiFetch<AdminCohortSummary[]>("/admin/cohorts"),
  });
  const rows = cohorts.data?.filter((cohort) => cohort.tier === tier) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b">
        <PanelTabs
          value={tier}
          onChange={setTier}
          tabs={PAID_TIERS.map((value) => ({ value, label: TIER_NAMES[value] }))}
        />
        <div className="pb-2">
          <NewCohortDialog tier={tier} />
        </div>
      </div>
      {cohorts.isPending ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : cohorts.isError ? (
        <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load cohorts.</p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">
          No {TIER_NAMES[tier]} cohorts yet. Make one, and set it active to start taking
          applications.
        </p>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cohort</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Applications</TableHead>
                <TableHead>Enrolled</TableHead>
                <TableHead className="hidden md:table-cell">Starts</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((cohort) => (
                <TableRow key={cohort.id}>
                  <TableCell>
                    <Link
                      href={`/app/admin/cohorts/${cohort.id}`}
                      className="font-medium hover:underline"
                    >
                      {cohort.title}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <CohortStatusBadge status={cohort.status} />
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/app/admin/cohorts/${cohort.id}?tab=applications`}
                      className="inline-flex items-center gap-2 hover:underline"
                    >
                      {cohort.applications}
                      {cohort.waiting > 0 && <Badge>{cohort.waiting} to review</Badge>}
                    </Link>
                  </TableCell>
                  <TableCell className="tabular-nums">{cohort.enrolled}</TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    {cohort.startsAt ? formatDate(cohort.startsAt) : "Not set"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function NewCohortDialog({ tier: initialTier }: { tier: PaidTier }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [tier, setTier] = useState<PaidTier>(initialTier);
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const create = useMutation({
    mutationFn: () =>
      apiFetch<AdminCohort>("/admin/cohorts", {
        method: "POST",
        body: JSON.stringify({
          tier,
          title: title.trim(),
          pricePaise: Math.round(Number(price) * 100),
        }),
      }),
    onSuccess: (cohort) => {
      void queryClient.invalidateQueries({ queryKey: COHORTS_KEY });
      router.push(`/app/admin/cohorts/${cohort.id}`);
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Couldn't create the cohort"),
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setTier(initialTier);
          setTitle("");
          setPrice("");
        }
      }}
    >
      <DialogTrigger
        render={
          <Button size="sm">
            <PlusIcon />
            New cohort
          </Button>
        }
      />
      <DialogContent>
        <form
          className="space-y-5"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate();
          }}
        >
          <DialogHeader>
            <DialogTitle>New cohort</DialogTitle>
            <DialogDescription>
              It starts as a draft. Add the dates, timing and class link, then set it active to take
              applications.
            </DialogDescription>
          </DialogHeader>
          <Field>
            <FieldLabel>Track</FieldLabel>
            <Choice
              value={tier}
              onChange={setTier}
              items={PAID_TIERS.map((value) => ({ value, label: TIER_NAMES[value] }))}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="cohort-title">Title</FieldLabel>
            <Input
              id="cohort-title"
              required
              minLength={3}
              maxLength={120}
              placeholder={`${TIER_NAMES[tier]} · January 2027`}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="cohort-price">Fee (₹)</FieldLabel>
            <Input
              id="cohort-price"
              type="number"
              required
              min={1}
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <FieldDescription>Paid once, after you review the application.</FieldDescription>
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending && <Spinner />}
              Create cohort
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
