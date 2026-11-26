import { LeaderboardQuerySchema } from "@codefrnd/shared";
import { Router } from "express";
import { prisma } from "../../lib/prisma";
import { profileOf, requireProfile } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import { getActivity, recordRun } from "./activity.service";
import { getLeaderboard } from "./leaderboard.service";

export const activityRouter = Router();

activityRouter.get("/", requireProfile, async (req, res) => {
  const profile = profileOf(req);
  res.json(await getActivity(profile.id, profile.timeZone));
});

// A run that happened in the browser. It can be faked, but that only inflates your own streak.
activityRouter.post(
  "/runs",
  requireProfile,
  rateLimit("activity-run", 30, 60),
  async (req, res) => {
    const profile = profileOf(req);
    await recordRun(prisma, profile.id, profile.timeZone, new Date());
    res.status(204).end();
  },
);

export const leaderboardRouter = Router();

leaderboardRouter.get("/", requireProfile, async (req, res) => {
  const { period } = LeaderboardQuerySchema.parse(req.query);
  res.json(await getLeaderboard(profileOf(req).id, period));
});
