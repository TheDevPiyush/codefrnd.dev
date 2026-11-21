import { Router } from "express";
import { CreateProfileSchema, UpdateProfileSchema } from "@codefrnd/shared";
import { authOf, profileOf, requireAuth, requireProfile } from "../../middleware/auth";
import { createProfile, getMe, updateProfile } from "./me.service";

export const meRouter = Router();

meRouter.get("/", requireAuth, async (req, res) => {
  res.json(await getMe(authOf(req)));
});

meRouter.post("/profile", requireAuth, async (req, res) => {
  const input = CreateProfileSchema.parse(req.body);
  res.status(201).json(await createProfile(authOf(req), input));
});

meRouter.patch("/profile", requireProfile, async (req, res) => {
  const input = UpdateProfileSchema.parse(req.body);
  res.json(await updateProfile(profileOf(req).id, input));
});
