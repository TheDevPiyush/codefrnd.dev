"use client";

import {
  APPLICATION_STATUS_LABELS,
  ApplySchema,
  type PublicCohort,
  type TrackView,
} from "@codefrnd/shared";
import {
  ArrowSquareOutIcon,
  CalendarBlankIcon,
  CheckCircleIcon,
  ClockIcon,
  HourglassMediumIcon,
  ReceiptIcon,
  VideoCameraIcon,
} from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { TIER_ICONS, TIER_SOFT, TIER_TEXT } from "@/components/billing/tier-badge";
import { Markdown } from "@/components/markdown";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiError } from "@/lib/api";
import { cohortsQuery, COHORTS_HREF, formatDateTime, formatPrice } from "@/lib/billing";
import { cn } from "@/lib/utils";

export function LearnerCohorts({ enrolled }: { enrolled: boolean }) {
  const { user } = useAuth();
  const cohorts = useQuery(cohortsQuery(user?.id ?? null));

  useEffect(() => {
    if (enrolled) toast.success("You're enrolled! See you in class.");
  }, [enrolled]);

  if (cohorts.isPending) {
    return (
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
    );
  }
  if (cohorts.isError) {
    return (
      <p className="py-12 text-center text-muted-foreground">
        Couldn&apos;t load the cohorts. Check your connection and refresh.
      </p>
    );
  }
  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      {cohorts.data.tracks.map((track) => (
        <TrackPanel key={track.plan.tier} track={track} />
      ))}
    </div>
  );
}

function Schedule({ cohort, tierText }: { cohort: PublicCohort; tierText: string }) {
  return (
    <dl className="grid gap-2 text-sm sm:grid-cols-2">
      <div className="flex items-center gap-2">
        <CalendarBlankIcon className={cn("size-4 shrink-0", tierText)} />
        <dt className="sr-only">Starts</dt>
        <dd>
          {cohort.startsAt ? `Starts ${formatDateTime(cohort.startsAt)}` : "Start date coming soon"}
        </dd>
      </div>
      {cohort.timing && (
        <div className="flex items-center gap-2">
          <ClockIcon className={cn("size-4 shrink-0", tierText)} />
          <dt className="sr-only">Classes</dt>
          <dd>{cohort.timing}</dd>
        </div>
      )}
    </dl>
  );
}

function TrackPanel({ track }: { track: TrackView }) {
  const { plan, cohort, application, classLink } = track;
  const tier = plan.tier === "free" ? "zs" : plan.tier;
  const Icon = TIER_ICONS[tier];
  const [applying, setApplying] = useState(false);

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border bg-card">
      {cohort?.imageUrl ? (
        // A pasted link from admin, any host: next/image would need each host allow-listed.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cohort.imageUrl} alt="" className="aspect-[2/1] w-full object-cover" />
      ) : (
        <div className={cn("flex aspect-[3/1] items-center justify-center", TIER_SOFT[tier])}>
          <Icon
            weight="fill"
            className={cn("size-14 motion-safe:animate-float", TIER_TEXT[tier])}
          />
        </div>
      )}
      <div className="flex flex-1 flex-col gap-5 p-6">
        <div className="space-y-1.5">
          <p className={cn("text-sm font-medium", TIER_TEXT[tier])}>{plan.name}</p>
          <h2 className="font-heading text-2xl font-bold tracking-tight">
            {cohort?.title ?? "The next batch"}
          </h2>
          <p className="text-pretty text-muted-foreground">{plan.tagline}</p>
        </div>

        {!cohort ? (
          <div className="flex items-start gap-3 rounded-2xl bg-muted/50 p-4 text-sm">
            <HourglassMediumIcon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <p className="text-pretty text-muted-foreground">
              A new cohort is being planned. Dates will be announced soon, and this is where
              you&apos;ll apply.
            </p>
          </div>
        ) : (
          <>
            <Schedule cohort={cohort} tierText={TIER_TEXT[tier]} />
            {cohort.project && (
              <p className="rounded-2xl bg-muted/50 px-4 py-3 text-sm">
                <span className="font-medium">This batch builds: </span>
                {cohort.project}
              </p>
            )}
            {cohort.description && (
              <Markdown className="text-sm text-muted-foreground">{cohort.description}</Markdown>
            )}
            <div className="mt-auto space-y-3 border-t pt-5">
              {!application ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm">
                    <span className="font-heading text-2xl font-bold">
                      {formatPrice(cohort.pricePaise)}
                    </span>{" "}
                    {cohort.comparePaise && (
                      <s className="text-muted-foreground">{formatPrice(cohort.comparePaise)}</s>
                    )}{" "}
                    <span className="text-muted-foreground">once, after we review</span>
                  </p>
                  <Button size="lg" onClick={() => setApplying(true)}>
                    Apply
                  </Button>
                </div>
              ) : (
                <ApplicationState track={track} cohort={cohort} classLink={classLink} />
              )}
            </div>
            <ApplyDialog cohort={cohort} open={applying} onOpenChange={setApplying} />
          </>
        )}
        {/* A full page load: see COHORTS_HREF. */}
        <a
          href={`${COHORTS_HREF}#${tier}`}
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          What you&apos;ll learn in {plan.name}
        </a>
      </div>
    </article>
  );
}

