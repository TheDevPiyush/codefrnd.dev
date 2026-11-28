"use client";

import {
  APPLICATION_STATUS_LABELS,
  APPLICATION_STATUSES,
  canMoveTo,
  CohortInputSchema,
  COHORT_STATUSES,
  PAID_TIERS,
  type AdminApplication,
  type AdminCohort,
  type ApplicationStatus,
  type CohortStatus,
  type Page,
  type PaidTier,
} from "@codefrnd/shared";
import {
  ArrowLeftIcon,
  CaretDownIcon,
  DownloadSimpleIcon,
  EnvelopeSimpleIcon,
  PhoneIcon,
  WhatsappLogoIcon,
} from "@phosphor-icons/react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { COHORTS_KEY, CohortStatusBadge } from "@/components/admin/cohorts/cohorts-list";
import {
  Choice,
  MarkdownEditor,
  SaveBar,
  Section,
  useSyncedForm,
} from "@/components/admin/form-parts";
import { TONE_SOFT, type Tone } from "@/components/practice/verdict";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, apiRequest, ApiError } from "@/lib/api";
import { formatDateTime, formatPrice, TIER_NAMES } from "@/lib/billing";
import { cn } from "@/lib/utils";

type Tab = "details" | "applications";

const errorMessage = (err: unknown) =>
  err instanceof ApiError ? err.message : "Something went wrong";

const STATUS_HELP: Record<CohortStatus, string> = {
  draft: "Hidden. Nobody can apply yet.",
  active: "Shown on the cohort pages and taking applications. One per track.",
  archived: "Finished or cancelled. Its learners keep access until it ends plus the track's days.",
};

const APPLICATION_TONE: Record<ApplicationStatus, Tone> = {
  applied: "warning",
  payment_pending: "muted",
  enrolled: "success",
  rejected: "destructive",
  cancelled: "muted",
};

// <input type="datetime-local"> speaks local time without a zone; the API speaks ISO.
const toLocalInput = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
};
const fromLocalInput = (value: string) => (value ? new Date(value).toISOString() : null);
const rupees = (paise: number | null) => (paise == null ? "" : String(paise / 100));
const paise = (value: string) => (value.trim() ? Math.round(Number(value) * 100) : null);

export function CohortAdmin({ id, initialTab }: { id: string; initialTab: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const cohort = useQuery({
    queryKey: [...COHORTS_KEY, id],
    queryFn: () => apiFetch<AdminCohort>(`/admin/cohorts/${id}`),
  });

  if (cohort.isPending) return <Skeleton className="h-96 rounded-2xl" />;
  if (cohort.isError) {
    return (
      <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load this cohort.</p>
    );
  }
  const data = cohort.data;

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link
          href="/app/admin/cohorts"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Cohorts
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-heading text-2xl font-bold tracking-tight">{data.title}</h1>
          <CohortStatusBadge status={data.status} />
          <Badge variant="outline">{TIER_NAMES[data.tier]}</Badge>
        </div>
      </div>
      <PanelTabs
        value={tab}
        onChange={setTab}
        className="border-b"
        tabs={[
          { value: "details", label: "Details" },
          { value: "applications", label: "Applications" },
        ]}
      />
      {tab === "details" ? <CohortEditor cohort={data} /> : <Applications cohort={data} />}
    </div>
  );
}

