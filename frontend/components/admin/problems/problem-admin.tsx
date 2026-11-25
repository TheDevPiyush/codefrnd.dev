"use client";

import { ArrowSquareOutIcon, ArrowsClockwiseIcon } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ContentActions, type ExtraAction } from "@/components/admin/content-actions";
import { ValidationBadge } from "@/components/admin/content-badges";
import { BackLink, ContentHeader, ContentPage } from "@/components/admin/content-page";
import { ProblemAnalyticsPanel } from "@/components/admin/problems/problem-analytics";
import { ProblemForm } from "@/components/admin/problems/problem-form";
import { ValidationPanel } from "@/components/admin/problems/validation-panel";
import { RevisionHistory } from "@/components/admin/revision-history";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { DIFFICULTIES, KIND_LABELS, TONE_TEXT } from "@/components/practice/verdict";
import { contentProblemQuery } from "@/lib/content";

type Tab = "edit" | "validation" | "analytics" | "history";
const BACK = { href: "/app/admin/problems", label: "Problems" };

export function NewProblem() {
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <BackLink {...BACK} />
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight">New problem</h1>
        <p className="text-muted-foreground">
          It starts as a draft. Once its solutions pass every test, it can be published.
        </p>
      </div>
      <ProblemForm problem={null} />
    </div>
  );
}

export function ProblemAdmin({ id }: { id: string }) {
  const query = contentProblemQuery(id);
  const problem = useQuery(query);
  const [tab, setTab] = useState<Tab>("edit");

  return (
    <ContentPage query={problem} back={BACK} noun="problem">
      {(data) => {
        const deleted = data.deletedAt !== null;
        const difficulty = DIFFICULTIES[data.difficulty];
        const extra: ExtraAction[] = [
          {
            label: "Run validation again",
            icon: <ArrowsClockwiseIcon />,
            post: "/validate",
            done: "Validating…",
            requires: "content:draft",
          },
        ];
        if (data.status === "published" && data.kind !== "exercise") {
          extra.push({
            label: "Open in Practice",
            icon: <ArrowSquareOutIcon />,
            href: `/app/practice/${data.slug}`,
          });
        }
        return (
          <>
            <ContentHeader
              title={data.title}
              item={data}
              meta={
                <>
                  <span className="font-mono">{data.slug}</span>
                  <span>{KIND_LABELS[data.kind]}</span>
                  <span className={TONE_TEXT[difficulty.tone]}>{difficulty.label}</span>
                  <span>v{data.version}</span>
                  <ValidationBadge validation={data.validation} />
                </>
              }
              actions={
                <ContentActions
                  item={data}
                  path={`/content/problems/${data.id}`}
                  queryKey={query.queryKey}
                  publishBlocker={
                    data.validation === "passed" ? null : "Publishing waits for validation to pass"
                  }
                  trashNote="Learners stop seeing it right away. Their submissions and progress are kept."
                  extra={extra}
                />
              }
            />
            <PanelTabs
              value={tab}
              onChange={setTab}
              className="border-b"
              tabs={[
                { value: "edit", label: "Edit" },
                {
                  value: "validation",
                  label: (
                    <>
                      Validation
                      {data.validation === "failed" && (
                        <span
                          className="size-1.5 rounded-full bg-destructive"
                          aria-label="failing"
                        />
                      )}
                    </>
                  ),
                },
                { value: "analytics", label: "Analytics" },
                { value: "history", label: "History" },
              ]}
            />
            {tab === "edit" && <ProblemForm problem={data} readOnly={deleted} />}
            {tab === "validation" && <ValidationPanel problem={data} />}
            {tab === "analytics" && <ProblemAnalyticsPanel id={data.id} />}
            {tab === "history" && (
              <RevisionHistory path={`/content/problems/${data.id}`} canRestore={!deleted} />
            )}
          </>
        );
      }}
    </ContentPage>
  );
}
