export const ROLES = ["USER", "MOD", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

const PERMISSIONS = {
  "admin:access": ["MOD", "ADMIN"],
  "users:read": ["MOD", "ADMIN"],
  "users:manageRoles": ["ADMIN"],
  "auditLog:read": ["ADMIN"],
  "content:read": ["MOD", "ADMIN"],
  /** Create content as a draft, and edit drafts. */
  "content:draft": ["MOD", "ADMIN"],
  /** Publish, archive and unpublish, and edit content that is live. */
  "content:publish": ["MOD", "ADMIN"],
  /** Soft delete and restore. */
  "content:delete": ["ADMIN"],
  "integrations:manage": ["ADMIN"],
  "plans:manage": ["ADMIN"],
  "forms:manage": ["ADMIN"],
  "cohorts:manage": ["ADMIN"],
  "lab:manageLimits": ["ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role | null | undefined, permission: Permission): boolean {
  return role != null && (PERMISSIONS[permission] as readonly Role[]).includes(role);
}

/** What an API key (n8n, Claude, a script) can be granted. Read and draft are the safe default. */
export const INTEGRATION_SCOPES = [
  "content:read",
  "content:draft",
  "content:publish",
  "content:delete",
] as const satisfies readonly Permission[];
export type IntegrationScope = (typeof INTEGRATION_SCOPES)[number];
export const DEFAULT_INTEGRATION_SCOPES: IntegrationScope[] = ["content:read", "content:draft"];
