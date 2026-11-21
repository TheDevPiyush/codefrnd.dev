import { z } from "zod";
import { isValidPath, normalizePath } from "../paths";

export const IdSchema = z.string().min(1).max(64);

/** A workspace-relative file path. Normalized to POSIX form without a leading slash. */
export const FilePathSchema = z
  .string()
  .trim()
  .min(1)
  .max(512)
  .transform(normalizePath)
  .refine(isValidPath, { message: "Invalid file path" });
