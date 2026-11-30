"use client";

import { LANGUAGES, type LessonView } from "@codefrnd/shared";
import {
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CaretLeftIcon,
  CaretRightIcon,
  CheckIcon,
  ClockIcon,
  CodeIcon,
  PlayIcon,
  SquareIcon,
} from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { useSessionSidebar } from "@/components/app/app-shell";
import { CodeEditor } from "@/components/ide/code-editor";
import { TerminalPanel, type TerminalHandle } from "@/components/ide/terminal";
import { useLabRun } from "@/components/ide/use-lab-run";
import { LanguageIcon } from "@/components/language-icon";
import { Markdown } from "@/components/markdown";
import { PanelTabs } from "@/components/practice/panel-tabs";
import {
  ActionTip,
  ProblemActions,
  ProblemEditor,
  ProblemOutput,
  RUN_TIP,
  useProblemSession,
} from "@/components/practice/problem-session";
import { ProblemStatement } from "@/components/practice/problem-statement";
import { SolvedChip, SubmissionsTabLabel } from "@/components/practice/problem-workspace";
import { SubmissionList } from "@/components/practice/submission-list";
import { WorkspaceLayout, type WorkspacePane } from "@/components/practice/workspace-layout";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { apiFetch, ApiError } from "@/lib/api";
import { lessonHref } from "@/lib/courses";
import { activityQuery } from "@/lib/queries";
import { useRouter } from "@/components/route-progress";

/**
 * A lesson beside the editor: its exercise to solve, or a playground to try things in. Courses
 * followed on the learner's own computer turn the editor off, and their lessons are just read.
 */
export function LessonWorkspace({ lesson }: { lesson: LessonView }) {
  useSessionSidebar();
  if (lesson.exercise) return <ExerciseLesson lesson={lesson} exercise={lesson.exercise} />;
  return lesson.course.editor ? (
    <PlaygroundLesson lesson={lesson} />
  ) : (
    <ReadingLesson lesson={lesson} />
  );
}

/** "Mark complete" for a lesson without an exercise; once marked, carries on to the next one. */
function useLessonCompletion(lesson: LessonView) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [completed, setCompleted] = useState(lesson.completed);
  const complete = useMutation({
    mutationFn: () =>
      apiFetch<void>(`/courses/${lesson.course.slug}/lessons/${lesson.slug}/complete`, {
        method: "POST",
      }),
    onSuccess: () => {
      setCompleted(true);
      void queryClient.invalidateQueries({ queryKey: ["learn"] });
      void queryClient.invalidateQueries({ queryKey: activityQuery.queryKey });
      if (lesson.next) {
        toast.success("Lesson complete. On to the next one.");
        router.push(lessonHref(lesson.course.slug, lesson.next.slug));
      } else {
        toast.success("Lesson complete");
      }
    },
    onError: (err) =>
      toast.error(err instanceof ApiError ? err.message : "Couldn't save your progress"),
  });
  return { completed, complete };
}

function MarkCompleteButton({
  complete,
}: {
  complete: ReturnType<typeof useLessonCompletion>["complete"];
}) {
  return (
    <Button onClick={() => complete.mutate()} disabled={complete.isPending}>
      {complete.isPending ? <Spinner /> : <CheckIcon weight="bold" />}
      <span className="hidden sm:inline">Mark complete</span>
      <span className="sm:hidden">Done</span>
    </Button>
  );
}

function CompletedNotice({ lesson }: { lesson: LessonView }) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-success/10 p-4">
      <p className="flex-1 font-medium text-success">Lesson complete</p>
      <NextLessonButton lesson={lesson} />
    </div>
  );
}

/** A lesson that's only read: no editor, the text in one comfortable column. */
function ReadingLesson({ lesson }: { lesson: LessonView }) {
  const { completed, complete } = useLessonCompletion(lesson);
  return (
    <div className="-m-4 flex h-[calc(100svh-3.5rem)] flex-col sm:-m-6 md:h-svh">
      <LessonHeader
        lesson={lesson}
        completed={completed}
        actions={completed ? null : <MarkCompleteButton complete={complete} />}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl pb-8">
          <LessonBody
            lesson={lesson}
            footer={
              completed ? (
                <CompletedNotice lesson={lesson} />
              ) : (
                <div className="flex flex-wrap items-center gap-4 rounded-2xl border p-4">
                  <p className="flex-1 text-sm text-muted-foreground">
                    Got the expected output? Mark the lesson complete to carry on.
                  </p>
                  <MarkCompleteButton complete={complete} />
                </div>
              )
            }
          />
        </div>
      </div>
    </div>
  );
}

