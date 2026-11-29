"use client";

import type {
  GradingMode,
  GradingResult,
  OutputCompare,
  SampleTest,
  TestOutcome,
  Verdict,
} from "@codefrnd/shared";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  FireIcon,
  WarningCircleIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useState, type ReactNode } from "react";
import { OutputBlock } from "@/components/practice/output-block";
import { TONE_FILL, TONE_SOFT, TONE_TEXT, VERDICTS } from "@/components/practice/verdict";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export type GradingState =
  | { phase: "idle" }
  | { phase: "grading"; mode: GradingMode; total: number; outcomes: TestOutcome[] }
  | {
      phase: "done";
      mode: GradingMode;
      total: number;
      outcomes: TestOutcome[];
      result: GradingResult;
    };

/**
 * The bottom panel's Tests tab. Before a submission it shows the examples (and how the user's
 * code did on them); during and after a submission it shows the verdict, test by test.
 */
export function TestPanel({
  samples,
  compare,
  grading,
  timeLimitMs,
  solvedLabel,
  solvedAction,
}: {
  samples: SampleTest[];
  compare: OutputCompare;
  grading: GradingState;
  timeLimitMs: number;
  /** e.g. "Puzzle solved", shown when a submission is accepted. */
  solvedLabel: string;
  /** e.g. a link to the next lesson, shown beside it. */
  solvedAction?: ReactNode;
}) {
  const [showCases, setShowCases] = useState(false);
  const submission = grading.phase !== "idle" && grading.mode === "all";

  if (submission && !showCases) {
    return (
      <SubmissionResult
        grading={grading}
        compare={compare}
        timeLimitMs={timeLimitMs}
        solvedLabel={solvedLabel}
        solvedAction={solvedAction}
        onShowCases={() => setShowCases(true)}
      />
    );
  }
  return (
    <ExampleCases
      samples={samples}
      compare={compare}
      grading={grading}
      onBack={submission ? () => setShowCases(false) : undefined}
    />
  );
}

function ExampleCases({
  samples,
  compare,
  grading,
  onBack,
}: {
  samples: SampleTest[];
  compare: OutputCompare;
  grading: GradingState;
  onBack?: () => void;
}) {
  const outcomes = grading.phase === "idle" ? [] : grading.outcomes;
  const outcomeOf = (i: number) => outcomes.find((o) => o.sample && o.index === i);
  const firstFailed = samples.findIndex((_, i) => {
    const verdict = outcomeOf(i)?.verdict;
    return verdict !== undefined && verdict !== "accepted";
  });
  const [picked, setPicked] = useState<number | null>(null);
  const active = picked ?? (firstFailed >= 0 ? firstFailed : 0);
  const sample = samples[active];
  const outcome = outcomeOf(active);
  const compileError =
    grading.phase === "done" && grading.result.verdict === "compile_error"
      ? grading.result.failed?.message
      : undefined;

  const passed = outcomes.filter((o) => o.sample && o.verdict === "accepted").length;
  const summary =
    grading.phase === "grading"
      ? { text: "Running the examples…", className: "text-muted-foreground" }
      : grading.phase === "done" && grading.mode === "samples" && !compileError
        ? {
            text: `${passed} of ${samples.length} examples passed`,
            className: passed === samples.length ? "text-success" : "text-destructive",
          }
        : null;

  return (
    <div className="space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {onBack && (
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeftIcon />
            Result
          </Button>
        )}
        {samples.map((_, i) => {
          const verdict = outcomeOf(i)?.verdict;
          const pending = grading.phase === "grading" && verdict === undefined;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setPicked(i)}
              className={cn(
                "flex h-8 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors",
                active === i ? "border-foreground/20 bg-muted" : "hover:bg-muted/60",
              )}
            >
              {pending && <Spinner className="size-3.5" />}
              {verdict === "accepted" && (
                <CheckCircleIcon
                  weight="fill"
                  className="size-4 text-success motion-safe:animate-in motion-safe:zoom-in-50"
                />
              )}
              {verdict && verdict !== "accepted" && (
                <XCircleIcon
                  weight="fill"
                  className="size-4 text-destructive motion-safe:animate-in motion-safe:zoom-in-50"
                />
              )}
              Case {i + 1}
            </button>
          );
        })}
        {summary && (
          <span className={cn("ml-auto text-sm font-medium", summary.className)}>
            {summary.text}
          </span>
        )}
      </div>

      {compileError && <ErrorBlock title="Your code didn't compile." message={compileError} />}

      {sample && (
        <div className="space-y-3">
          <OutputBlock label="Input" text={sample.input} />
          <div className="grid gap-3 lg:grid-cols-2">
            <OutputBlock
              label="Expected"
              text={sample.expected}
              compareTo={outcome?.actual}
              compare={compare}
              tone="expected"
            />
            {outcome?.actual !== undefined && (
              <OutputBlock
                label="Your output"
                text={outcome.actual}
                compareTo={sample.expected}
                compare={compare}
                tone="actual"
              />
            )}
          </div>
          {outcome?.error && outcome.verdict !== "accepted" && (
            <ErrorBlock title="Your program stopped with an error." message={outcome.error} />
          )}
        </div>
      )}
    </div>
  );
}

