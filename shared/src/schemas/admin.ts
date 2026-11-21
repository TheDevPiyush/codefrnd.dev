import { z } from "zod";
import { ROLES } from "../permissions";

export const UpdateRoleSchema = z.object({ role: z.enum(ROLES) });

export const AdminUsersQuerySchema = z.object({
  query: z.string().trim().max(100).optional(),
  role: z.enum(ROLES).optional(),
  cursor: z.string().optional(),
});
