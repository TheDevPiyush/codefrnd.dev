import type { LanguageId } from "./languages";
import type { Tier } from "./plans";

/** Puzzles: short logic and pattern problems. Drills: DSA and SQL. Exercises: the end of a lesson. */
export const PROBLEM_KINDS = ["puzzle", "drill", "exercise"] as const;
export type ProblemKind = (typeof PROBLEM_KINDS)[number];
export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
/** How output is compared: line by line, by tokens, or as SQL result rows. */
export const OUTPUT_COMPARES = ["exact", "tokens", "rows_ordered", "rows_unordered"] as const;
export type OutputCompare = (typeof OUTPUT_COMPARES)[number];
/**
 * Rows printed by `sqlite3 -json`: one JSON array per statement that returned rows, one after
 * another. Null when the text isn't that.
 */
export function parseSqlRows(text: string): Record<string, unknown>[] | null {
  const trimmed = text.trim();
  if (!trimmed) return [];
  try {
    const sets: unknown = JSON.parse(`[${trimmed.replace(/\]\s*\[/g, "],[")}]`);
    if (!Array.isArray(sets)) return null;
    const rows: unknown[] = sets.flat();
    return rows.every((row) => typeof row === "object" && row !== null && !Array.isArray(row))
      ? (rows as Record<string, unknown>[])
      : null;
  } catch {
    return null;
  }
}

/** CPU time per test when a problem doesn't set its own. */
export const DEFAULT_TEST_TIME_LIMIT_MS = 2000;

/** How one test, or a whole submission, ended. */
export type Verdict =
  | "accepted"
  | "wrong_answer"
  | "time_limit"
  | "memory_limit"
  | "runtime_error"
  | "compile_error"
  | "output_limit"
  | "error";

export interface SampleTest {
  input: string;
  expected: string;
  explanation?: string;
}

/** A published problem as a learner sees it: no hidden tests, no reference solution. */
export interface ProblemView {
  slug: string;
  kind: ProblemKind;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  /** Markdown, rendered without raw HTML. */
  statement: string;
  hints: string[];
  languages: {
    language: LanguageId;
    entryPath: string;
    starterFiles: { path: string; content: string }[];
  }[];
  samples: SampleTest[];
  compare: OutputCompare;
  /** Samples included. */
  testCount: number;
  timeLimitMs: number;
  solved: boolean;
  /** The learner's saved code, per language they have started. */
  drafts: {
    language: LanguageId;
    workspaceId: string;
    files: { path: string; content: string }[];
  }[];
}

export type ProblemStatus = "solved" | "attempted";

export interface ProblemListItem {
  slug: string;
  kind: ProblemKind;
  title: string;
  difficulty: Difficulty;
  tags: string[];
  status: ProblemStatus | null;
  access: Tier;
  /** Needs a higher tier than the learner's. */
  locked: boolean;
}

/** Solved out of published, per kind and difficulty. */
export type PracticeProgress = Record<
  Exclude<ProblemKind, "exercise">,
  Record<Difficulty, { solved: number; total: number }>
>;

/** Streamed as each test finishes. Only sample tests carry the program's output. */
export interface TestOutcome {
  index: number;
  sample: boolean;
  verdict: Verdict;
  timeMs: number;
  actual?: string;
  /** Samples only: what the program wrote to stderr, such as a traceback. */
  error?: string;
}

export type GradingMode = "samples" | "all";

export interface GradingResult {
  verdict: Verdict;
  passed: number;
  total: number;
  timeMs: number;
  memoryBytes: number;
  /** The first failing test. Hidden tests never reveal their input or output. */
  failed?: {
    index: number;
    sample: boolean;
    input?: string;
    expected?: string;
    actual?: string;
    message?: string;
  };
}

export interface SubmissionSummary {
  id: string;
  verdict: Verdict;
  language: LanguageId;
  passed: number;
  total: number;
  timeMs: number;
  createdAt: string;
}
