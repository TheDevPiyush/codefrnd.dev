import {
  PracticeProblemsQuerySchema,
  SlugSchema,
  StartDraftSchema,
  SubmitCodeSchema,
} from "@codefrnd/shared";
import { Router } from "express";
import { profileOf, requireProfile } from "../../middleware/auth";
import {
  getProblem,
  getProgress,
  listProblems,
  listSubmissions,
  startDraft,
  submit,
} from "./practice.service";

export const practiceRouter = Router();
practiceRouter.use(requireProfile);

practiceRouter.get("/", async (req, res) => {
  res.json(await listProblems(profileOf(req).id, PracticeProblemsQuerySchema.parse(req.query)));
});

practiceRouter.get("/progress", async (req, res) => {
  res.json(await getProgress(profileOf(req).id));
});

practiceRouter.get("/:slug", async (req, res) => {
  res.json(await getProblem(profileOf(req).id, SlugSchema.parse(req.params.slug)));
});

// Then follow the run's events at /api/lab/runs/:id/events, like any run.
practiceRouter.post("/:slug/submissions", async (req, res) => {
  const input = SubmitCodeSchema.parse(req.body);
  const { runId } = await submit(profileOf(req).id, SlugSchema.parse(req.params.slug), input);
  res.status(202).json({ runId });
});

practiceRouter.get("/:slug/submissions", async (req, res) => {
  res.json(await listSubmissions(profileOf(req).id, SlugSchema.parse(req.params.slug)));
});

practiceRouter.post("/:slug/drafts", async (req, res) => {
  const { language } = StartDraftSchema.parse(req.body);
  res.json(await startDraft(profileOf(req).id, SlugSchema.parse(req.params.slug), language));
});
