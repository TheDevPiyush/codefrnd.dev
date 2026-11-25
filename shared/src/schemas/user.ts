import { z } from "zod";

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 30;

/** Names that would collide with routes or look official. Compared lowercase. */
export const RESERVED_USERNAMES = new Set([
  "about",
  "account",
  "admin",
  "administrator",
  "api",
  "app",
  "auth",
  "billing",
  "blog",
  "codefrnd",
  "dashboard",
  "docs",
  "edufrnd",
  "explore",
  "help",
  "home",
  "login",
  "logout",
  "me",
  "new",
  "null",
  "onboarding",
  "official",
  "privacy",
  "profile",
  "root",
  "settings",
  "signin",
  "signout",
  "signup",
  "staff",
  "support",
  "system",
  "terms",
  "u",
  "undefined",
  "user",
  "users",
  "workspace",
  "workspaces",
]);

const USERNAME_PATTERN = /^[a-z0-9][a-z0-9_-]*$/;

/** Public handle. Stored lowercase, so uniqueness is case-insensitive. */
export const UsernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(USERNAME_MIN, `At least ${USERNAME_MIN} characters`)
  .max(USERNAME_MAX, `At most ${USERNAME_MAX} characters`)
  .regex(USERNAME_PATTERN, "Use letters, numbers, - and _, starting with a letter or number")
  .refine((name) => !RESERVED_USERNAMES.has(name), "This username is reserved");

export const DisplayNameSchema = z.string().trim().min(1).max(60);

/** An IANA time zone the runtime knows, e.g. "Asia/Kolkata". */
export const TimeZoneSchema = z
  .string()
  .max(64)
  .refine((timeZone) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone });
      return true;
    } catch {
      return false;
    }
  }, "Unknown time zone");

export const CreateProfileSchema = z.object({
  username: UsernameSchema,
  displayName: DisplayNameSchema.optional(),
});
export type CreateProfileInput = z.input<typeof CreateProfileSchema>;

export const UpdateProfileSchema = z.object({
  username: UsernameSchema.optional(),
  displayName: DisplayNameSchema.nullable().optional(),
  timeZone: TimeZoneSchema.optional(),
  showOnLeaderboard: z.boolean().optional(),
});
export type UpdateProfileInput = z.input<typeof UpdateProfileSchema>;

/** Best-effort username suggestion from an OAuth handle or email local part. */
export function suggestUsername(source: string | null | undefined): string {
  const base = ((source ?? "").split("@")[0] ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, USERNAME_MAX);
  return base.length >= USERNAME_MIN && !RESERVED_USERNAMES.has(base) ? base : "";
}
