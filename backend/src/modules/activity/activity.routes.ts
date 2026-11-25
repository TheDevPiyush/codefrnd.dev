import { LeaderboardQuerySchema } from "@codefrnd/shared";
import { Router } from "express";
import { profileOf, requireProfile } from "../../middleware/auth";
import { getActivity } from "./activity.service";
import { getLeaderboard } from "./leaderboard.service";

export const activityRouter = Router();

activityRouter.get("/", requireProfile, async (req, res) => {
  const profile = profileOf(req);
  res.json(await getActivity(profile.id, profile.timeZone));
});

export const leaderboardRouter = Router();

leaderboardRouter.get("/", requireProfile, async (req, res) => {
  const { period } = LeaderboardQuerySchema.parse(req.query);
  res.json(await getLeaderboard(profileOf(req).id, period));
});
