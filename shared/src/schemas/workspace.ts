import { z } from "zod";
import { LAB_LIMITS } from "../lab";
import { LANGUAGE_IDS } from "../languages";
import { FilePathSchema } from "./common";

export const PROJECT_LIMITS = {
  maxProjects: 50,
  maxFiles: LAB_LIMITS.maxFiles,
  maxFileBytes: LAB_LIMITS.maxFileBytes,
} as const;

const ProjectNameSchema = z.string().trim().min(1, "Give your project a name").max(60);

export const CreateProjectSchema = z.object({
  name: ProjectNameSchema,
  language: z.enum(LANGUAGE_IDS),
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
