import {
  canMoveTo,
  cohortRefundOpen,
  ErrorCode,
  PAID_TIERS,
  TIER_NAMES,
  type AdminApplication,
  type AdminCohort,
  type AdminCohortSummary,
  type ApplicationsQuerySchema,
  type ApplySchema,
  type CheckoutOrder,
  type CohortInput,
  type CohortsOverview,
  type LearnerApplication,
  type Page,
  type PaidTier,
  type PublicCohort,
  type ReviewSchema,
} from "@codefrnd/shared";
import type { z } from "zod";
import { Prisma, type Cohort } from "../../generated/prisma/client";
import { recordAudit } from "../../lib/audit";
import { cached, invalidate } from "../../lib/cache";
import { toSafeCsv } from "../../lib/csv";
import { lower, upper } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import type { SessionProfile } from "../me/me.service";
import { createCohortOrder, dropEntitlements, getPlans, notifyApplicant } from "./billing.service";

const ACTIVE_CACHE_KEY = "cohorts:active";
const ACTIVE_TTL_SECONDS = 300;
const PAGE_SIZE = 30;
const EXPORT_LIMIT = 5000;

const tierOf = (cohort: Cohort) => lower(cohort.tier) as PaidTier;

function toPublic(cohort: Cohort): PublicCohort {
  return {
    id: cohort.id,
    tier: tierOf(cohort),
    title: cohort.title,
    description: cohort.description,
    imageUrl: cohort.imageUrl,
    project: cohort.project,
    pricePaise: cohort.pricePaise,
    comparePaise: cohort.comparePaise,
    startsAt: cohort.startsAt?.toISOString() ?? null,
    endsAt: cohort.endsAt?.toISOString() ?? null,
    timing: cohort.timing,
  };
}

const activeCohorts = () =>
  cached(ACTIVE_CACHE_KEY, ACTIVE_TTL_SECONDS, async () =>
    (await prisma.cohort.findMany({ where: { status: "ACTIVE" } })).map(toPublic),
  );

// ---- Learners

/** Both tracks with their active cohort, and the learner's own application when signed in. */
export async function getCohortsOverview(userId: string | null): Promise<CohortsOverview> {
  const [plans, active] = await Promise.all([getPlans(), activeCohorts()]);
  const applications = userId
    ? await prisma.cohortApplication.findMany({
        where: { userId, cohortId: { in: active.map((cohort) => cohort.id) } },
        include: {
          cohort: { select: { classLink: true, startsAt: true } },
          payments: {
            where: { status: { in: ["PAID", "REFUND_PENDING"] } },
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      })
    : [];
  const planOf = (tier: string) => plans.find((plan) => plan.tier === tier);
  const free = planOf("free");
  if (!free) throw new Error("The free plan row is missing");

  return {
    free,
    tracks: PAID_TIERS.flatMap((tier) => {
      const plan = planOf(tier);
      if (!plan) return [];
      const cohort = active.find((c) => c.tier === tier) ?? null;
      const row = cohort && applications.find((a) => a.cohortId === cohort.id);
      const payment = row?.payments[0];
      const application: LearnerApplication | null = row
        ? {
            id: row.id,
            status: lower(row.status),
            createdAt: row.createdAt.toISOString(),
            paidAt: row.paidAt?.toISOString() ?? null,
            paymentId: payment?.id ?? null,
            refundable:
              payment?.status === "PAID" &&
              payment.refundRequestedAt === null &&
              cohortRefundOpen(row.cohort.startsAt, new Date()),
          }
        : null;
      return [
        {
          plan,
          cohort,
          application,
          classLink: row?.status === "ENROLLED" ? row.cohort.classLink : null,
        },
      ];
    }),
  };
}

export async function apply(
  profile: SessionProfile,
  cohortId: string,
  input: z.output<typeof ApplySchema>,
) {
  const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
  if (!cohort) throw notFound("Cohort");
  if (cohort.status !== "ACTIVE") {
    throw new AppError(ErrorCode.Conflict, "This cohort isn't taking applications.");
  }
  const application = await prisma.cohortApplication
    .create({ data: { ...input, cohortId, userId: profile.id } })
    .catch((err: unknown) => {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
        throw new AppError(ErrorCode.Conflict, "You've already applied to this cohort.");
      }
      throw err;
    });
  await notifyApplicant(application.id, "applied");
}

export async function startPayment(
  profile: SessionProfile,
  email: string | null,
  applicationId: string,
): Promise<CheckoutOrder> {
  const application = await prisma.cohortApplication.findFirst({
    where: { id: applicationId, userId: profile.id },
    include: { cohort: true },
  });
  if (!application) throw notFound("Application");
  const { cohort } = application;
  if (application.status === "ENROLLED") {
    throw new AppError(ErrorCode.Conflict, "You're already enrolled in this cohort.");
  }
  if (application.status !== "PAYMENT_PENDING" || cohort.status !== "ACTIVE") {
    throw new AppError(ErrorCode.Conflict, "This application isn't ready for payment.");
  }
  return createCohortOrder(profile, email, {
    id: application.id,
    tier: tierOf(cohort),
    pricePaise: cohort.pricePaise,
    title: cohort.title,
  });
}

// ---- Admin

function toAdmin(cohort: Cohort): AdminCohort {
  return {
    ...toPublic(cohort),
    status: lower(cohort.status),
    classLink: cohort.classLink,
    createdAt: cohort.createdAt.toISOString(),
    updatedAt: cohort.updatedAt.toISOString(),
  };
}

export async function listCohorts(): Promise<AdminCohortSummary[]> {
  const [cohorts, counts] = await Promise.all([
    prisma.cohort.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }] }),
    prisma.cohortApplication.groupBy({ by: ["cohortId", "status"], _count: true }),
  ]);
  const count = (cohortId: string, status?: string) =>
    counts
      .filter((row) => row.cohortId === cohortId && (!status || row.status === status))
      .reduce((sum, row) => sum + row._count, 0);
  return cohorts.map((cohort) => ({
    id: cohort.id,
    tier: tierOf(cohort),
    title: cohort.title,
    status: lower(cohort.status),
    startsAt: cohort.startsAt?.toISOString() ?? null,
    endsAt: cohort.endsAt?.toISOString() ?? null,
    applications: count(cohort.id),
    waiting: count(cohort.id, "APPLIED"),
    enrolled: count(cohort.id, "ENROLLED"),
    updatedAt: cohort.updatedAt.toISOString(),
  }));
}

