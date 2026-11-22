import { Router } from "express";
import {
  AdminUsersQuerySchema,
  AssignRuntimeProfileSchema,
  can,
  UpdateRoleSchema,
} from "@codefrnd/shared";
import { z } from "zod";
import { profileOf, requirePermission } from "../../middleware/auth";
import { listAuditLog, listUsers, setUserRole, setUserRuntimeProfile } from "./admin.service";

export const adminRouter = Router();

adminRouter.get("/users", requirePermission("users:read"), async (req, res) => {
  const query = AdminUsersQuerySchema.parse(req.query);
  const includeEmail = can(profileOf(req).role, "users:manageRoles");
  res.json(await listUsers(query, includeEmail));
});

adminRouter.patch("/users/:id/role", requirePermission("users:manageRoles"), async (req, res) => {
  const userId = z.uuid().parse(req.params.id);
  const { role } = UpdateRoleSchema.parse(req.body);
  await setUserRole(profileOf(req), userId, role);
  res.status(204).end();
});

adminRouter.patch(
  "/users/:id/runtime-profile",
  requirePermission("lab:manageLimits"),
  async (req, res) => {
    const userId = z.uuid().parse(req.params.id);
    const { profileId } = AssignRuntimeProfileSchema.parse(req.body);
    await setUserRuntimeProfile(profileOf(req), userId, profileId);
    res.status(204).end();
  },
);

adminRouter.get("/audit-log", requirePermission("auditLog:read"), async (req, res) => {
  const { cursor } = z.object({ cursor: z.string().optional() }).parse(req.query);
  res.json(await listAuditLog(cursor));
});
