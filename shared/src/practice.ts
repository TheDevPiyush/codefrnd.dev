import type { LanguageId } from "./languages";

/** Puzzles: short logic and pattern problems. Drills: DSA and SQL. Exercises: the end of a lesson. */
export type ProblemKind = "puzzle" | "drill" | "exercise";
export type Difficulty = "easy" | "medium" | "hard";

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
  /** Samples included. */
  testCount: number;
  timeLimitMs: number;
  solved: boolean;
}

/** Streamed as each test finishes. Only sample tests carry the program's output. */
export interface TestOutcome {
  index: number;
  sample: boolean;
  verdict: Verdict;
  timeMs: number;
  actual?: string;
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
