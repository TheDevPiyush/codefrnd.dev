import { Router } from "express";
import { profileOf, requireProfile } from "../../middleware/auth";
import { getActivity } from "./activity.service";

export const activityRouter = Router();

activityRouter.get("/", requireProfile, async (req, res) => {
  const profile = profileOf(req);
  res.json(await getActivity(profile.id, profile.timeZone));
});
