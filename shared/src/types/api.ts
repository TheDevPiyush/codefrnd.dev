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
  profile: PublicUser | null;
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
