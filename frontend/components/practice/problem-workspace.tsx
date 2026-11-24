"use client";

import { LANGUAGES, type GradingMode, type LanguageId, type ProblemView } from "@codefrnd/shared";
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ListChecksIcon,
  PaperPlaneTiltIcon,
  PlayIcon,
  SquareIcon,
} from "@phosphor-icons/react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { CodeEditor } from "@/components/ide/code-editor";
import { TerminalPanel, type TerminalHandle } from "@/components/ide/terminal";
import { useLabRun } from "@/components/ide/use-lab-run";
import { LanguageIcon } from "@/components/language-icon";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { ProblemStatement } from "@/components/practice/problem-statement";
import { SubmissionList } from "@/components/practice/submission-list";
import { TestPanel, type GradingState } from "@/components/practice/test-panel";
import { useDraftSaver } from "@/components/practice/use-draft-saver";
import { KIND_LABELS } from "@/components/practice/verdict";
import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useIsMobile } from "@/hooks/use-mobile";
import { gradeCode, practiceProgressQuery, submissionsQuery } from "@/lib/practice";
import { activityQuery } from "@/lib/queries";
import { cn } from "@/lib/utils";

type MobileView = "problem" | "code" | "output";

const SAVE_LABELS = { idle: "", saving: "Saving…", saved: "Saved", failed: "Not saved" };

