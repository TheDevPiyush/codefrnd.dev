import { z } from "zod";
import { PAID_TIERS, type PaidTier, type PlanView } from "./plans";

// A cohort is a live batch of one paid track. Learners apply, get reviewed, pay, then join.

export const COHORT_STATUSES = ["draft", "active", "archived"] as const;
export type CohortStatus = (typeof COHORT_STATUSES)[number];

export const APPLICATION_STATUSES = [
  "applied",
  "payment_pending",
  "enrolled",
  "rejected",
  "cancelled",
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: "Applied",
  payment_pending: "Payment pending",
  enrolled: "Enrolled",
  rejected: "Not selected",
  cancelled: "Cancelled",
};

/** What staff can move an application to. Enrolled and cancelled only come from payments. */
const REVIEW_MOVES: Partial<Record<ApplicationStatus, ApplicationStatus[]>> = {
  applied: ["payment_pending", "rejected"],
  payment_pending: ["applied", "rejected"],
  rejected: ["applied"],
};

export const canMoveTo = (from: ApplicationStatus, to: ApplicationStatus) =>
  REVIEW_MOVES[from]?.includes(to) ?? false;

const httpsUrl = z.url({ protocol: /^https$/, message: "Use a full https:// link" }).max(500);
const paise = z.number().int().min(100).max(10_000_000);

export const CohortInputSchema = z
  .object({
    tier: z.enum(PAID_TIERS),
    title: z.string().trim().min(3).max(120),
    description: z.string().trim().max(20_000).default(""),
    imageUrl: httpsUrl.nullable().default(null),
    /** The project this batch builds, shown on the cohort pages. */
    project: z.string().trim().max(120).nullable().default(null),
    pricePaise: paise,
    /** Shown struck through. */
    comparePaise: paise.nullable().default(null),
    startsAt: z.iso.datetime().nullable().default(null),
    endsAt: z.iso.datetime().nullable().default(null),
    /** Free text, e.g. "Mon, Wed, Fri · 8–9:30 PM IST". */
    timing: z.string().trim().max(160).default(""),
    /** Only enrolled learners ever see it. */
    classLink: httpsUrl.nullable().default(null),
    status: z.enum(COHORT_STATUSES).default("draft"),
  })
  .refine((c) => !c.startsAt || !c.endsAt || c.endsAt >= c.startsAt, {
    path: ["endsAt"],
    message: "The end can't be before the start",
  });
export type CohortInput = z.output<typeof CohortInputSchema>;

export const ApplySchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.email("Enter a valid email address").max(254),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ()-]{7,20}$/, "Enter a valid phone number"),
  reason: z.string().trim().max(1000).default(""),
});
export type ApplyInput = z.input<typeof ApplySchema>;

export const ReviewSchema = z
  .object({
    status: z.enum(APPLICATION_STATUSES).optional(),
    note: z.string().trim().max(2000).optional(),
  })
  .refine((r) => r.status !== undefined || r.note !== undefined, "Nothing to change");

export const ApplicationsQuerySchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  cursor: z.string().max(64).optional(),
});

/** A cohort as anyone sees it. Never carries the class link. */
export interface PublicCohort {
  id: string;
  tier: PaidTier;
  title: string;
  description: string;
  imageUrl: string | null;
  project: string | null;
  pricePaise: number;
  comparePaise: number | null;
  startsAt: string | null;
  endsAt: string | null;
  timing: string;
}

export interface LearnerApplication {
  id: string;
  status: ApplicationStatus;
  createdAt: string;
  paidAt: string | null;
  /** Can still be refunded by the learner (enrolled, before the start). */
  refundable: boolean;
  paymentId: string | null;
}

/** One paid track: its plan, its active cohort, and (signed in) the learner's application. */
export interface TrackView {
  plan: PlanView;
  cohort: PublicCohort | null;
  application: LearnerApplication | null;
  /** Set only for an enrolled learner. */
  classLink: string | null;
}

export interface CohortsOverview {
  free: PlanView;
  tracks: TrackView[];
}

export interface AdminCohortSummary {
  id: string;
  tier: PaidTier;
  title: string;
  status: CohortStatus;
  startsAt: string | null;
  endsAt: string | null;
  applications: number;
  /** Applied and not reviewed yet. */
  waiting: number;
  enrolled: number;
  updatedAt: string;
}

export interface AdminCohort extends Omit<PublicCohort, "id"> {
  id: string;
  status: CohortStatus;
  classLink: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  reason: string;
  note: string;
  status: ApplicationStatus;
  user: { id: string; username: string } | null;
  createdAt: string;
  reviewedAt: string | null;
  paidAt: string | null;
}
