"use client";

import { can, LANGUAGES, type ContentProblem } from "@codefrnd/shared";
import { ArrowsClockwiseIcon, CheckCircleIcon, XCircleIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { LanguageIcon } from "@/components/language-icon";
import { OutputBlock } from "@/components/practice/output-block";
import { TONE_TEXT, VERDICTS } from "@/components/practice/verdict";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch } from "@/lib/api";
import { contentErrorMessage, contentProblemQuery } from "@/lib/content";

/** The last validation: each reference solution against every test, and where one went wrong. */
export function ValidationPanel({ problem }: { problem: ContentProblem }) {
  const queryClient = useQueryClient();
  const { role } = useAuth();
  const report = problem.validationReport;
  const compare = problem.input.compare ?? "exact";

  const rerun = useMutation({
    mutationFn: () =>
      apiFetch<ContentProblem>(`/content/problems/${problem.id}/validate`, { method: "POST" }),
    onSuccess: (updated) => {
      queryClient.setQueryData(contentProblemQuery(problem.id).queryKey, updated);
      void queryClient.invalidateQueries({ queryKey: ["content", "problems"] });
    },
    onError: (err) => toast.error(contentErrorMessage(err, "Couldn't start validation")),
  });

  const summary =
    problem.validation === "pending"
      ? "Running every reference solution on every test…"
      : problem.validation === "passed"
        ? "Every reference solution passes every test. It can be published."
        : "A reference solution fails, or validation couldn't run. It can't be published until this passes.";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-4">
        {problem.validation === "pending" ? (
          <Spinner className="size-6 text-muted-foreground" />
        ) : problem.validation === "passed" ? (
          <CheckCircleIcon weight="fill" className="size-7 text-success" />
        ) : (
          <XCircleIcon weight="fill" className="size-7 text-destructive" />
        )}
        <p className="min-w-0 flex-1 text-sm">{summary}</p>
        {can(role, "content:draft") && problem.deletedAt === null && (
          <Button
            variant="outline"
            disabled={rerun.isPending || problem.validation === "pending"}
            onClick={() => rerun.mutate()}
          >
            <ArrowsClockwiseIcon />
            Run again
          </Button>
        )}
      </div>

      {report?.error && (
        <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">{report.error}</p>
      )}

      {report?.languages.map((result) => {
        const verdict = VERDICTS[result.verdict];
        return (
          <section key={result.language} className="space-y-4 rounded-2xl border p-4">
            <div className="flex flex-wrap items-center gap-3">
              <LanguageIcon language={result.language} className="size-5" />
              <p className="font-medium">{LANGUAGES[result.language].label}</p>
              <p className={TONE_TEXT[verdict.tone]}>{verdict.label}</p>
              <p className="ml-auto text-sm text-muted-foreground tabular-nums">
                {result.passed} / {result.total} tests
              </p>
            </div>
            {result.failed && (
              <div className="space-y-3">
                <p className="text-sm">
                  <span className="font-medium">Failed on test {result.failed.index + 1}.</span>
                </p>
                {result.failed.message && (
                  <pre className="overflow-x-auto rounded-xl bg-destructive/5 p-3 font-mono text-sm whitespace-pre-wrap text-destructive">
                    {result.failed.message}
                  </pre>
                )}
                <OutputBlock label="Input" text={result.failed.input} />
                <div className="grid gap-3 lg:grid-cols-2">
                  {result.failed.expected !== null && (
                    <OutputBlock
                      label="Expected"
                      text={result.failed.expected}
                      compareTo={result.failed.actual ?? undefined}
                      compare={compare}
                      tone="expected"
                    />
                  )}
                  <OutputBlock
                    label="Solution's output"
                    text={result.failed.actual ?? ""}
                    compareTo={result.failed.expected ?? undefined}
                    compare={compare}
                    tone="actual"
                  />
                </div>
              </div>
            )}
          </section>
        );
      })}

      {report && report.version !== problem.version && problem.validation !== "pending" && (
        <p className="text-sm text-muted-foreground">
          This report is for version {report.version}; the problem is now at version{" "}
          {problem.version}.
        </p>
      )}
      {!report && problem.validation !== "pending" && (
        <p className="text-sm text-muted-foreground">No validation report yet.</p>
      )}
    </div>
  );
}
