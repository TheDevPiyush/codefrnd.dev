import type { Request, RequestHandler } from "express";
import { can, ErrorCode, type Permission } from "@codefrnd/shared";
import { AppError } from "../lib/errors";
import { verifyAccessToken, type AuthContext } from "../lib/supabase";
import { loadProfile, type SessionProfile } from "../modules/me/me.service";

const signInRequired = () => new AppError(ErrorCode.Unauthenticated, "Sign in required");
const profileRequired = () =>
  new AppError(ErrorCode.ProfileRequired, "Choose a username to continue");

// Runs on every /api request. No token means anonymous; an invalid token is rejected with
// TOKEN_EXPIRED so the client refreshes and retries instead of silently acting anonymous.
export const optionalAuth: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    next();
    return;
  }
  const auth = await verifyAccessToken(token);
  if (!auth) {
    next(new AppError(ErrorCode.TokenExpired, "Session expired, please sign in again"));
    return;
  }
  req.auth = auth;
  next();
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  next(req.auth ? undefined : signInRequired());
};

export const requireProfile: RequestHandler = async (req, _res, next) => {
  if (!req.auth) {
    next(signInRequired());
    return;
  }
  const profile = await loadProfile(req.auth.userId);
  if (!profile) {
    next(profileRequired());
    return;
  }
  req.profile = profile;
  next();
};

export function requirePermission(permission: Permission): RequestHandler {
  return async (req, res, next) => {
    await requireProfile(req, res, (err?: unknown) => {
      if (err) next(err);
      else if (!can(req.profile?.role, permission)) {
        next(new AppError(ErrorCode.Forbidden, "You don't have permission to do that"));
      } else next();
    });
  };
}

export function authOf(req: Request): AuthContext {
  if (!req.auth) throw signInRequired();
  return req.auth;
}

export function profileOf(req: Request): SessionProfile {
  if (!req.profile) throw profileRequired();
  return req.profile;
}
