"use client";

import { PROBLEM_KINDS, type ContentProblemSummary } from "@codefrnd/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { TierBadge } from "@/components/billing/tier-badge";
import { AuthorLabel, StatusBadge, ValidationBadge } from "@/components/admin/content-badges";
import {
  ALL,
  ContentListControls,
  dateTimeFormat,
  FilterSelect,
  ListStatusRows,
  LoadMore,
  useContentList,
} from "@/components/admin/content-list";
import { DIFFICULTIES, KIND_LABELS, TONE_TEXT } from "@/components/practice/verdict";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const KIND_ITEMS = [
  { value: ALL, label: "All kinds" },
  ...PROBLEM_KINDS.map((kind) => ({ value: kind, label: KIND_LABELS[kind] })),
];

export function ProblemsTable() {
  const router = useRouter();
  const [kind, setKind] = useState(ALL);
  const state = useContentList<ContentProblemSummary>("/content/problems", { kind });

  return (
    <div className="space-y-4">
      <ContentListControls
        state={state}
        newHref="/app/admin/problems/new"
        newLabel="New problem"
        searchPlaceholder="Search title or slug"
        filters={<FilterSelect items={KIND_ITEMS} value={kind} onChange={setKind} />}
      />

      <div className="overflow-hidden rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Problem</TableHead>
              <TableHead className="hidden sm:table-cell">Kind</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Author</TableHead>
              <TableHead className="hidden lg:table-cell">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <ListStatusRows state={state} columns={5} noun="problems" />
            {state.rows.map((problem) => {
              const href = `/app/admin/problems/${problem.id}`;
              const difficulty = DIFFICULTIES[problem.difficulty];
              return (
                <TableRow
                  key={problem.id}
                  className="cursor-pointer"
                  onClick={() => router.push(href)}
                >
                  <TableCell className="w-full max-w-0">
                    <Link
                      href={href}
                      className="block truncate font-medium hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {problem.title}
                    </Link>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="truncate font-mono">{problem.slug}</span>
                      <span className={TONE_TEXT[difficulty.tone]}>{difficulty.label}</span>
                      <TierBadge tier={problem.access} />
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground sm:table-cell">
                    {KIND_LABELS[problem.kind]}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1.5">
                      <StatusBadge status={problem.status} deleted={problem.deletedAt !== null} />
                      {problem.validation !== "passed" && (
                        <ValidationBadge validation={problem.validation} />
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground md:table-cell">
                    <AuthorLabel author={problem.author} />
                  </TableCell>
                  <TableCell className="hidden text-muted-foreground lg:table-cell">
                    {dateTimeFormat.format(new Date(problem.updatedAt))}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <LoadMore state={state} />
    </div>
  );
}
