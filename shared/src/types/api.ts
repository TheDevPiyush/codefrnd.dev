import type { ActivityKind } from "../activity";
import type { LanguageId } from "../languages";
import type { Role } from "../permissions";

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
}

export interface AuditLogEntry {
  id: string;
  action: string;
  targetType: string;
  targetId: string | null;
  metadata: unknown;
  createdAt: string;
  actor: { id: string; username: string } | null;
}

export interface UsernameAvailability {
  username: string;
  available: boolean;
  reason?: string;
}

export interface ProjectSummary {
  id: string;
  name: string;
  language: LanguageId;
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
