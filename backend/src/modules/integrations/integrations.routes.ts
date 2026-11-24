import { CreateIntegrationSchema, IdSchema, UpdateIntegrationSchema } from "@codefrnd/shared";
import { Router } from "express";
import { profileOf, requirePermission } from "../../middleware/auth";
import { createIntegration, listIntegrations, updateIntegration } from "./integrations.service";

export const integrationsRouter = Router();
integrationsRouter.use(requirePermission("integrations:manage"));

integrationsRouter.get("/", async (_req, res) => {
  res.json(await listIntegrations());
});

integrationsRouter.post("/", async (req, res) => {
  const input = CreateIntegrationSchema.parse(req.body);
  res.status(201).json(await createIntegration(profileOf(req), input));
});

integrationsRouter.patch("/:id", async (req, res) => {
  const input = UpdateIntegrationSchema.parse(req.body);
  res.json(await updateIntegration(profileOf(req), IdSchema.parse(req.params.id), input));
});
