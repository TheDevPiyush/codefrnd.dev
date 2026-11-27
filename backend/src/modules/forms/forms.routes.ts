import {
  FORM_HONEYPOT,
  FormCreateSchema,
  FormInputSchema,
  IdSchema,
  MarkSubmissionsSchema,
  SlugSchema,
  SubmissionsQuerySchema,
  SubmitFormSchema,
} from "@codefrnd/shared";
import { Router } from "express";
import { profileOf, requirePermission } from "../../middleware/auth";
import { rateLimit } from "../../middleware/rate-limit";
import {
  createForm,
  deleteForm,
  deleteSubmission,
  exportSubmissionsCsv,
  getForm,
  getPublicForm,
  listForms,
  listSubmissions,
  markSubmissions,
  submitForm,
  updateForm,
} from "./forms.service";

// Public: anyone with the link, signed in or not.
export const formsRouter = Router();

formsRouter.get("/:slug", async (req, res) => {
  res.json(await getPublicForm(SlugSchema.parse(req.params.slug)));
});

formsRouter.post("/:slug/submissions", rateLimit("form-submit", 5, 60), async (req, res) => {
  const slug = SlugSchema.parse(req.params.slug);
  const body = SubmitFormSchema.parse(req.body);
  if (!body[FORM_HONEYPOT]) await submitForm(slug, body.answers, req.auth?.userId);
  res.status(204).end();
});

export const formsAdminRouter = Router();
formsAdminRouter.use(requirePermission("forms:manage"));

formsAdminRouter.get("/", async (_req, res) => {
  res.json(await listForms());
});

formsAdminRouter.post("/", async (req, res) => {
  res.status(201).json(await createForm(profileOf(req), FormCreateSchema.parse(req.body)));
});

formsAdminRouter.get("/:id", async (req, res) => {
  res.json(await getForm(IdSchema.parse(req.params.id)));
});

formsAdminRouter.put("/:id", async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  res.json(await updateForm(profileOf(req), id, FormInputSchema.parse(req.body)));
});

formsAdminRouter.delete("/:id", async (req, res) => {
  await deleteForm(profileOf(req), IdSchema.parse(req.params.id));
  res.status(204).end();
});

formsAdminRouter.get("/:id/submissions", async (req, res) => {
  const id = IdSchema.parse(req.params.id);
  res.json(await listSubmissions(id, SubmissionsQuerySchema.parse(req.query)));
});

formsAdminRouter.get("/:id/submissions.csv", async (req, res) => {
  const { filename, csv } = await exportSubmissionsCsv(IdSchema.parse(req.params.id));
  res.attachment(filename).type("text/csv").send(csv);
});

formsAdminRouter.patch("/:id/submissions", async (req, res) => {
  await markSubmissions(IdSchema.parse(req.params.id), MarkSubmissionsSchema.parse(req.body));
  res.status(204).end();
});

formsAdminRouter.delete("/:id/submissions/:submissionId", async (req, res) => {
  await deleteSubmission(IdSchema.parse(req.params.id), IdSchema.parse(req.params.submissionId));
  res.status(204).end();
});
