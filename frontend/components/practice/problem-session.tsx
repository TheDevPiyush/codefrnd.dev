"use client";

import { LANGUAGES, type GradingMode, type LanguageId, type ProblemView } from "@codefrnd/shared";
import {
  ArrowCounterClockwiseIcon,
  ListChecksIcon,
  PaperPlaneTiltIcon,
  PlayIcon,
  SquareIcon,
} from "@phosphor-icons/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type RefObject,
} from "react";
import { toast } from "sonner";
import { CodeEditor } from "@/components/ide/code-editor";
import { TerminalPanel, type TerminalHandle } from "@/components/ide/terminal";
import { useLabRun } from "@/components/ide/use-lab-run";
import { LanguageIcon } from "@/components/language-icon";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { TestPanel, type GradingState } from "@/components/practice/test-panel";
import { useDraftSaver } from "@/components/practice/use-draft-saver";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { gradeCode, practiceProgressQuery, submissionsQuery } from "@/lib/practice";
import { activityQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

const SAVE_LABELS = { idle: "", saving: "Saving…", saved: "Saved", failed: "Not saved" };

/**
 * Everything about working on one problem: the code per language (kept as a draft), interactive
 * runs, and grading against the examples or every test. Pages lay out its panes as they like.
 */
export function useProblemSession(
  problem: ProblemView,
  terminal: RefObject<TerminalHandle | null>,
  {
    onOutput,
    onSolved,
    freeRun = false,
  }: {
    /** A run or grading started: the output pane should be in view. */
    onOutput: () => void;
    onSolved?: () => void;
    /**
     * Lessons: a Run button and a terminal for trying the lesson's examples. Practice problems
     * only check: running means running the examples.
     */
    freeRun?: boolean;
  },
) {
  const queryClient = useQueryClient();
  const submissions = useQuery(submissionsQuery(problem.slug));
  const draft = useDraftSaver(problem);

  // Open in the language the learner last worked in, with their saved code.
  const [language, setLanguage] = useState(
    problem.drafts[0]?.language ?? problem.languages[0]?.language ?? "python",
  );
  const setup = problem.languages.find((l) => l.language === language);
  const starter = (lang: LanguageId) => {
    const entry = problem.languages.find((l) => l.language === lang);
    return entry?.starterFiles.find((f) => f.path === entry.entryPath)?.content ?? "";
  };
  const [code, setCode] = useState(
    () =>
      new Map(
        problem.languages.map((l) => {
          const saved = problem.drafts.find((d) => d.language === l.language);
          const file = saved?.files.find((f) => f.path === l.entryPath);
          return [l.language, file?.content ?? starter(l.language)];
        }),
      ),
  );
  const source = code.get(language) ?? "";

  const lab = useLabRun(terminal);
  const [grading, setGrading] = useState<GradingState>({ phase: "idle" });
  const [gradingRun, setGradingRun] = useState(0);
  const [solved, setSolved] = useState(problem.solved);
  const [outputTab, setOutputTab] = useState<"tests" | "terminal">("tests");
  const gradeAbort = useRef<AbortController | null>(null);
  useEffect(() => () => gradeAbort.current?.abort(), []);
  const busy = lab.isRunning || grading.phase === "grading";

  function files() {
    return (setup?.starterFiles ?? []).map((file) =>
      file.path === setup?.entryPath ? { ...file, content: source } : file,
    );
  }

  function run() {
    if (!setup || busy) return;
    setOutputTab("terminal");
    onOutput();
    void lab.run({ language, entryPath: setup.entryPath, files: files() });
  }

  async function startGrading(mode: GradingMode) {
    if (!setup || busy) return;
    setOutputTab("tests");
    onOutput();
    setGradingRun((n) => n + 1);
    setGrading({
      phase: "grading",
      mode,
      total: mode === "samples" ? problem.samples.length : problem.testCount,
      outcomes: [],
    });
    const controller = new AbortController();
    gradeAbort.current = controller;
    try {
      const result = await gradeCode(
        problem.slug,
        { mode, language, files: files() },
        (outcome) =>
          setGrading((prev) =>
            prev.phase === "grading" ? { ...prev, outcomes: [...prev.outcomes, outcome] } : prev,
          ),
        controller.signal,
      );
      setGrading((prev) => (prev.phase === "grading" ? { ...prev, phase: "done", result } : prev));
      if (mode !== "all") return;
      if (result.verdict === "accepted") {
        setSolved(true);
        onSolved?.();
      }
      for (const queryKey of [
        submissionsQuery(problem.slug).queryKey,
        practiceProgressQuery.queryKey,
        activityQuery.queryKey,
        ["practice", "list"],
        ["learn"],
      ]) {
        void queryClient.invalidateQueries({ queryKey });
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      setGrading({ phase: "idle" });
      toast.error(err instanceof Error ? err.message : "Couldn't reach the grader");
    }
  }

  function edit(value: string) {
    setCode((prev) => new Map(prev).set(language, value));
    if (setup) draft.save(language, setup.entryPath, value);
  }

  function resetCode() {
    const previous = source;
    edit(starter(language));
    toast("Starter code restored", {
      action: { label: "Undo", onClick: () => edit(previous) },
    });
  }

  return {
    problem,
    submissions: submissions.data ?? [],
    language,
    setLanguage,
    setup,
    source,
    edit,
    resetCode,
    saveState: draft.state,
    lab,
    run,
    freeRun,
    /** Ctrl/Cmd+Enter: a free run in lessons, the examples check in practice. */
    quickRun: freeRun ? run : () => void startGrading("samples"),
    grading,
    gradingRun,
    startGrading,
    solved,
    busy,
    outputTab,
    setOutputTab,
  };
}

export type ProblemSession = ReturnType<typeof useProblemSession>;

/** A button with a short explanation on hover, for actions whose labels shrink on small screens. */
export function ActionTip({ tip, children }: { tip: string; children: ReactElement }) {
  return (
    <Tooltip>
      <TooltipTrigger render={children} />
      <TooltipContent side="bottom" className="max-w-60 text-center">
        {tip}
      </TooltipContent>
    </Tooltip>
  );
}

export const RUN_TIP = "Runs your code without checking it.";

/**
 * Run & Check tries the examples and shows the output next to what's expected; Submit grades
 * every test. Lessons also get a plain Run, for the examples written in the lesson.
 */
export function ProblemActions({ session }: { session: ProblemSession }) {
  const { lab, busy, freeRun } = session;
  return (
    <div className="flex shrink-0 items-center gap-2">
      {freeRun &&
        (lab.isRunning ? (
          <Button variant="outline" onClick={lab.stop}>
            <SquareIcon weight="fill" />
            <span className="hidden sm:inline">Stop</span>
          </Button>
        ) : (
          <ActionTip tip={RUN_TIP}>
            <Button variant="ghost" onClick={session.run} disabled={busy} aria-label="Run">
              <PlayIcon weight="fill" />
              <span className="hidden sm:inline">Run</span>
            </Button>
          </ActionTip>
        ))}
      <ActionTip tip="Checks your code against the expected output.">
        <Button
          variant="outline"
          onClick={() => void session.startGrading("samples")}
          disabled={busy}
          aria-label="Run & Check"
        >
          <ListChecksIcon />
          <span className={freeRun ? "hidden lg:inline" : "hidden sm:inline"}>Run & Check</span>
        </Button>
      </ActionTip>
      <ActionTip tip="Counts as your final answer to the problem.">
        <Button onClick={() => void session.startGrading("all")} disabled={busy}>
          <PaperPlaneTiltIcon weight="fill" />
          Submit
        </Button>
      </ActionTip>
    </div>
  );
}

export function ProblemEditor({ session }: { session: ProblemSession }) {
  const { problem, language, setup } = session;
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b px-2">
        <Select
          items={problem.languages.map((l) => ({
            value: l.language,
            label: LANGUAGES[l.language].label,
          }))}
          value={language}
          onValueChange={(next) => next && session.setLanguage(next)}
        >
          <SelectTrigger size="sm" className="border-transparent shadow-none">
            <LanguageIcon language={language} className="size-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {problem.languages.map((l) => (
              <SelectItem key={l.language} value={l.language}>
                <LanguageIcon language={l.language} className="size-4" />
                {LANGUAGES[l.language].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
          {setup?.entryPath}
        </span>
        <span
          className={cn(
            "ml-auto text-xs",
            session.saveState === "failed" ? "text-destructive" : "text-muted-foreground",
          )}
          aria-live="polite"
        >
          {SAVE_LABELS[session.saveState]}
        </span>
        <Button variant="ghost" size="sm" onClick={session.resetCode}>
          <ArrowCounterClockwiseIcon />
          Reset
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        {setup && (
          <CodeEditor
            path={`${language}/${setup.entryPath}`}
            value={session.source}
            onChange={session.edit}
            onRun={session.quickRun}
          />
        )}
      </div>
    </div>
  );
}

/**
 * Tests, plus a terminal when the session has free runs. The terminal stays mounted while hidden,
 * so a running program's output isn't lost.
 */
export function ProblemOutput({
  session,
  terminal,
  solvedLabel,
  solvedAction,
}: {
  session: ProblemSession;
  /** The same ref the session was made with. */
  terminal: RefObject<TerminalHandle | null>;
  solvedLabel: string;
  solvedAction?: ReactNode;
}) {
  const { problem, outputTab, lab } = session;
  const tabs = (
    <PanelTabs
      value={outputTab}
      onChange={session.setOutputTab}
      size="sm"
      tabs={[
        { value: "tests", label: "Tests" },
        ...(session.freeRun ? [{ value: "terminal" as const, label: "Terminal" }] : []),
      ]}
    />
  );
  return (
    <div className="h-full">
      <div className={cn("h-full flex-col", outputTab === "tests" ? "flex" : "hidden")}>
        <div className="flex h-10 shrink-0 items-center border-b px-3">{tabs}</div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <TestPanel
            key={session.gradingRun}
            samples={problem.samples}
            compare={problem.compare}
            grading={session.grading}
            timeLimitMs={problem.timeLimitMs}
            solvedLabel={solvedLabel}
            solvedAction={solvedAction}
          />
        </div>
      </div>
      {session.freeRun && (
        <div className={cn("h-full", outputTab === "terminal" ? "block" : "hidden")}>
          <TerminalPanel
            ref={terminal}
            title={tabs}
            status={lab.status}
            onInput={lab.sendInput}
            onEndInput={lab.endInput}
            onInterrupt={lab.stop}
            onRun={session.run}
          />
        </div>
      )}
    </div>
  );
}