function CohortEditor({ cohort }: { cohort: AdminCohort }) {
  const queryClient = useQueryClient();
  const { form, set, dirty, discard } = useSyncedForm({
    tier: cohort.tier,
    title: cohort.title,
    description: cohort.description,
    imageUrl: cohort.imageUrl ?? "",
    project: cohort.project ?? "",
    price: rupees(cohort.pricePaise),
    compare: rupees(cohort.comparePaise),
    startsAt: toLocalInput(cohort.startsAt),
    endsAt: toLocalInput(cohort.endsAt),
    timing: cohort.timing,
    classLink: cohort.classLink ?? "",
    status: cohort.status,
  });

  const save = useMutation({
    mutationFn: (body: object) =>
      apiFetch<AdminCohort>(`/admin/cohorts/${cohort.id}`, {
        method: "PUT",
        body: JSON.stringify(body),
      }),
    onSuccess: (saved) => {
      toast.success("Cohort saved");
      queryClient.setQueryData([...COHORTS_KEY, cohort.id], saved);
      void queryClient.invalidateQueries({ queryKey: COHORTS_KEY, exact: true });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = CohortInputSchema.safeParse({
      tier: form.tier,
      title: form.title,
      description: form.description,
      imageUrl: form.imageUrl.trim() || null,
      project: form.project.trim() || null,
      pricePaise: paise(form.price),
      comparePaise: paise(form.compare),
      startsAt: fromLocalInput(form.startsAt),
      endsAt: fromLocalInput(form.endsAt),
      timing: form.timing,
      classLink: form.classLink.trim() || null,
      status: form.status,
    });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      toast.error(`${String(issue?.path[0] ?? "Cohort")}: ${issue?.message ?? "Check the form"}`);
      return;
    }
    save.mutate(parsed.data);
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <Section
        title="The cohort"
        description="What learners see on the cohort pages and their dashboard."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="c-title">Title</FieldLabel>
            <Input
              id="c-title"
              maxLength={120}
              value={form.title}
              onChange={(e) => set({ title: e.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel>Track</FieldLabel>
            <Choice
              value={form.tier}
              onChange={(tier: PaidTier) => set({ tier })}
              items={PAID_TIERS.map((value) => ({ value, label: TIER_NAMES[value] }))}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="c-project">Project this batch builds</FieldLabel>
            <Input
              id="c-project"
              maxLength={120}
              placeholder="A WhatsApp-style chat app"
              value={form.project}
              onChange={(e) => set({ project: e.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="c-image">Image link</FieldLabel>
            <Input
              id="c-image"
              type="url"
              placeholder="https://…"
              value={form.imageUrl}
              onChange={(e) => set({ imageUrl: e.target.value })}
            />
            <FieldDescription>Optional. A wide image (2:1) looks best.</FieldDescription>
          </Field>
        </div>
        <Field>
          <FieldLabel>Description</FieldLabel>
          <MarkdownEditor
            label="Description"
            value={form.description}
            onChange={(description) => set({ description })}
          />
        </Field>
      </Section>

      <Section
        title="Dates and class"
        description="Times are in your own time zone. The class link is shown only to enrolled learners."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="c-starts">Starts</FieldLabel>
            <Input
              id="c-starts"
              type="datetime-local"
              value={form.startsAt}
              onChange={(e) => set({ startsAt: e.target.value })}
            />
            <FieldDescription>Learners can refund themselves until then.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="c-ends">Ends</FieldLabel>
            <Input
              id="c-ends"
              type="datetime-local"
              value={form.endsAt}
              onChange={(e) => set({ endsAt: e.target.value })}
            />
            <FieldDescription>
              Access lasts until this plus the track&apos;s days. Empty: open-ended.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="c-timing">Class timing</FieldLabel>
            <Input
              id="c-timing"
              maxLength={160}
              placeholder="Mon, Wed, Fri · 8–9:30 PM IST"
              value={form.timing}
              onChange={(e) => set({ timing: e.target.value })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="c-link">Class link</FieldLabel>
            <Input
              id="c-link"
              type="url"
              placeholder="https://meet.google.com/…"
              value={form.classLink}
              onChange={(e) => set({ classLink: e.target.value })}
            />
            <FieldDescription>
              Google Meet, Zoom or any https link. Opens in a new tab.
            </FieldDescription>
          </Field>
        </div>
      </Section>

      <Section title="Fee and status">
        <div className="grid gap-4 md:grid-cols-3">
          <Field>
            <FieldLabel htmlFor="c-price">Fee (₹)</FieldLabel>
            <Input
              id="c-price"
              type="number"
              min={1}
              step="0.01"
              value={form.price}
              onChange={(e) => set({ price: e.target.value })}
            />
            <FieldDescription>
              Charged when a reviewed learner pays. Already-paid fees don&apos;t change.
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="c-compare">Struck-through price (₹)</FieldLabel>
            <Input
              id="c-compare"
              type="number"
              min={1}
              step="0.01"
              value={form.compare}
              onChange={(e) => set({ compare: e.target.value })}
            />
            <FieldDescription>Optional, shown crossed out next to the fee.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Status</FieldLabel>
            <Choice
              value={form.status}
              onChange={(status: CohortStatus) => set({ status })}
              items={COHORT_STATUSES.map((value) => ({
                value,
                label: value[0]!.toUpperCase() + value.slice(1),
              }))}
            />
            <FieldDescription>{STATUS_HELP[form.status]}</FieldDescription>
          </Field>
        </div>
      </Section>

      <SaveBar
        creating={false}
        live={cohort.status === "active"}
        pending={save.isPending}
        dirty={dirty}
        onDiscard={discard}
      />
    </form>
  );
}

type Filter = ApplicationStatus | "all";

function Applications({ cohort }: { cohort: AdminCohort }) {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const key = [...COHORTS_KEY, cohort.id, "applications"];

  const applications = useInfiniteQuery({
    queryKey: [...key, filter],
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams();
      if (filter !== "all") params.set("status", filter);
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<AdminApplication>>(`/admin/cohorts/${cohort.id}/applications?${params}`);
    },
    initialPageParam: "",
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });
  const rows = applications.data?.pages.flatMap((page) => page.items) ?? [];

  const review = useMutation({
    mutationFn: ({ id, ...body }: { id: string; status?: ApplicationStatus; note?: string }) =>
      apiFetch<AdminApplication>(`/admin/cohorts/applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify(body),
      }),
    onSuccess: (_saved, { status }) => {
      if (status === "payment_pending") toast.success("Reviewed. They've been emailed a pay link.");
      else if (status === "rejected") toast.success("Marked not selected. They've been emailed.");
      else if (status) toast.success("Moved back to applied");
      else toast.success("Note saved");
      void queryClient.invalidateQueries({ queryKey: key });
      void queryClient.invalidateQueries({ queryKey: COHORTS_KEY, exact: true });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  async function exportCsv() {
    setExporting(true);
    try {
      const res = await apiRequest(`/admin/cohorts/${cohort.id}/applications.csv`);
      const url = URL.createObjectURL(await res.blob());
      const link = document.createElement("a");
      link.href = url;
      link.download = `${cohort.title}-applications.csv`;
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <PanelTabs
          value={filter}
          onChange={setFilter}
          tabs={[
            { value: "all", label: "All" },
            ...APPLICATION_STATUSES.map((value) => ({
              value,
              label: APPLICATION_STATUS_LABELS[value],
            })),
          ]}
        />
        <Button variant="outline" size="sm" disabled={exporting} onClick={() => void exportCsv()}>
          {exporting ? <Spinner /> : <DownloadSimpleIcon />}
          Export CSV
        </Button>
      </div>

      {applications.isPending ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : applications.isError ? (
        <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load applications.</p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border bg-card p-10 text-center text-muted-foreground">
          {filter === "all"
            ? cohort.status === "active"
              ? "No applications yet."
              : "No applications. Set the cohort active to take them."
            : `No applications are ${APPLICATION_STATUS_LABELS[filter].toLowerCase()}.`}
        </p>
      ) : (
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
          {rows.map((application) => (
            <ApplicationRow
              key={application.id}
              application={application}
              fee={cohort.pricePaise}
              open={open === application.id}
              onToggle={() => setOpen(open === application.id ? null : application.id)}
              pending={review.isPending}
              onReview={(body) => review.mutate({ id: application.id, ...body })}
            />
          ))}
        </ul>
      )}

      {applications.hasNextPage && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            disabled={applications.isFetchingNextPage}
            onClick={() => void applications.fetchNextPage()}
          >
            {applications.isFetchingNextPage && <Spinner />}
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}

function ApplicationRow({
  application,
  fee,
  open,
  onToggle,
  pending,
  onReview,
}: {
  application: AdminApplication;
  fee: number;
  open: boolean;
  onToggle: () => void;
  pending: boolean;
  onReview: (body: { status?: ApplicationStatus; note?: string }) => void;
}) {
  const [note, setNote] = useState(application.note);
  const whatsapp = application.phone.replace(/[^0-9]/g, "");
  const can = (to: ApplicationStatus) => canMoveTo(application.status, to);

  return (
    <li>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-left transition-colors hover:bg-muted/40"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{application.name}</span>
          <span className="block truncate text-xs text-muted-foreground">
            {application.email} · {application.phone}
          </span>
        </span>
        <Badge className={TONE_SOFT[APPLICATION_TONE[application.status]]}>
          {APPLICATION_STATUS_LABELS[application.status]}
        </Badge>
        <span className="text-xs text-muted-foreground">
          {formatDateTime(application.createdAt)}
        </span>
        <CaretDownIcon className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="space-y-4 border-t bg-muted/20 px-4 py-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={`mailto:${application.email}`} />}
            >
              <EnvelopeSimpleIcon />
              Email
            </Button>
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              render={<a href={`tel:${application.phone}`} />}
            >
              <PhoneIcon />
              Call
            </Button>
            {whatsapp && (
              <Button
                variant="outline"
                size="sm"
                nativeButton={false}
                render={
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" />
                }
              >
                <WhatsappLogoIcon />
                WhatsApp
              </Button>
            )}
            {application.user && (
              <span className="self-center text-sm text-muted-foreground">
                @{application.user.username}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-sm font-medium">Why they want to join</p>
            <p className="text-sm whitespace-pre-line text-muted-foreground">
              {application.reason || "They didn't say."}
            </p>
          </div>

          <Field>
            <FieldLabel htmlFor={`note-${application.id}`}>
              Your note (only staff see it)
            </FieldLabel>
            <Textarea
              id={`note-${application.id}`}
              rows={2}
              maxLength={2000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-2">
            {note !== application.note && (
              <Button
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => onReview({ note })}
              >
                Save note
              </Button>
            )}
            <span className="flex-1" />
            {can("applied") && (
              <Button
                variant="ghost"
                size="sm"
                disabled={pending}
                onClick={() => onReview({ status: "applied" })}
              >
                Move back to applied
              </Button>
            )}
            {can("rejected") && (
              <Button
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => onReview({ status: "rejected" })}
              >
                Not selected
              </Button>
            )}
            {can("payment_pending") && (
              <Button
                size="sm"
                disabled={pending}
                onClick={() => onReview({ status: "payment_pending" })}
              >
                Mark reviewed · ask for {formatPrice(fee)}
              </Button>
            )}
            {application.paidAt && (
              <span className="text-sm text-success">
                Paid {formatDateTime(application.paidAt)}
              </span>
            )}
          </div>
        </div>
      )}
    </li>
  );
}
