import {
  ApplicationsQuerySchema,
  ApplySchema,
  CohortInputSchema,
  ReviewSchema,
} from "@codefrnd/shared";
import { Router } from "express";
import { z } from "zod";
import { profileOf, requirePermission, requireProfile } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import {
  apply,
  createCohort,
  exportApplicationsCsv,
  getCohort,
  getCohortsOverview,
  listApplications,
  listCohorts,
  reviewApplication,
  startPayment,
  updateCohort,
} from "./cohorts.service";

const IdSchema = z.string().min(1).max(64);

export const cohortsRouter = Router();

// Public: signed out it's the tracks and their next batch; signed in it adds the learner's own.
cohortsRouter.get("/", async (req, res) => {
  res.json(await getCohortsOverview(req.auth?.userId ?? null));
});

cohortsRouter.post(
  "/:id/applications",
  requireProfile,
  rateLimit("cohort-apply", 5, 60),
  async (req, res) => {
    await apply(profileOf(req), IdSchema.parse(req.params.id), ApplySchema.parse(req.body));
    res.status(201).end();
  },
);

cohortsRouter.post(
  "/applications/:id/checkout",
  requireProfile,
  rateLimit("cohort-pay", 10, 60),
  async (req, res) => {
    const id = IdSchema.parse(req.params.id);
    res.json(await startPayment(profileOf(req), req.auth?.email ?? null, id));
  },
);

export const cohortsAdminRouter = Router();
cohortsAdminRouter.use(requirePermission("cohorts:manage"));

cohortsAdminRouter.get("/", async (_req, res) => {
  res.json(await listCohorts());
});

cohortsAdminRouter.post("/", async (req, res) => {
  res.status(201).json(await createCohort(profileOf(req), CohortInputSchema.parse(req.body)));
});

cohortsAdminRouter.get("/:id", async (req, res) => {
  res.json(await getCohort(IdSchema.parse(req.params.id)));
});

cohortsAdminRouter.put("/:id", async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  res.json(await updateCohort(profileOf(req), id, CohortInputSchema.parse(req.body)));
});

cohortsAdminRouter.get("/:id/applications", async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  res.json(await listApplications(id, ApplicationsQuerySchema.parse(req.query)));
});

cohortsAdminRouter.get("/:id/applications.csv", async (req, res) => {
  const { filename, csv } = await exportApplicationsCsv(IdSchema.parse(req.params.id));
  res.attachment(filename).type("text/csv").send(csv);
});

cohortsAdminRouter.patch("/applications/:id", async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  res.json(await reviewApplication(profileOf(req), id, ReviewSchema.parse(req.body)));
});