type ExerciseTab = "lesson" | "exercise" | "submissions";

function ExerciseLesson({
  lesson,
  exercise,
}: {
  lesson: LessonView;
  exercise: NonNullable<LessonView["exercise"]>;
}) {
  const queryClient = useQueryClient();
  const [pane, setPane] = useState<WorkspacePane>("side");
  const [tab, setTab] = useState<ExerciseTab>("lesson");
  const [completed, setCompleted] = useState(lesson.completed);
  const terminal = useRef<TerminalHandle>(null);
  const session = useProblemSession(exercise, terminal, {
    freeRun: true,
    onOutput: () => setPane("output"),
    onSolved: () => {
      setCompleted(true);
      void queryClient.invalidateQueries({ queryKey: ["learn"] });
    },
  });

  const side = (
    <div className="flex h-full flex-col">
      <PanelTabs
        value={tab}
        onChange={setTab}
        className="h-10 shrink-0 border-b px-3"
        size="sm"
        tabs={[
          { value: "lesson", label: "Lesson" },
          { value: "exercise", label: "Exercise" },
          {
            value: "submissions",
            label: <SubmissionsTabLabel count={session.submissions.length} />,
          },
        ]}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {tab === "lesson" && (
          <LessonBody
            lesson={lesson}
            footer={
              <div className="flex flex-wrap items-center gap-4 rounded-2xl border bg-muted/50 p-4">
                <span className="flex size-10 items-center justify-center rounded-xl bg-background">
                  <CodeIcon className="size-5 text-highlight" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-muted-foreground">Exercise</p>
                  <p className="font-heading font-semibold">{exercise.title}</p>
                </div>
                <Button onClick={() => setTab("exercise")}>
                  {completed ? "Review it" : "Try it"}
                  <ArrowRightIcon />
                </Button>
              </div>
            }
          />
        )}
        {tab === "exercise" && <ProblemStatement problem={exercise} />}
        {tab === "submissions" && <SubmissionList submissions={session.submissions} />}
      </div>
    </div>
  );

  return (
    <WorkspaceLayout
      header={
        <LessonHeader
          lesson={lesson}
          completed={completed}
          actions={<ProblemActions session={session} />}
        />
      }
      side={side}
      sideLabel="Lesson"
      editor={<ProblemEditor session={session} />}
      output={
        <ProblemOutput
          session={session}
          terminal={terminal}
          solvedLabel="Lesson complete"
          solvedAction={<NextLessonButton lesson={lesson} />}
        />
      }
      pane={pane}
      onPaneChange={setPane}
    />
  );
}

/** A lesson without an exercise: the editor is a scratchpad in the course's language. */
function PlaygroundLesson({ lesson }: { lesson: LessonView }) {
  const { language } = lesson.course;
  const entryPath = LANGUAGES[language].entryFile;
  const starter = lesson.code ?? LANGUAGES[language].template;
  const [pane, setPane] = useState<WorkspacePane>("side");
  const [code, setCode] = useState(starter);
  const { completed, complete } = useLessonCompletion(lesson);
  const terminal = useRef<TerminalHandle>(null);
  const lab = useLabRun(terminal);

  function run() {
    if (lab.isRunning) return;
    setPane("output");
    void lab.run({ language, entryPath, files: [{ path: entryPath, content: code }] });
  }

  const actions = (
    <div className="flex items-center gap-2">
      {lab.isRunning ? (
        <Button variant="outline" onClick={lab.stop}>
          <SquareIcon weight="fill" />
          <span className="hidden sm:inline">Stop</span>
        </Button>
      ) : (
        <ActionTip tip={RUN_TIP}>
          <Button variant="outline" onClick={run} aria-label="Run">
            <PlayIcon weight="fill" />
            <span className="hidden sm:inline">Run</span>
          </Button>
        </ActionTip>
      )}
      {!completed && <MarkCompleteButton complete={complete} />}
    </div>
  );

  const editor = (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-center gap-2 border-b px-3">
        <LanguageIcon language={language} className="size-4" />
        <span className="text-sm font-medium">{LANGUAGES[language].label}</span>
        <span className="hidden text-xs text-muted-foreground sm:inline">
          Scratchpad: change anything and run it
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => setCode(starter)}
          disabled={code === starter}
        >
          <ArrowCounterClockwiseIcon />
          Reset
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        <CodeEditor
          path={`lesson/${lesson.slug}/${entryPath}`}
          value={code}
          onChange={setCode}
          onRun={run}
        />
      </div>
    </div>
  );

  return (
    <WorkspaceLayout
      header={<LessonHeader lesson={lesson} completed={completed} actions={actions} />}
      side={
        <div className="h-full overflow-y-auto">
          <LessonBody
            lesson={lesson}
            footer={completed ? <CompletedNotice lesson={lesson} /> : null}
          />
        </div>
      }
      sideLabel="Lesson"
      editor={editor}
      output={
        <TerminalPanel
          ref={terminal}
          status={lab.status}
          onInput={lab.sendInput}
          onEndInput={lab.endInput}
          onInterrupt={lab.stop}
          onRun={run}
        />
      }
      pane={pane}
      onPaneChange={setPane}
    />
  );
}