export async function getCohort(id: string): Promise<AdminCohort> {
  const cohort = await prisma.cohort.findUnique({ where: { id } });
  if (!cohort) throw notFound("Cohort");
  return toAdmin(cohort);
}

const dataOf = (input: CohortInput) => ({
  ...input,
  tier: upper(input.tier),
  status: upper(input.status),
  startsAt: input.startsAt ? new Date(input.startsAt) : null,
  endsAt: input.endsAt ? new Date(input.endsAt) : null,
});

/** Only one cohort of a track runs at a time; the database's partial index backs this up. */
async function assertNoOtherActive(input: CohortInput, id?: string) {
  if (input.status !== "active") return;
  const other = await prisma.cohort.findFirst({
    where: { tier: upper(input.tier), status: "ACTIVE", ...(id && { NOT: { id } }) },
    select: { title: true },
  });
  if (other) {
    throw new AppError(
      ErrorCode.Conflict,
      `“${other.title}” is the active ${TIER_NAMES[input.tier]} cohort. Archive it first.`,
      { field: "status" },
    );
  }
}

export async function createCohort(actor: SessionProfile, input: CohortInput) {
  await assertNoOtherActive(input);
  const cohort = await prisma.$transaction(async (tx) => {
    const created = await tx.cohort.create({ data: { ...dataOf(input), createdById: actor.id } });
    await recordAudit(
      {
        actorId: actor.id,
        action: "cohort.create",
        targetType: "cohort",
        targetId: created.id,
        metadata: { tier: input.tier, title: input.title, status: input.status },
      },
      tx,
    );
    return created;
  });
  await invalidate(ACTIVE_CACHE_KEY);
  return toAdmin(cohort);
}