function ApplicationState({
  track,
  cohort,
  classLink,
}: {
  track: TrackView;
  cohort: PublicCohort;
  classLink: string | null;
}) {
  const application = track.application;
  if (!application) return null;
  const label = APPLICATION_STATUS_LABELS[application.status];

  switch (application.status) {
    case "applied":
      return (
        <Status icon={HourglassMediumIcon} tone="text-warning" label={label}>
          We&apos;ve got your application and will get in touch soon, usually within a couple of
          days.
        </Status>
      );
    case "payment_pending":
      return (
        <div className="space-y-3">
          <Status icon={CheckCircleIcon} tone="text-success" label="You're in: one step left">
            Your application has been reviewed. Pay the fee to confirm your seat. You can get it all
            back yourself until the cohort starts.
          </Status>
          {/* Checkout runs outside the app's isolation: a full page load, see COHORTS_HREF. */}
          <Button
            size="lg"
            className="w-full"
            nativeButton={false}
            render={<a href={`${COHORTS_HREF}/pay/${application.id}`} />}
          >
            <ReceiptIcon />
            Pay {formatPrice(cohort.pricePaise)}
          </Button>
        </div>
      );
    case "enrolled":
      return (
        <div className="space-y-3">
          <Status icon={CheckCircleIcon} tone="text-success" label="You're enrolled">
            {cohort.startsAt
              ? `Classes start ${formatDateTime(cohort.startsAt)}.`
              : "We'll share the start date soon."}{" "}
            {track.plan.name} content and lab limits are open for you.
          </Status>
          {classLink ? (
            <Button
              size="lg"
              className="w-full"
              nativeButton={false}
              render={<a href={classLink} target="_blank" rel="noopener noreferrer" />}
            >
              <VideoCameraIcon weight="fill" />
              Join class
              <ArrowSquareOutIcon data-icon="inline-end" />
            </Button>
          ) : (
            <p className="rounded-xl bg-muted/50 px-4 py-3 text-center text-sm text-muted-foreground">
              The class link shows up here before the first class.
            </p>
          )}
        </div>
      );
    case "rejected":
      return (
        <Status icon={HourglassMediumIcon} tone="text-muted-foreground" label={label}>
          We couldn&apos;t offer you a seat in this batch. The free courses and practice are all
          yours, and you&apos;re welcome to apply for the next one.
        </Status>
      );
    case "cancelled":
      return (
        <Status icon={ReceiptIcon} tone="text-muted-foreground" label="Refunded">
          Your fee was refunded and your seat given up. You&apos;re welcome back for a later batch.
        </Status>
      );
  }
}

function Status({
  icon: StatusIcon,
  tone,
  label,
  children,
}: {
  icon: typeof CheckCircleIcon;
  tone: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <StatusIcon weight="fill" className={cn("mt-0.5 size-5 shrink-0", tone)} />
      <div className="space-y-0.5">
        <p className="font-medium">{label}</p>
        <p className="text-sm text-pretty text-muted-foreground">{children}</p>
      </div>
    </div>
  );
}

function ApplyDialog({
  cohort,
  open,
  onOpenChange,
}: {
  cohort: PublicCohort;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { user, profile } = useAuth();
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ name: "", email: "", phone: "", reason: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [seenOpen, setSeenOpen] = useState(open);
  if (open !== seenOpen) {
    setSeenOpen(open);
    if (open) {
      setForm({
        name: profile?.displayName ?? "",
        email: user?.email ?? "",
        phone: "",
        reason: "",
      });
      setErrors({});
    }
  }

  const apply = useMutation({
    mutationFn: (body: object) =>
      apiFetch<void>(`/cohorts/${cohort.id}/applications`, {
        method: "POST",
        body: JSON.stringify(body),
      }),
    onSuccess: () => {
      toast.success("Application sent", { description: "We'll be in touch soon." });
      onOpenChange(false);
      void queryClient.invalidateQueries({ queryKey: ["cohorts"] });
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Couldn't send your application"),
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = ApplySchema.safeParse(form);
    if (!parsed.success) {
      setErrors(
        Object.fromEntries(
          parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]),
        ),
      );
      return;
    }
    setErrors({});
    apply.mutate(parsed.data);
  }

  const field = (key: keyof typeof form) => ({
    id: `apply-${key}`,
    value: form[key],
    "aria-invalid": errors[key] ? true : undefined,
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form className="space-y-5" onSubmit={submit} noValidate>
          <DialogHeader>
            <DialogTitle>Apply for {cohort.title}</DialogTitle>
            <DialogDescription>
              Nothing to pay yet. We read every application and contact you, then you pay to confirm
              your seat.
            </DialogDescription>
          </DialogHeader>
          <Field data-invalid={errors.name ? true : undefined}>
            <FieldLabel htmlFor="apply-name">Your name</FieldLabel>
            <Input autoComplete="name" maxLength={100} {...field("name")} />
            <FieldError>{errors.name}</FieldError>
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field data-invalid={errors.email ? true : undefined}>
              <FieldLabel htmlFor="apply-email">Email</FieldLabel>
              <Input type="email" autoComplete="email" maxLength={254} {...field("email")} />
              <FieldError>{errors.email}</FieldError>
            </Field>
            <Field data-invalid={errors.phone ? true : undefined}>
              <FieldLabel htmlFor="apply-phone">Phone (WhatsApp)</FieldLabel>
              <Input
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                placeholder="+91 98765 43210"
                maxLength={20}
                {...field("phone")}
              />
              <FieldError>{errors.phone}</FieldError>
            </Field>
          </div>
          <Field>
            <FieldLabel htmlFor="apply-reason">Why do you want to join? (optional)</FieldLabel>
            <Textarea rows={4} maxLength={1000} {...field("reason")} />
            <FieldDescription>
              Where you are now and what you hope to build. It helps us place you well.
            </FieldDescription>
          </Field>
          <DialogFooter>
            <Button type="submit" disabled={apply.isPending}>
              {apply.isPending && <Spinner />}
              Send application
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
