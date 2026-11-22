export const ROLES = ["USER", "MOD", "ADMIN"] as const;
export type Role = (typeof ROLES)[number];

const PERMISSIONS = {
  "admin:access": ["MOD", "ADMIN"],
  "users:read": ["MOD", "ADMIN"],
  "users:manageRoles": ["ADMIN"],
  "auditLog:read": ["ADMIN"],
  "content:write": ["MOD", "ADMIN"],
  "content:publish": ["MOD", "ADMIN"],
  "plans:manage": ["ADMIN"],
  "lab:manageLimits": ["ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function can(role: Role | null | undefined, permission: Permission): boolean {
  return role != null && (PERMISSIONS[permission] as readonly Role[]).includes(role);
}
