import { Router } from "express";
import { UsernameSchema, type UsernameAvailability } from "@codefrnd/shared";
import { prisma } from "../../lib/prisma";

export const usernamesRouter = Router();

/** Availability check for the username picker. Public; the current user's own name counts as available. */
usernamesRouter.get("/:username", async (req, res) => {
  const parsed = UsernameSchema.safeParse(req.params.username);
  if (!parsed.success) {
    const body: UsernameAvailability = {
      username: req.params.username,
      available: false,
      reason: parsed.error.issues[0]?.message ?? "Invalid username",
    };
    res.json(body);
    return;
  }

  const username = parsed.data;
  const owner = await prisma.profile.findUnique({ where: { username }, select: { id: true } });
  const available = !owner || owner.id === req.auth?.userId;
  const body: UsernameAvailability = available
    ? { username, available }
    : { username, available, reason: "That username is taken" };
  res.json(body);
});
