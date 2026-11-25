"use client";

import { LANGUAGES } from "@codefrnd/shared";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { UserAvatar } from "@/components/auth/user-avatar";
import { TONE_FILL, VERDICTS, type Tone } from "@/components/practice/verdict";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { problemAnalyticsQuery } from "@/lib/content";
import { cn } from "@/lib/utils";

const TRY_LABELS = ["1st try", "2nd try", "3rd try", "4th try", "5+ tries"];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/** Who has tried the problem, how many solved it, and how many tries it took them. */
export function ProblemAnalyticsPanel({ id }: { id: string }) {
  const analytics = useQuery(problemAnalyticsQuery(id));

  if (analytics.isPending) {
    return (
      <div className="grid gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-2xl" />
        ))}
        <Skeleton className="h-64 rounded-2xl sm:col-span-4" />
      </div>
    );
  }
  if (analytics.isError) {
    return <p className="py-12 text-center text-muted-foreground">Couldn&apos;t load analytics.</p>;
  }

  const data = analytics.data;
  if (data.learners === 0) {
    return (
      <p className="rounded-2xl border px-6 py-16 text-center text-muted-foreground">
        Nobody has submitted a solution yet.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Learners tried it" value={data.learners} />
        <Stat label="Solved it" value={data.solved} />
        <Stat label="Solve rate" value={`${percent(data.solved, data.learners)}%`} />
        <Stat label="Submissions" value={data.submissions} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Tries to solve">
          <Bars
            rows={data.triesToSolve.map((count, i) => ({
              label: TRY_LABELS[i] ?? "",
              count,
              tone: "success" as Tone,
            }))}
            total={data.solved}
          />
        </Panel>
        <Panel title="Verdicts">
          <Bars
            rows={data.verdicts.map(({ verdict, count }) => ({
              label: VERDICTS[verdict].label,
              count,
              tone: VERDICTS[verdict].tone,
            }))}
            total={data.submissions}
          />
        </Panel>
      </div>

      {data.languages.length > 1 && (
        <Panel title="Languages">
          <Bars
            rows={data.languages.map(({ language, count }) => ({
              label: LANGUAGES[language].label,
              count,
              tone: "muted" as Tone,
            }))}
            total={data.submissions}
          />
        </Panel>
      )}

      <Panel title="Learners" description="Most recently active first.">
        <div className="-mx-5 -mb-5 overflow-hidden border-t">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Learner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Submissions</TableHead>
                <TableHead className="hidden text-right sm:table-cell">Solved on</TableHead>
                <TableHead className="hidden pr-5 md:table-cell">Last submission</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.recent.map((row) => (
                <TableRow key={row.user.username}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <UserAvatar profile={row.user} className="size-8" />
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {row.user.displayName ?? row.user.username}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          @{row.user.username}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={cn(
                        row.status === "solved"
                          ? "bg-success/10 text-success"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {row.status === "solved" ? "Solved" : "Attempted"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{row.attempts}</TableCell>
                  <TableCell className="hidden text-right tabular-nums sm:table-cell">
                    {row.solvedOnAttempt === null ? "–" : `try ${row.solvedOnAttempt}`}
                  </TableCell>
                  <TableCell className="hidden pr-5 text-muted-foreground md:table-cell">
                    {dateFormat.format(new Date(row.lastAttemptAt))}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Panel>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="space-y-1 rounded-2xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-heading text-2xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="space-y-0.5">
        <h2 className="font-heading font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
    </section>
  );
}

function Bars({
  rows,
  total,
}: {
  rows: { label: string; count: number; tone: Tone }[];
  total: number;
}) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <ul className="space-y-2.5">
      {rows.map((row) => (
        <li
          key={row.label}
          className="grid grid-cols-[7.5rem_1fr_4.5rem] items-center gap-3 text-sm"
        >
          <span className="truncate text-muted-foreground">{row.label}</span>
          <span className="h-2 overflow-hidden rounded-full bg-muted">
            <span
              className={cn("block h-full rounded-full", TONE_FILL[row.tone])}
              style={{ width: `${(row.count / max) * 100}%` }}
            />
          </span>
          <span className="text-right tabular-nums">
            {row.count}
            <span className="ml-1 text-xs text-muted-foreground">{percent(row.count, total)}%</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
