import type { Difficulty, ProblemKind, Verdict } from "@codefrnd/shared";

export type Tone = "success" | "warning" | "destructive" | "muted";

export const TONE_TEXT: Record<Tone, string> = {
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  muted: "text-muted-foreground",
};
export const TONE_SOFT: Record<Tone, string> = {
  success: "bg-success/10 text-success",
  warning: "bg-warning/10 text-warning",
  destructive: "bg-destructive/10 text-destructive",
  muted: "bg-muted text-muted-foreground",
};
export const TONE_FILL: Record<Tone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  muted: "bg-muted-foreground/40",
};

export const VERDICTS: Record<Verdict, { label: string; tone: Tone }> = {
  accepted: { label: "Accepted", tone: "success" },
  wrong_answer: { label: "Wrong answer", tone: "destructive" },
  time_limit: { label: "Time limit exceeded", tone: "warning" },
  memory_limit: { label: "Memory limit exceeded", tone: "warning" },
  runtime_error: { label: "Runtime error", tone: "destructive" },
  compile_error: { label: "Compile error", tone: "destructive" },
  output_limit: { label: "Too much output", tone: "warning" },
  error: { label: "Couldn't grade", tone: "muted" },
};

export const DIFFICULTIES: Record<Difficulty, { label: string; tone: Tone }> = {
  easy: { label: "Easy", tone: "success" },
  medium: { label: "Medium", tone: "warning" },
  hard: { label: "Hard", tone: "destructive" },
};

export const KIND_LABELS: Record<ProblemKind, string> = {
  puzzle: "Puzzle",
  drill: "Drill",
  exercise: "Exercise",
};
