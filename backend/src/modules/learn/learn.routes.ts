import { SlugSchema } from "@codefrnd/shared";
import { Router } from "express";
import { profileOf, requireProfile } from "../../middleware/auth";
import { completeLesson, getCourse, getLesson, listCourses } from "./learn.service";

export const learnRouter = Router();
learnRouter.use(requireProfile);

learnRouter.get("/", async (req, res) => {
  res.json(await listCourses(profileOf(req).id));
});

learnRouter.get("/:slug", async (req, res) => {
  res.json(await getCourse(profileOf(req).id, SlugSchema.parse(req.params.slug)));
});

learnRouter.get("/:slug/lessons/:lesson", async (req, res) => {
  const course = SlugSchema.parse(req.params.slug);
  const lesson = SlugSchema.parse(req.params.lesson);
  res.json(await getLesson(profileOf(req).id, course, lesson));
});

// Lessons with an exercise are completed by solving it, through /api/problems/:slug/submissions.
learnRouter.post("/:slug/lessons/:lesson/complete", async (req, res) => {
  const { id, timeZone } = profileOf(req);
  const course = SlugSchema.parse(req.params.slug);
  await completeLesson(id, timeZone, course, SlugSchema.parse(req.params.lesson));
  res.status(204).end();
});
