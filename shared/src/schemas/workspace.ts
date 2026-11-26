import { z } from "zod";
import { LAB_LIMITS } from "../lab";
import { PROJECT_LANGUAGE_IDS } from "../languages";
import { WEB_TEMPLATE_IDS } from "../web";
import { FilePathSchema } from "./common";

export const PROJECT_LIMITS = {
  maxProjects: 50,
  maxFiles: LAB_LIMITS.maxFiles,
  maxFileBytes: LAB_LIMITS.maxFileBytes,
} as const;

const ProjectNameSchema = z.string().trim().min(1, "Give your project a name").max(60);

export const CreateProjectSchema = z.object({
  name: ProjectNameSchema,
  language: z.enum(PROJECT_LANGUAGE_IDS),
  /** Web projects only; defaults to plain HTML, CSS and JS. */
  template: z.enum(WEB_TEMPLATE_IDS).optional(),
});

export const UpdateProjectSchema = z.object({
  name: ProjectNameSchema.optional(),
  entryPath: FilePathSchema.optional(),
});

export const SaveFileSchema = z.object({
  path: FilePathSchema,
  content: z.string().max(PROJECT_LIMITS.maxFileBytes, "File is too large (max 256 KB)"),
});

export const CreateNodeSchema = z.object({
  path: FilePathSchema,
  type: z.enum(["FILE", "FOLDER"]),
});

export const MoveNodeSchema = z.object({
  path: FilePathSchema,
  newPath: FilePathSchema,
});
