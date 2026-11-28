"use client";

import { CheckCircleIcon, PlayIcon } from "@phosphor-icons/react";
import { Fragment, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

const EXERCISES = [
  {
    language: "Python",
    course: "Python for Beginners",
    title: "Even or odd",
    task: "Read a number. Print Even or Odd.",
    code: 'n = int(input())\n\nif n % 2 == 0:\n    print("Even")\nelse:\n    print("Odd")\n',
    tests: [
      ["4", "Even"],
      ["7", "Odd"],
      ["0", "Even"],
    ],
  },
  {
    language: "JavaScript",
    course: "JavaScript for Beginners",
    title: "The bigger number",
    task: "Read two numbers. Print the bigger one.",
    code: 'const input = require("fs").readFileSync(0, "utf8");\nconst [a, b] = input.trim().split(" ").map(Number);\n\nconsole.log(a > b ? a : b);\n',
    tests: [
      ["3 9", "9"],
      ["12 5", "12"],
      ["-1 -4", "-1"],
    ],
  },
  {
    language: "C",
    course: "C for Beginners",
    title: "Add up to n",
    task: "Read n. Print 1 + 2 + … + n.",
    code: '#include <stdio.h>\n\nint main(void) {\n    int n, sum = 0;\n    scanf("%d", &n);\n    for (int i = 1; i <= n; i++) sum += i;\n    printf("%d\\n", sum);\n    return 0;\n}\n',
    tests: [
      ["5", "15"],
      ["10", "55"],
      ["1", "1"],
    ],
  },
  {
    language: "SQL",
    course: "SQL for Beginners",
    title: "Who passed?",
    task: "List the students with 40 marks or more.",
    code: "SELECT name, marks\nFROM students\nWHERE marks >= 40\nORDER BY marks DESC;\n",
    tests: [
      ["5 students", "3 rows"],
      ["nobody passed", "0 rows"],
      ["everyone passed", "4 rows"],
    ],
  },
];

const CYCLE_MS = 6500;
const RUN_DELAY_MS = 1400;
const TEST_STEP_MS = 350;

/** Highlights string literals only: enough to read as code without a heavy highlighter. */
function highlight(code: string) {
  return code.split(/("(?:[^"\\]|\\.)*")/g).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className="text-success">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  );
}

/**
 * Hero visual: a lesson's exercise being solved. Walks through one per course language, "runs"
 * it and ticks its tests off one by one. Stops auto-advancing once the visitor picks one.
 */
export function ExercisePreview() {
  const [index, setIndex] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  // How many tests have passed so far; -1 before the run starts.
  const [passed, setPassed] = useState(-1);
  const [runs, setRuns] = useState(0);
  const exercise = EXERCISES[index];

  useEffect(() => {
    const delay = runs === 0 ? RUN_DELAY_MS : TEST_STEP_MS;
    const timers = [0, 1, 2, 3].map((step) =>
      setTimeout(() => setPassed(step), delay + step * TEST_STEP_MS),
    );
    return () => timers.forEach(clearTimeout);
  }, [index, runs]);

  useEffect(() => {
    if (!autoplay) return;
    const timer = setTimeout(() => {
      setPassed(-1);
      setIndex((i) => (i + 1) % EXERCISES.length);
    }, CYCLE_MS);
    return () => clearTimeout(timer);
  }, [autoplay, index]);

  if (!exercise) return null;
  const running = passed >= 0 && passed < exercise.tests.length;
  const solved = passed >= exercise.tests.length;

  return (
    <div className="overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-sm">
      <div
        role="tablist"
        aria-label="Courses"
        className="flex [scrollbar-width:none] gap-1 overflow-x-auto border-b px-3 py-2"
      >
        {EXERCISES.map((item, i) => (
          <button
            key={item.language}
            type="button"
            role="tab"
            aria-selected={i === index}
            onClick={() => {
              setAutoplay(false);
              setPassed(-1);
              setRuns(0);
              setIndex(i);
            }}
            className={cn(
              "shrink-0 cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors",
              i === index
                ? "bg-secondary text-secondary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {item.language}
          </button>
        ))}
      </div>

      <div
        key={exercise.language}
        className="motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in"
      >
        <div className="flex items-start justify-between gap-3 px-4 pt-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Exercise · {exercise.course}</p>
            <p className="font-heading font-semibold">{exercise.title}</p>
            <p className="text-sm text-muted-foreground">{exercise.task}</p>
          </div>
          <Button
            size="xs"
            disabled={running}
            onClick={() => {
              setAutoplay(false);
              setPassed(-1);
              setRuns((n) => n + 1);
            }}
          >
            {running ? <Spinner /> : <PlayIcon weight="fill" />}
            Run tests
          </Button>
        </div>

        <pre className="h-44 overflow-auto px-4 py-3 font-mono text-[13px] leading-relaxed">
          <code>{highlight(exercise.code)}</code>
        </pre>
      </div>

      <div className="border-t bg-muted/50 px-4 py-3 text-[13px]" aria-live="polite">
        <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
          <span>Tests</span>
          {solved && (
            <span className="flex items-center gap-1 font-medium text-success motion-safe:animate-in motion-safe:fade-in">
              <CheckCircleIcon weight="fill" /> Lesson complete
            </span>
          )}
        </div>
        <ul className="space-y-1 font-mono">
          {exercise.tests.map(([input, expected], i) => (
            <li key={input} className="flex items-center gap-2">
              {i < passed ? (
                <CheckCircleIcon weight="fill" className="size-4 shrink-0 text-success" />
              ) : (
                <span className="size-4 shrink-0 rounded-full border" />
              )}
              <span className="truncate text-muted-foreground">
                {input} → <span className="text-foreground">{expected}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