function SubmissionResult({
  grading,
  compare,
  timeLimitMs,
  solvedLabel,
  solvedAction,
  onShowCases,
}: {
  grading: Exclude<GradingState, { phase: "idle" }>;
  compare: OutputCompare;
  timeLimitMs: number;
  solvedLabel: string;
  solvedAction?: ReactNode;
  onShowCases: () => void;
}) {
  const result = grading.phase === "done" ? grading.result : null;
  const verdict = result ? VERDICTS[result.verdict] : null;

  return (
    <div className="space-y-5 p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          {verdict && result ? (
            <p
              className={cn(
                "flex items-center gap-2 font-heading text-2xl font-bold motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-1",
                TONE_TEXT[verdict.tone],
              )}
            >
              {result.verdict === "accepted" ? (
                <CheckCircleIcon weight="fill" className="size-7" />
              ) : (
                <WarningCircleIcon weight="fill" className="size-7" />
              )}
              {verdict.label}
            </p>
          ) : (
            <p className="flex items-center gap-2 font-heading text-2xl font-bold text-muted-foreground">
              <Spinner className="size-6" />
              Judging…
            </p>
          )}
          <p className="text-sm text-muted-foreground tabular-nums">
            {result
              ? `${result.passed} / ${result.total} tests passed · ${result.timeMs} ms · ${(result.memoryBytes / 1024 / 1024).toFixed(1)} MB`
              : `${grading.outcomes.length} / ${grading.total} tests`}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onShowCases}>
          View examples
        </Button>
      </div>

      <TestStrip total={grading.total} outcomes={grading.outcomes} />

      {result?.verdict === "accepted" && (
        <SolvedCallout label={solvedLabel} action={solvedAction} />
      )}
      {result?.failed && (
        <FailureDetail
          verdict={result.verdict}
          failed={result.failed}
          compare={compare}
          timeLimitMs={timeLimitMs}
        />
      )}
    </div>
  );
}

/** One segment per test, filling in as the grader reports each one. */
function TestStrip({ total, outcomes }: { total: number; outcomes: TestOutcome[] }) {
  return (
    <div className="flex gap-1" aria-hidden>
      {Array.from({ length: total }, (_, i) => {
        const verdict = outcomes.find((o) => o.index === i)?.verdict;
        return (
          <span
            key={i}
            className={cn(
              "h-2 flex-1 rounded-full transition-colors duration-300",
              verdict ? TONE_FILL[VERDICTS[verdict].tone] : "bg-muted",
            )}
          />
        );
      })}
    </div>
  );
}

function SolvedCallout({ label, action }: { label: string; action?: ReactNode }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl bg-success/10 p-4 motion-safe:animate-in motion-safe:duration-500 motion-safe:zoom-in-95 motion-safe:fade-in">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-success text-success-foreground motion-safe:animate-in motion-safe:duration-700 motion-safe:zoom-in-50 motion-safe:spin-in-12">
        <CheckCircleIcon weight="bold" className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-heading font-semibold">{label}</p>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <FireIcon weight="fill" className="size-4 text-highlight" />
          Counts toward today&apos;s streak
        </p>
      </div>
      {action}
    </div>
  );
}

const HIDDEN_HELP: Partial<Record<Verdict, string>> = {
  wrong_answer:
    "Your program printed something different. Hidden tests check edge cases: try the smallest and largest inputs.",
  runtime_error: "Your program crashed on this input.",
  memory_limit: "Your program used more memory than allowed.",
  output_limit: "Your program printed far more than expected. Check for a loop that never ends.",
};

function FailureDetail({
  verdict,
  failed,
  compare,
  timeLimitMs,
}: {
  verdict: Verdict;
  failed: NonNullable<GradingResult["failed"]>;
  compare: OutputCompare;
  timeLimitMs: number;
}) {
  if (verdict === "compile_error") {
    return <ErrorBlock title="Your code didn't compile." message={failed.message ?? ""} />;
  }

  const where = failed.sample ? `example ${failed.index + 1}` : `hidden test ${failed.index + 1}`;
  const help =
    verdict === "time_limit"
      ? `It ran longer than ${timeLimitMs / 1000}s. Look for a faster approach.`
      : failed.sample
        ? undefined
        : HIDDEN_HELP[verdict];

  return (
    <div className="space-y-3 rounded-2xl border p-4">
      <p className="text-sm">
        <span className="font-medium">Failed on {where}.</span>{" "}
        {help && <span className="text-muted-foreground">{help}</span>}
      </p>
      {failed.message && (
        <pre className="overflow-x-auto rounded-xl bg-destructive/5 p-3 font-mono text-sm text-destructive">
          {failed.message}
        </pre>
      )}
      {failed.sample && failed.input !== undefined && failed.expected !== undefined && (
        <div className="space-y-3">
          <OutputBlock label="Input" text={failed.input} />
          <div className="grid gap-3 lg:grid-cols-2">
            <OutputBlock
              label="Expected"
              text={failed.expected}
              compareTo={failed.actual}
              compare={compare}
              tone="expected"
            />
            <OutputBlock
              label="Your output"
              text={failed.actual ?? ""}
              compareTo={failed.expected}
              compare={compare}
              tone="actual"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function ErrorBlock({ title, message }: { title: string; message: string }) {
  return (
    <div className={cn("space-y-2 rounded-2xl p-4", TONE_SOFT.destructive)}>
      <p className="text-sm font-medium">{title}</p>
      <pre className="overflow-x-auto font-mono text-sm whitespace-pre-wrap">{message}</pre>
    </div>
  );
}
