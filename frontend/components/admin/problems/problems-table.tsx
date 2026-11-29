"use client";

import { can, PROBLEM_KINDS, type ContentProblemSummary } from "@codefrnd/shared";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { TierBadge } from "@/components/billing/tier-badge";
import {
  BulkStatusBar,
  useBulkStatus,
  type BulkScope,
  type BulkStatus,
} from "@/components/admin/bulk-status";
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
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useRouter } from "@/components/route-progress";

const KIND_ITEMS = [
  { value: ALL, label: "All kinds" },
  ...PROBLEM_KINDS.map((kind) => ({ value: kind, label: KIND_LABELS[kind] })),
];

// What each shelf can be moved to in bulk. The trash has to be restored item by item first.
const SHELF_ACTIONS: Record<string, { statuses: BulkStatus[]; label: string }> = {
  review: { statuses: ["published"], label: "the review queue" },
  published: { statuses: ["draft"], label: "Published" },
  archived: { statuses: ["published", "draft"], label: "Archived" },
};

export function ProblemsTable() {
  const router = useRouter();
  const { role } = useAuth();
  const [kind, setKind] = useState(ALL);
  const state = useContentList<ContentProblemSummary>("/content/problems", { kind });
  const { list, rows } = state;

  // The selection belongs to one view: switching shelf, search or filter starts it afresh.
  const view = JSON.stringify([state.shelf, state.source, state.search, kind]);
  const [selection, setSelection] = useState({ view, ids: new Set<string>() });
  const selected = selection.view === view ? selection.ids : new Set<string>();
  const select = (ids: Set<string>) => setSelection({ view, ids });
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    select(next);
  };
  const allSelected = rows.length > 0 && rows.every((p) => selected.has(p.id));

  const bulk = useBulkStatus("/content/problems/status", "problems", () => select(new Set()));
  const shelfActions = can(role, "content:publish") ? SHELF_ACTIONS[state.shelf] : undefined;
  const filtered = state.search.trim() !== "" || state.source !== ALL || kind !== ALL;

  // "All" means every problem in this view, including pages not loaded yet.
  const loadAllIds = async () => {
    let result = { data: list.data, hasNextPage: list.hasNextPage };
    while (result.hasNextPage) result = await list.fetchNextPage();
    return result.data?.pages.flatMap((page) => page.items.map((p) => p.id)) ?? [];
  };
  const apply = async (status: BulkStatus, scope: BulkScope) => {
    const ids = scope === "all" ? await loadAllIds() : [...selected];
    if (ids.length) bulk.mutate({ status, ids });
  };

  return (
    <div className="space-y-4">
      <ContentListControls
        state={state}
        newHref="/app/admin/problems/new"
        newLabel="New problem"
        searchPlaceholder="Search title or slug"
        filters={<FilterSelect items={KIND_ITEMS} value={kind} onChange={setKind} />}
      />

      {shelfActions && rows.length > 0 && (
        <BulkStatusBar
          selected={selected.size}
          allSelected={allSelected}
          onToggleAll={() => select(allSelected ? new Set() : new Set(rows.map((p) => p.id)))}
          onClear={() => select(new Set())}
          statuses={shelfActions.statuses}
          onApply={(status, scope) => void apply(status, scope)}
          pending={bulk.isPending || list.isFetchingNextPage}
          allLabel={`every problem in ${shelfActions.label}${filtered ? " that matches the search and filters" : ""}`}
          summary={`${rows.length}${list.hasNextPage ? "+" : ""} problems. Select some, or act on all of them.`}
        />
      )}

      <div className="overflow-hidden rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              {shelfActions && <TableHead className="w-10" />}
              <TableHead>Problem</TableHead>
              <TableHead className="hidden sm:table-cell">Kind</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden md:table-cell">Author</TableHead>
              <TableHead className="hidden lg:table-cell">Updated</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <ListStatusRows state={state} columns={shelfActions ? 6 : 5} noun="problems" />
            {state.rows.map((problem) => {
              const href = `/app/admin/problems/${problem.id}`;
              const difficulty = DIFFICULTIES[problem.difficulty];
              return (
                <TableRow
                  key={problem.id}
                  className="cursor-pointer"
                  onClick={() => router.push(href)}
                >
                  {shelfActions && (
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Checkbox
                        checked={selected.has(problem.id)}
                        onCheckedChange={() => toggle(problem.id)}
                        aria-label={`Select ${problem.title}`}
                      />
                    </TableCell>
                  )}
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
