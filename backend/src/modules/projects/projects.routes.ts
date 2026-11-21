import {
  CreateNodeSchema,
  CreateProjectSchema,
  FilePathSchema,
  MoveNodeSchema,
  SaveFileSchema,
  UpdateProjectSchema,
} from "@codefrnd/shared";
import { Router } from "express";
import { z } from "zod";
import { profileOf, requireProfile } from "../../middleware/auth";
import {
  createNode,
  createProject,
  deleteNode,
  deleteProject,
  getProject,
  listProjects,
  moveNode,
  saveFile,
  updateProject,
} from "./projects.service";

export const projectsRouter = Router();
projectsRouter.use(requireProfile);

const projectId = (id: unknown) => z.string().min(1).max(64).parse(id);

projectsRouter.get("/", async (req, res) => {
  res.json(await listProjects(profileOf(req).id));
});

projectsRouter.post("/", async (req, res) => {
  const input = CreateProjectSchema.parse(req.body);
  res.status(201).json(await createProject(profileOf(req).id, input));
});

projectsRouter.get("/:id", async (req, res) => {
  res.json(await getProject(profileOf(req).id, projectId(req.params.id)));
});

projectsRouter.patch("/:id", async (req, res) => {
  const input = UpdateProjectSchema.parse(req.body);
  res.json(await updateProject(profileOf(req).id, projectId(req.params.id), input));
});

projectsRouter.delete("/:id", async (req, res) => {
  await deleteProject(profileOf(req).id, projectId(req.params.id));
  res.status(204).end();
});

projectsRouter.put("/:id/files", async (req, res) => {
  await saveFile(profileOf(req).id, projectId(req.params.id), SaveFileSchema.parse(req.body));
  res.status(204).end();
});

projectsRouter.post("/:id/files", async (req, res) => {
  await createNode(profileOf(req).id, projectId(req.params.id), CreateNodeSchema.parse(req.body));
  res.status(201).end();
});

projectsRouter.patch("/:id/files", async (req, res) => {
  await moveNode(profileOf(req).id, projectId(req.params.id), MoveNodeSchema.parse(req.body));
  res.status(204).end();
});

projectsRouter.delete("/:id/files", async (req, res) => {
  const path = FilePathSchema.parse(req.query.path);
  await deleteNode(profileOf(req).id, projectId(req.params.id), path);
  res.status(204).end();
});