export function ProblemWorkspace({
  problem,
  backHref,
}: {
  problem: ProblemView;
  backHref: string;
}) {
  const isMobile = useIsMobile();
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

  const terminal = useRef<TerminalHandle>(null);
  const lab = useLabRun(terminal);
  const [grading, setGrading] = useState<GradingState>({ phase: "idle" });
  const [gradingRun, setGradingRun] = useState(0);
  const [solved, setSolved] = useState(problem.solved);
  const gradeAbort = useRef<AbortController | null>(null);
  useEffect(() => () => gradeAbort.current?.abort(), []);

  const [leftTab, setLeftTab] = useState<"description" | "submissions">("description");
  const [bottomTab, setBottomTab] = useState<"tests" | "terminal">("tests");
  const [mobileView, setMobileView] = useState<MobileView>("problem");
  const busy = lab.isRunning || grading.phase === "grading";

  function files() {
    return (setup?.starterFiles ?? []).map((file) =>
      file.path === setup?.entryPath ? { ...file, content: source } : file,
    );
  }

  function run() {
    if (!setup || busy) return;
    setBottomTab("terminal");
    setMobileView("output");
    void lab.run({ language, entryPath: setup.entryPath, files: files() });
  }

  async function startGrading(mode: GradingMode) {
    if (!setup || busy) return;
    setBottomTab("tests");
    setMobileView("output");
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
      if (mode === "all") {
        if (result.verdict === "accepted") setSolved(true);
        for (const queryKey of [
          submissionsQuery(problem.slug).queryKey,
          practiceProgressQuery.queryKey,
          activityQuery.queryKey,
          ["practice", "list"],
        ]) {
          void queryClient.invalidateQueries({ queryKey });
        }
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

  const header = (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Back to practice"
        nativeButton={false}
        render={<Link href={backHref} />}
      >
        <ArrowLeftIcon />
      </Button>
      <p className="hidden text-sm text-muted-foreground sm:block">{KIND_LABELS[problem.kind]}</p>
      <span className="hidden text-muted-foreground/50 sm:block">/</span>
      <p className="truncate font-heading font-semibold">{problem.title}</p>
      {solved && (
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success motion-safe:animate-in motion-safe:zoom-in-75">
          <CheckCircleIcon weight="fill" className="size-3.5" />
          Solved
        </span>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-2">
        {lab.isRunning ? (
          <Button variant="outline" onClick={lab.stop}>
            <SquareIcon weight="fill" />
            <span className="hidden sm:inline">Stop</span>
          </Button>
        ) : (
          <Button variant="ghost" onClick={run} disabled={busy} aria-label="Run">
            <PlayIcon weight="fill" />
            <span className="hidden sm:inline">Run</span>
          </Button>
        )}
        <Button
          variant="outline"
          onClick={() => void startGrading("samples")}
          disabled={busy}
          aria-label="Run examples"
        >
          <ListChecksIcon />
          <span className="hidden lg:inline">Run examples</span>
        </Button>
        <Button onClick={() => void startGrading("all")} disabled={busy}>
          <PaperPlaneTiltIcon weight="fill" />
          Submit
        </Button>
      </div>
    </div>
  );

  const statementPanel = (
    <div className="flex h-full flex-col">
      <PanelTabs
        value={leftTab}
        onChange={setLeftTab}
        className="shrink-0 border-b px-5"
        tabs={[
          { value: "description", label: "Description" },
          {
            value: "submissions",
            label: (
              <>
                Submissions
                {submissions.data && submissions.data.length > 0 && (
                  <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">
                    {submissions.data.length}
                  </span>
                )}
              </>
            ),
          },
        ]}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {leftTab === "description" ? (
          <ProblemStatement problem={problem} />
        ) : (
          <SubmissionList submissions={submissions.data ?? []} />
        )}
      </div>
    </div>
  );

  const editorPanel = (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b px-2">
        <Select
          items={problem.languages.map((l) => ({
            value: l.language,
            label: LANGUAGES[l.language].label,
          }))}
          value={language}
          onValueChange={(next) => next && setLanguage(next)}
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
            draft.state === "failed" ? "text-destructive" : "text-muted-foreground",
          )}
          aria-live="polite"
        >
          {SAVE_LABELS[draft.state]}
        </span>
        <Button variant="ghost" size="sm" onClick={resetCode}>
          <ArrowCounterClockwiseIcon />
          Reset
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        {setup && (
          <CodeEditor
            path={`${language}/${setup.entryPath}`}
            value={source}
            onChange={edit}
            onRun={run}
          />
        )}
      </div>
    </div>
  );

  const bottomTabs = (
    <PanelTabs
      value={bottomTab}
      onChange={setBottomTab}
      tabs={[
        { value: "tests", label: "Tests" },
        { value: "terminal", label: "Terminal" },
      ]}
    />
  );
  const outputPanel = (
    <div className="h-full">
      <div className={cn("h-full flex-col", bottomTab === "tests" ? "flex" : "hidden")}>
        <div className="flex h-10 shrink-0 items-center border-b px-3">{bottomTabs}</div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <TestPanel
            key={gradingRun}
            samples={problem.samples}
            grading={grading}
            timeLimitMs={problem.timeLimitMs}
            solvedLabel={`${KIND_LABELS[problem.kind]} solved`}
          />
        </div>
      </div>
      {/* Kept mounted while hidden, so a running program's output isn't lost. */}
      <div className={cn("h-full", bottomTab === "terminal" ? "block" : "hidden")}>
        <TerminalPanel
          ref={terminal}
          title={bottomTabs}
          status={lab.status}
          onInput={lab.sendInput}
          onInterrupt={lab.stop}
          onRun={run}
        />
      </div>
    </div>
  );

  return (
    <div className="-m-4 flex h-[calc(100svh-3.5rem)] flex-col sm:-m-6 md:h-svh">
      {header}
      {isMobile ? (
        <>
          <PanelTabs
            value={mobileView}
            onChange={setMobileView}
            className="shrink-0 justify-around border-b px-3"
            tabs={[
              { value: "problem", label: "Problem" },
              { value: "code", label: "Code" },
              { value: "output", label: "Output" },
            ]}
          />
          <div className="min-h-0 flex-1">
            <div className={cn("h-full", mobileView !== "problem" && "hidden")}>
              {statementPanel}
            </div>
            <div className={cn("h-full", mobileView !== "code" && "hidden")}>{editorPanel}</div>
            <div className={cn("h-full", mobileView !== "output" && "hidden")}>{outputPanel}</div>
          </div>
        </>
      ) : (
        <ResizablePanelGroup orientation="horizontal" className="min-h-0 flex-1">
          <ResizablePanel defaultSize="42%" minSize="25%" maxSize="60%">
            {statementPanel}
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel>
            <ResizablePanelGroup orientation="vertical">
              <ResizablePanel defaultSize="58%" minSize="20%">
                {editorPanel}
              </ResizablePanel>
              <ResizableHandle />
              <ResizablePanel defaultSize="42%" minSize="15%">
                {outputPanel}
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      )}
    </div>
  );
}
