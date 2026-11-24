"use client";

// DESIGN PREVIEW — sample data and a simulated grader, for reviewing the problem page before the
// judge exists. Delete this route once /app/practice/[slug] is wired to the real API.

import type { GradingResult, ProblemView, SubmissionSummary, TestOutcome } from "@codefrnd/shared";
import { useState } from "react";
import { ProblemWorkspace, type GradeFn } from "@/components/practice/problem-workspace";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const diamond = (n: number) => {
  const rows: string[] = [];
  for (let i = 0; i < n; i++) {
    const pad = " ".repeat(n - 1 - i);
    rows.push(i === 0 ? `${pad}*` : `${pad}*${" ".repeat(2 * i - 1)}*`);
  }
  return [...rows, ...rows.slice(0, -1).reverse()].join("\n");
};

const PROBLEM: ProblemView = {
  slug: "hollow-diamond",
  kind: "puzzle",
  title: "Hollow Diamond",
  difficulty: "easy",
  tags: ["Patterns", "Loops"],
  statement: `Print a **hollow diamond** of stars whose top half has \`n\` rows.

The diamond is \`2n - 1\` rows tall. Each row has stars only on its edges and spaces inside. Don't print spaces after the last star on a line.

## Input

A single integer \`n\`.

## Output

The diamond, one row per line.

## Constraints

- \`1 ≤ n ≤ 50\`

> **Tip:** before thinking about the inside, work out how many spaces come before the first star on row \`i\`.`,
  hints: [
    "Row `i` of the top half (counting from 0) starts with `n - 1 - i` spaces.",
    "Every row except the first and last has two stars, `2i - 1` spaces apart.",
  ],
  languages: [
    {
      language: "python",
      entryPath: "main.py",
      starterFiles: [
        { path: "main.py", content: "n = int(input())\n\n# Print the diamond here.\n" },
      ],
    },
    {
      language: "c",
      entryPath: "main.c",
      starterFiles: [
        {
          path: "main.c",
          content:
            '#include <stdio.h>\n\nint main(void) {\n    int n;\n    scanf("%d", &n);\n    // Print the diamond here.\n    return 0;\n}\n',
        },
      ],
    },
    {
      language: "java",
      entryPath: "Main.java",
      starterFiles: [
        {
          path: "Main.java",
          content:
            "import java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        int n = new Scanner(System.in).nextInt();\n        // Print the diamond here.\n    }\n}\n",
        },
      ],
    },
  ],
  samples: [
    {
      input: "3",
      expected: diamond(3),
      explanation: "The top half has 3 rows, so the diamond is 5 rows tall.",
    },
    { input: "1", expected: diamond(1), explanation: "A diamond of one row is a single star." },
    { input: "4", expected: diamond(4) },
  ],
  testCount: 12,
  timeLimitMs: 2000,
  solved: false,
};

const OUTCOMES = {
  accepted: "Accepted",
  wrong_example: "Wrong answer on an example",
  wrong_hidden: "Wrong answer on a hidden test",
  time_limit: "Time limit on a hidden test",
  runtime_error: "Runtime error on a hidden test",
  compile_error: "Compile error",
} as const;
type Scenario = keyof typeof OUTCOMES;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
// The second example's middle row loses its inner spaces, so the diff has something to show.
const WRONG_ACTUAL = diamond(1);

export default function ProblemDesignPage() {
  const [scenario, setScenario] = useState<Scenario>("accepted");
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>(() => [
    {
      id: "s1",
      verdict: "wrong_answer",
      language: "python",
      passed: 4,
      total: 12,
      timeMs: 31,
      createdAt: new Date(Date.now() - 3600_000).toISOString(),
    },
  ]);

  const grade: GradeFn = async ({ mode, language }, onTest) => {
    await wait(700);
    const samples = PROBLEM.samples.length;
    const total = mode === "samples" ? samples : PROBLEM.testCount;
    const base = { total, timeMs: 42, memoryBytes: 9.4 * 1024 * 1024 };

    let result: GradingResult;
    if (scenario === "compile_error") {
      result = {
        ...base,
        verdict: "compile_error",
        passed: 0,
        failed: {
          index: 0,
          sample: true,
          message:
            language === "python"
              ? "  File \"main.py\", line 3\n    for i in range(n)\n                     ^\nSyntaxError: expected ':'"
              : "main.c:6:5: error: expected ';' before 'return'",
        },
      };
    } else {
      const failAt =
        scenario === "accepted"
          ? -1
          : scenario === "wrong_example"
            ? 1
            : mode === "samples"
              ? -1
              : 7;
      const failVerdict =
        scenario === "time_limit"
          ? "time_limit"
          : scenario === "runtime_error"
            ? "runtime_error"
            : "wrong_answer";
      let passed = 0;
      for (let index = 0; index < total; index++) {
        await wait(index < samples ? 380 : 220);
        const sample = index < samples;
        const failed = index === failAt;
        const outcome: TestOutcome = {
          index,
          sample,
          verdict: failed ? failVerdict : "accepted",
          timeMs: failed && failVerdict === "time_limit" ? 2000 : 20 + index * 3,
          actual: sample ? (failed ? WRONG_ACTUAL : PROBLEM.samples[index]?.expected) : undefined,
        };
        onTest(outcome);
        if (failed) break;
        passed++;
      }
      const failedSample = PROBLEM.samples[failAt];
      result =
        failAt < 0 || failAt >= total
          ? { ...base, verdict: "accepted", passed: total }
          : {
              ...base,
              verdict: failVerdict,
              passed,
              failed: {
                index: failAt,
                sample: failAt < samples,
                ...(failedSample && {
                  input: failedSample.input,
                  expected: failedSample.expected,
                  actual: WRONG_ACTUAL,
                }),
                ...(failVerdict === "runtime_error" && {
                  message:
                    'Traceback (most recent call last):\n  File "main.py", line 7\nIndexError: list index out of range',
                }),
              },
            };
    }

    if (mode === "all") {
      setSubmissions((prev) => [
        {
          id: crypto.randomUUID(),
          verdict: result.verdict,
          language,
          passed: result.passed,
          total: result.total,
          timeMs: result.timeMs,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
    return result;
  };

  return (
    <>
      <ProblemWorkspace problem={PROBLEM} submissions={submissions} backHref="/app" grade={grade} />
      <div className="fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-2xl border bg-popover p-2 pl-3 text-xs text-popover-foreground shadow-lg">
        <span className="font-medium text-muted-foreground">Design · grader returns</span>
        <Select
          items={Object.entries(OUTCOMES).map(([value, label]) => ({ value, label }))}
          value={scenario}
          onValueChange={(next) => next && setScenario(next)}
        >
          <SelectTrigger size="sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {Object.entries(OUTCOMES).map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
