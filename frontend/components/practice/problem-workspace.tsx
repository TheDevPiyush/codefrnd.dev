"use client";

import type { ProblemView } from "@codefrnd/shared";
import { ArrowLeftIcon, CheckCircleIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { useRef, useState } from "react";
import { useSessionSidebar } from "@/components/app/app-shell";
import type { TerminalHandle } from "@/components/ide/terminal";
import { PanelTabs } from "@/components/practice/panel-tabs";
import {
  ProblemActions,
  ProblemEditor,
  ProblemOutput,
  useProblemSession,
} from "@/components/practice/problem-session";
import { ProblemStatement } from "@/components/practice/problem-statement";
import { SubmissionList } from "@/components/practice/submission-list";
import { KIND_LABELS } from "@/components/practice/verdict";
import { WorkspaceLayout, type WorkspacePane } from "@/components/practice/workspace-layout";
import { Button } from "@/components/ui/button";

export function SolvedChip({ label = "Solved" }: { label?: string }) {
  return (
    <span className="flex shrink-0 items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success motion-safe:animate-in motion-safe:zoom-in-75">
      <CheckCircleIcon weight="fill" className="size-3.5" />
      {label}
    </span>
  );
}

export function SubmissionsTabLabel({ count }: { count: number }) {
  return (
    <>
      Submissions
      {count > 0 && (
        <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">{count}</span>
      )}
    </>
  );
}

export function ProblemWorkspace({
  problem,
  backHref,
}: {
  problem: ProblemView;
  backHref: string;
}) {
  useSessionSidebar();
  const [pane, setPane] = useState<WorkspacePane>("side");
  const [sideTab, setSideTab] = useState<"description" | "submissions">("description");
  const terminal = useRef<TerminalHandle>(null);
  const session = useProblemSession(problem, terminal, { onOutput: () => setPane("output") });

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
      {session.solved && <SolvedChip />}
      <div className="ml-auto">
        <ProblemActions session={session} />
      </div>
    </div>
  );

  const side = (
    <div className="flex h-full flex-col">
      <PanelTabs
        value={sideTab}
        onChange={setSideTab}
        className="h-10 shrink-0 border-b px-3"
        size="sm"
        tabs={[
          { value: "description", label: "Description" },
          {
            value: "submissions",
            label: <SubmissionsTabLabel count={session.submissions.length} />,
          },
        ]}
      />
      <div className="min-h-0 flex-1 overflow-y-auto">
        {sideTab === "description" ? (
          <ProblemStatement problem={problem} />
        ) : (
          <SubmissionList submissions={session.submissions} />
        )}
      </div>
    </div>
  );

  return (
    <WorkspaceLayout
      header={header}
      side={side}
      sideLabel="Problem"
      editor={<ProblemEditor session={session} />}
      output={
        <ProblemOutput
          session={session}
          terminal={terminal}
          solvedLabel={`${KIND_LABELS[problem.kind]} solved`}
        />
      }
      pane={pane}
      onPaneChange={setPane}
    />
  );
}
