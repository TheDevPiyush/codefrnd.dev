import type { ActivityKind } from "../activity";
import type { LanguageId, ProjectLanguage } from "../languages";
import type { IntegrationScope, Role } from "../permissions";
import type { Tier } from "../plans";
import type { Difficulty, ProblemKind, ProblemStatus, Verdict } from "../practice";
import type {
  ContentSource,
  ContentStatus,
  CourseInput,
  LessonInput,
  ProblemInput,
  ValidationStatus,
} from "../schemas/content";

export const ErrorCode = {
  BadRequest: "BAD_REQUEST",
  ValidationFailed: "VALIDATION_FAILED",
  Unauthenticated: "UNAUTHENTICATED",
  TokenExpired: "TOKEN_EXPIRED",
  ProfileRequired: "PROFILE_REQUIRED",
  Forbidden: "FORBIDDEN",
  NotFound: "NOT_FOUND",
  Conflict: "CONFLICT",
  RateLimited: "RATE_LIMITED",
  /** The content belongs to a higher tier. `details.requiredTier` says which. */
  PlanRequired: "PLAN_REQUIRED",
  PayloadTooLarge: "PAYLOAD_TOO_LARGE",
  UpstreamUnavailable: "UPSTREAM_UNAVAILABLE",
  Internal: "INTERNAL",
} as const;
export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ApiErrorBody {
  error: {
    code: ErrorCode;
    message: string;
    details?: unknown;
  };
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}

export interface HealthResponse {
  status: "ok" | "degraded";
  db: "up" | "down";
  redis: "up" | "down";
  lab: "up" | "down";
  uptimeSeconds: number;
}

export interface PublicUser {
  id: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
}

/** `profile` is null until the user has picked a username. */
export interface MeResponse {
  id: string;
  email: string | null;
  role: Role;
  /** The user's IANA time zone; "UTC" until the browser reports one. */
  timeZone: string;
  profile: PublicUser | null;
  /** The learner's tier now; free until they buy one. */
  plan: { tier: Tier; until: string | null };
}

/** Days with any practice (see ACTIVITY_KINDS), counted in the user's time zone. */
export interface StreakSummary {
  /** Consecutive active days ending today, or yesterday while today is still open. */
  currentStreak: number;
  longestStreak: number;
  /** False while currentStreak > 0 means the streak breaks unless the user runs code today. */
  activeToday: boolean;
  /** YYYY-MM-DD in the user's time zone. */
  today: string;
}

export interface ActivityDaySummary {
  /** YYYY-MM-DD in the user's time zone. */
  day: string;
  counts: Partial<Record<ActivityKind, number>>;
}

export interface ActivityOverview {
  streak: StreakSummary;
  /** Active days on the heatmap, from `activityHistoryStart(streak.today)` up to today. */
  days: ActivityDaySummary[];
}

export interface AdminUser extends PublicUser {
  role: Role;
  email: string | null;
  createdAt: string;
  lastSignInAt: string | null;
  runtimeProfileId: string | null;
  tier: Tier;
  /** When the current tier ends. Null on free. */
  tierUntil: string | null;
}

export interface AuditLogEntry {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  metadata: unknown;
  createdAt: string;
  actor: { id: string; username: string } | null;
  integration: { id: string; name: string } | null;
}

/** Who made a change: a staff member or an API key. */
export type ContentAuthor =
  | { kind: "user"; id: string; username: string }
  | { kind: "integration"; id: string; name: string };

export interface ContentProblemSummary extends ContentLifecycle {
  kind: ProblemKind;
  title: string;
  difficulty: Difficulty;
  access: Tier;
  validation: ValidationStatus;
  version: number;
}

/** How the reference solutions did on the tests. Staff only, so hidden tests are shown in full. */
export interface ValidationReport {
  version: number;
  languages: {
    language: LanguageId;
    verdict: Verdict;
    passed: number;
    total: number;
    /** The first failing test. */
    failed?: {
      index: number;
      input: string;
      expected: string | null;
      actual: string | null;
      message?: string;
    };
  }[];
  /** Validation couldn't run at all, e.g. the code runner was offline. */
  error?: string;
}

export interface ContentProblem extends ContentProblemSummary, ContentReview {
  /** The editable content, in the shape PUT and PATCH accept. */
  input: ProblemInput;
  validationReport: ValidationReport | null;
}

/** A bulk status change: how many items now have the status, and the ones that couldn't. */
export interface ContentBulkStatusResult {
  done: number;
  failed: { id: string; title: string; message: string }[];
}

/** What every piece of content carries about its lifecycle. */
interface ContentLifecycle {
  id: string;
  slug: string;
  status: ContentStatus;
  source: ContentSource;
  author: ContentAuthor | null;
  deletedAt: string | null;
  updatedAt: string;
}

interface ContentReview {
  reviewedBy: { id: string; username: string } | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface ContentLessonSummary extends ContentLifecycle {
  courseId: string;
  title: string;
  section: string;
  position: number;
  /** The exercise problem's slug. */
  exercise: string | null;
}

export interface ContentLesson extends ContentLessonSummary, ContentReview {
  input: LessonInput;
}

export interface ContentCourseSummary extends ContentLifecycle {
  title: string;
  language: LanguageId;
  level: Difficulty;
  access: Tier;
  lessonCount: number;
}

export interface ContentCourse extends ContentCourseSummary, ContentReview {
  input: CourseInput;
  /** In order, deleted ones included. */
  lessons: ContentLessonSummary[];
}

/** How learners got on with a problem. */
export interface ProblemAnalytics {
  /** Learners with at least one graded submission. */
  learners: number;
  solved: number;
  submissions: number;
  /** Learners who solved it on their 1st, 2nd, 3rd, 4th, and 5th or later try. */
  triesToSolve: number[];
  verdicts: { verdict: Verdict; count: number }[];
  languages: { language: LanguageId; count: number }[];
  /** The most recently active learners, newest first. */
  recent: {
    user: Omit<PublicUser, "id">;
    status: ProblemStatus;
    attempts: number;
    solvedOnAttempt: number | null;
    solvedAt: string | null;
    lastAttemptAt: string;
  }[];
}

/** How far learners have got through a course. */
export interface CourseAnalytics {
  /** Learners who completed at least one of its published lessons. */
  learners: number;
  /** Learners who completed every published lesson. */
  finished: number;
  /** Published lessons in order, with how many learners completed each. */
  lessons: { id: string; title: string; completed: number }[];
}

export interface ContentRevisionSummary {
  id: string;
  action: string;
  author: ContentAuthor | null;
  createdAt: string;
}

export interface IntegrationSummary {
  id: string;
  name: string;
  keyPrefix: string;
  scopes: IntegrationScope[];
  createdBy: { id: string; username: string } | null;
  lastUsedAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  createdAt: string;
}

/** Returned once, when the key is made. Only its hash is stored. */
export interface CreatedIntegration extends IntegrationSummary {
  key: string;
}

export interface UsernameAvailability {
  username: string;
  available: boolean;
  reason?: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  language: ProjectLanguage;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectFile {
  path: string;
  type: "FILE" | "FOLDER";
  content: string | null;
}

export interface ProjectDetail extends ProjectSummary {
  entryPath: string;
  files: ProjectFile[];
}
