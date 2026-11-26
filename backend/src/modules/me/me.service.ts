import {
  ErrorCode,
  type CreateProfileSchema,
  type MeResponse,
  type PublicUser,
  type Role,
  type UpdateProfileSchema,
} from "@codefrnd/shared";
import type { z } from "zod";
import { Prisma } from "../../generated/prisma/client";
import { cached, invalidate } from "../../lib/cache";
import { AppError } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import type { AuthContext } from "../../lib/supabase";
import { dropLeaderboards } from "../activity/leaderboard.service";
import { getEntitlement } from "../billing/billing.service";

export type SessionProfile = PublicUser & { role: Role; timeZone: string };

const PROFILE_TTL_SECONDS = 600;
export const profileCacheKey = (userId: string) => `profile:${userId}`;

const sessionProfileSelect = {
  id: true,
  username: true,
  displayName: true,
  avatarUrl: true,
  role: true,
  timeZone: true,
} satisfies Prisma.ProfileSelect;

// Read on nearly every authenticated request (requireProfile, /me), so it lives in Redis.
export function loadProfile(userId: string): Promise<SessionProfile | null> {
  return cached(profileCacheKey(userId), PROFILE_TTL_SECONDS, () =>
    prisma.profile.findUnique({ where: { id: userId }, select: sessionProfileSelect }),
  );
}

export async function getMe(auth: AuthContext): Promise<MeResponse> {
  const profile = await loadProfile(auth.userId);
  if (!profile) {
    return {
      id: auth.userId,
      email: auth.email,
      role: "USER",
      timeZone: "UTC",
      profile: null,
      plan: { tier: "free", until: null },
    };
  }
  const { role, timeZone, ...publicProfile } = profile;
  const { tier, until } = await getEntitlement(auth.userId);
  return {
    id: auth.userId,
    email: auth.email,
    role,
    timeZone,
    profile: publicProfile,
    plan: { tier, until },
  };
}

function metadataString(metadata: Record<string, unknown>, key: string): string | null {
  const value = metadata[key];
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function rethrowUsernameTaken(err: unknown): never {
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
    throw new AppError(ErrorCode.Conflict, "That username is taken", { field: "username" });
  }
  throw err;
}

export async function createProfile(
  auth: AuthContext,
  input: z.output<typeof CreateProfileSchema>,
): Promise<PublicUser> {
  const existing = await prisma.profile.findUnique({ where: { id: auth.userId } });
  if (existing) throw new AppError(ErrorCode.Conflict, "Profile already exists");

  const profile = await prisma.profile
    .create({
      data: {
        id: auth.userId,
        username: input.username,
        displayName:
          input.displayName ??
          metadataString(auth.metadata, "full_name") ??
          metadataString(auth.metadata, "name"),
        avatarUrl: metadataString(auth.metadata, "avatar_url"),
      },
      select: sessionProfileSelect,
    })
    .catch(rethrowUsernameTaken);

  await invalidate(profileCacheKey(auth.userId));
  const { role, timeZone, ...publicProfile } = profile;
  return publicProfile;
}

export async function updateProfile(
  userId: string,
  input: z.output<typeof UpdateProfileSchema>,
): Promise<PublicUser> {
  const profile = await prisma.profile
    .update({
      where: { id: userId },
      data: {
        ...(input.username !== undefined && { username: input.username }),
        ...(input.displayName !== undefined && { displayName: input.displayName }),
        ...(input.timeZone !== undefined && { timeZone: input.timeZone }),
        ...(input.showOnLeaderboard !== undefined && {
          showOnLeaderboard: input.showOnLeaderboard,
        }),
      },
      select: sessionProfileSelect,
    })
    .catch(rethrowUsernameTaken);

  await invalidate(profileCacheKey(userId));
  if (input.showOnLeaderboard !== undefined) await dropLeaderboards();
  const { role, timeZone, ...publicProfile } = profile;
  return publicProfile;
}
