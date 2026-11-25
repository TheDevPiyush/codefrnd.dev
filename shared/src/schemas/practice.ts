import { z } from "zod";
import { LAB_LIMITS } from "../lab";
import { LANGUAGE_IDS } from "../languages";
import { LEADERBOARD_PERIODS } from "../leaderboard";
import { DIFFICULTIES } from "../practice";
import { FilePathSchema } from "./common";

export const PracticeProblemsQuerySchema = z.object({
  kind: z.enum(["puzzle", "drill"]),
  difficulty: z.enum(DIFFICULTIES).optional(),
  status: z.enum(["solved", "unsolved"]).optional(),
  q: z.string().trim().max(100).optional(),
  cursor: z.string().max(64).optional(),
});

export const SubmitCodeSchema = z.object({
  language: z.enum(LANGUAGE_IDS),
  files: z
    .array(z.object({ path: FilePathSchema, content: z.string().max(LAB_LIMITS.maxFileBytes) }))
    .min(1)
    .max(10),
  /** "samples" runs the examples and isn't saved; "all" is a submission. */
  mode: z.enum(["samples", "all"]),
});

export const StartDraftSchema = z.object({ language: z.enum(LANGUAGE_IDS) });

export const LeaderboardQuerySchema = z.object({
  period: z.enum(LEADERBOARD_PERIODS).default("week"),
});