function LessonHeader({
  lesson,
  completed,
  actions,
}: {
  lesson: LessonView;
  completed: boolean;
  actions: ReactNode;
}) {
  const { course } = lesson;
  return (
    <div className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Back to ${course.title}`}
        nativeButton={false}
        render={<Link href={`/app/courses/${course.slug}`} />}
      >
        <ArrowLeftIcon />
      </Button>
      <p className="hidden max-w-48 truncate text-sm text-muted-foreground lg:block">
        {course.title}
      </p>
      <span className="hidden text-muted-foreground/50 lg:block">/</span>
      <p className="truncate font-heading font-semibold">{lesson.title}</p>
      {completed && <SolvedChip label="Completed" />}
      <div className="ml-auto flex shrink-0 items-center gap-1">
        <div className="hidden items-center md:flex">
          <NeighbourButton lesson={lesson.previous} course={course.slug} label="Previous lesson">
            <CaretLeftIcon />
          </NeighbourButton>
          <span className="px-1 text-xs text-muted-foreground tabular-nums">
            {lesson.number} / {lesson.lessonCount}
          </span>
          <NeighbourButton lesson={lesson.next} course={course.slug} label="Next lesson">
            <CaretRightIcon />
          </NeighbourButton>
        </div>
        <span className="mx-1 hidden h-5 w-px bg-border md:block" />
        {actions}
      </div>
    </div>
  );
}

function NeighbourButton({
  lesson,
  course,
  label,
  children,
}: {
  lesson: LessonView["next"];
  course: string;
  label: string;
  children: ReactNode;
}) {
  if (!lesson) {
    return (
      <Button variant="ghost" size="icon-sm" aria-label={label} disabled>
        {children}
      </Button>
    );
  }
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`${label}: ${lesson.title}`}
      nativeButton={false}
      render={<Link href={lessonHref(course, lesson.slug)} />}
    >
      {children}
    </Button>
  );
}

function LessonBody({ lesson, footer }: { lesson: LessonView; footer: ReactNode }) {
  return (
    <article className="space-y-6 p-5 sm:p-6">
      <header className="space-y-2">
        <p className="text-xs font-medium tracking-wide text-highlight uppercase">
          {lesson.section} · Lesson {lesson.number}
        </p>
        <h1 className="font-heading text-2xl font-bold tracking-tight">{lesson.title}</h1>
        <p className="flex items-center gap-1 text-sm text-muted-foreground">
          <ClockIcon className="size-4" />
          {lesson.estimatedMinutes} min
        </p>
      </header>
      <Markdown>{lesson.body}</Markdown>
      {footer}
      {lesson.next && (
        <Link
          href={lessonHref(lesson.course.slug, lesson.next.slug)}
          className="group flex items-center justify-between gap-4 rounded-2xl border p-4 transition-colors hover:bg-muted/40"
        >
          <div>
            <p className="text-xs text-muted-foreground">Next lesson</p>
            <p className="font-medium">{lesson.next.title}</p>
          </div>
          <ArrowRightIcon className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </article>
  );
}

function NextLessonButton({ lesson }: { lesson: LessonView }) {
  const href = lesson.next
    ? lessonHref(lesson.course.slug, lesson.next.slug)
    : `/app/courses/${lesson.course.slug}`;
  return (
    <Button size="sm" nativeButton={false} render={<Link href={href} />}>
      {lesson.next ? "Next lesson" : "Back to the course"}
      <ArrowRightIcon />
    </Button>
  );
}