export async function updateCohort(actor: SessionProfile, id: string, input: CohortInput) {
  const before = await prisma.cohort.findUnique({
    where: { id },
    include: { _count: { select: { applications: true } } },
  });
  if (!before) throw notFound("Cohort");
  if (upper(input.tier) !== before.tier && before._count.applications > 0) {
    throw new AppError(ErrorCode.Conflict, "A cohort with applications can't change track.", {
      field: "tier",
    });
  }
  await assertNoOtherActive(input, id);
  const cohort = await prisma.$transaction(async (tx) => {
    const updated = await tx.cohort.update({ where: { id }, data: dataOf(input) });
    await recordAudit(
      {
        actorId: actor.id,
        action: "cohort.update",
        targetType: "cohort",
        targetId: id,
        metadata: {
          before: {
            status: before.status,
            pricePaise: before.pricePaise,
            startsAt: before.startsAt?.toISOString() ?? null,
            endsAt: before.endsAt?.toISOString() ?? null,
          },
          status: input.status,
          pricePaise: input.pricePaise,
          startsAt: input.startsAt,
          endsAt: input.endsAt,
        },
      },
      tx,
    );
    return updated;
  });
  // Its learners' access runs until its end date, so a new date changes what they hold.
  const enrolled = await prisma.cohortApplication.findMany({
    where: { cohortId: id, status: "ENROLLED" },
    select: { userId: true },
  });
  await Promise.all([
    invalidate(ACTIVE_CACHE_KEY),
    dropEntitlements(enrolled.map((row) => row.userId)),
  ]);
  return toAdmin(cohort);
}

const applicationInclude = {
  user: { select: { id: true, username: true } },
} satisfies Prisma.CohortApplicationInclude;

function toAdminApplication(
  row: Prisma.CohortApplicationGetPayload<{ include: typeof applicationInclude }>,
): AdminApplication {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    reason: row.reason,
    note: row.note,
    status: lower(row.status),
    user: row.user,
    createdAt: row.createdAt.toISOString(),
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    paidAt: row.paidAt?.toISOString() ?? null,
  };
}

export async function listApplications(
  cohortId: string,
  { status, cursor }: z.output<typeof ApplicationsQuerySchema>,
): Promise<Page<AdminApplication>> {
  const rows = await prisma.cohortApplication.findMany({
    where: { cohortId, ...(status && { status: upper(status) }) },
    include: applicationInclude,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });
  const items = rows.slice(0, PAGE_SIZE);
  return {
    items: items.map(toAdminApplication),
    nextCursor: rows.length > PAGE_SIZE ? (items.at(-1)?.id ?? null) : null,
  };
}

export async function reviewApplication(
  actor: SessionProfile,
  id: string,
  { status, note }: z.output<typeof ReviewSchema>,
): Promise<AdminApplication> {
  const before = await prisma.cohortApplication.findUnique({ where: { id } });
  if (!before) throw notFound("Application");
  const from = lower(before.status);
  const moving = status !== undefined && status !== from;
  if (moving && !canMoveTo(from, status)) {
    throw new AppError(
      ErrorCode.Conflict,
      `An application that's ${from} can't move to ${status}.`,
    );
  }
  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.cohortApplication.update({
      where: { id },
      data: {
        ...(note !== undefined && { note }),
        ...(moving && { status: upper(status), reviewedAt: new Date() }),
      },
      include: applicationInclude,
    });
    await recordAudit(
      {
        actorId: actor.id,
        action: moving ? "cohort.application.review" : "cohort.application.note",
        targetType: "cohort_application",
        targetId: id,
        metadata: { from, ...(moving && { to: status }) },
      },
      tx,
    );
    return row;
  });
  if (moving && (status === "payment_pending" || status === "rejected")) {
    await notifyApplicant(id, status);
  }
  return toAdminApplication(updated);
}

export async function exportApplicationsCsv(cohortId: string) {
  const cohort = await prisma.cohort.findUnique({ where: { id: cohortId } });
  if (!cohort) throw notFound("Cohort");
  const rows = await prisma.cohortApplication.findMany({
    where: { cohortId },
    include: applicationInclude,
    orderBy: { createdAt: "asc" },
    take: EXPORT_LIMIT,
  });
  const lines = [
    ["Applied at", "Name", "Email", "Phone", "Why", "Status", "User", "Note", "Paid at"],
    ...rows.map((row) => [
      row.createdAt.toISOString(),
      row.name,
      row.email,
      row.phone,
      row.reason,
      lower(row.status),
      `@${row.user.username}`,
      row.note,
      row.paidAt?.toISOString() ?? "",
    ]),
  ];
  const slug = cohort.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return { filename: `${slug || "cohort"}-applications.csv`, csv: toSafeCsv(lines) };
}
