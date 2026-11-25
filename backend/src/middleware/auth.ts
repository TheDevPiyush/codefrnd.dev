import type { Request, RequestHandler } from "express";
import { can, ErrorCode, type Permission } from "@codefrnd/shared";
import { actorCan, type Actor } from "../lib/actor";
import { AppError } from "../lib/errors";
import { verifyAccessToken, type AuthContext } from "../lib/supabase";
import { findIntegrationByKey, isApiKey } from "../modules/integrations/integrations.service";
import { loadProfile, type SessionProfile } from "../modules/me/me.service";

const signInRequired = () => new AppError(ErrorCode.Unauthenticated, "Sign in required");
const profileRequired = () =>
  new AppError(ErrorCode.ProfileRequired, "Choose a username to continue");
const forbidden = () => new AppError(ErrorCode.Forbidden, "You don't have permission to do that");

function bearerToken(req: Request): string {
  const header = req.headers.authorization;
  return header?.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

// Runs on every /api request. No token means anonymous; an invalid token is rejected with
// TOKEN_EXPIRED so the client refreshes and retries instead of silently acting anonymous.
// An API key is not a session: only the content API's authenticateActor accepts it.
export const optionalAuth: RequestHandler = async (req, _res, next) => {
  const token = bearerToken(req);
  if (!token || isApiKey(token)) {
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
      else if (!can(req.profile?.role, permission)) next(forbidden());
      else next();
    });
  };
}

/** The content API's sign-in: a staff session or an API key (n8n, Claude, scripts). */
export const authenticateActor: RequestHandler = async (req, res, next) => {
  const token = bearerToken(req);
  if (!isApiKey(token)) {
    await requireProfile(req, res, (err?: unknown) => {
      if (req.profile) req.actor = { kind: "user", profile: req.profile };
      next(err);
    });
    return;
  }
  const integration = await findIntegrationByKey(token);
  if (!integration) {
    next(new AppError(ErrorCode.Unauthenticated, "This API key is invalid, expired or revoked"));
    return;
  }
  req.actor = { kind: "integration", ...integration };
  next();
};

export function requireScope(permission: Permission): RequestHandler {
  return (req, _res, next) => {
    next(req.actor && actorCan(req.actor, permission) ? undefined : forbidden());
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

export function actorOf(req: Request): Actor {
  if (!req.actor) throw signInRequired();
  return req.actor;
}
