import {
  ContentProblemsQuerySchema,
  ContentStatusChangeSchema,
  IdSchema,
  ProblemInputSchema,
  ProblemPatchSchema,
  SlugSchema,
} from "@codefrnd/shared";
import { Router } from "express";
import { z } from "zod";
import { actorOf, authenticateActor, requireScope } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import {
  getProblem,
  listProblemRevisions,
  listProblems,
  patchProblem,
  restoreProblemRevision,
  setProblemDeleted,
  setProblemStatus,
  upsertProblem,
  validateProblem,
} from "./content.service";

/**
 * Authoring for staff (the admin UI) and integrations (n8n, Claude, scripts with an API key).
 * Both go through the same rules; only their permissions differ.
 */
export const contentRouter = Router();
contentRouter.use(authenticateActor, rateLimit("content", 120, 60));

// What a client (or an LLM writing content) needs to produce valid input.
const INPUT_SCHEMAS = {
  problem: z.toJSONSchema(ProblemInputSchema, { io: "input" }),
  problemPatch: z.toJSONSchema(ProblemPatchSchema, { io: "input" }),
  status: z.toJSONSchema(ContentStatusChangeSchema, { io: "input" }),
};

contentRouter.get("/schema", requireScope("content:read"), (_req, res) => {
  res.json(INPUT_SCHEMAS);
});

contentRouter.get("/problems", requireScope("content:read"), async (req, res) => {
  res.json(await listProblems(ContentProblemsQuerySchema.parse(req.query)));
});

contentRouter.get("/problems/by-slug/:slug", requireScope("content:read"), async (req, res) => {
  res.json(await getProblem({ slug: SlugSchema.parse(req.params.slug) }));
});

contentRouter.put("/problems/by-slug/:slug", requireScope("content:draft"), async (req, res) => {
  const slug = SlugSchema.parse(req.params.slug);
  const { problem, created } = await upsertProblem(
    actorOf(req),
    slug,
    ProblemInputSchema.parse(req.body),
  );
  res.status(created ? 201 : 200).json(problem);
});

contentRouter.get("/problems/:id", requireScope("content:read"), async (req, res) => {
  res.json(await getProblem({ id: IdSchema.parse(req.params.id) }));
});

contentRouter.patch("/problems/:id", requireScope("content:draft"), async (req, res) => {
  const patch = ProblemPatchSchema.parse(req.body);
  res.json(await patchProblem(actorOf(req), IdSchema.parse(req.params.id), patch));
});

contentRouter.post("/problems/:id/status", requireScope("content:publish"), async (req, res) => {
  const { status } = ContentStatusChangeSchema.parse(req.body);
  res.json(await setProblemStatus(actorOf(req), IdSchema.parse(req.params.id), status));
});

contentRouter.post("/problems/:id/validate", requireScope("content:draft"), async (req, res) => {
  res.json(await validateProblem(actorOf(req), IdSchema.parse(req.params.id)));
});

contentRouter.delete("/problems/:id", requireScope("content:delete"), async (req, res) => {
  res.json(await setProblemDeleted(actorOf(req), IdSchema.parse(req.params.id), true));
});

contentRouter.post("/problems/:id/restore", requireScope("content:delete"), async (req, res) => {
  res.json(await setProblemDeleted(actorOf(req), IdSchema.parse(req.params.id), false));
});

contentRouter.get("/problems/:id/revisions", requireScope("content:read"), async (req, res) => {
  res.json(await listProblemRevisions(IdSchema.parse(req.params.id)));
});

contentRouter.post(
  "/problems/:id/revisions/:revisionId/restore",
  requireScope("content:draft"),
  async (req, res) => {
    const id = IdSchema.parse(req.params.id);
    const revisionId = IdSchema.parse(req.params.revisionId);
    res.json(await restoreProblemRevision(actorOf(req), id, revisionId));
  },
);
