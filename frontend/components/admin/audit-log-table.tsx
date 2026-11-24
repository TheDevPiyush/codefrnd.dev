"use client";

import type { AuditLogEntry, Page } from "@codefrnd/shared";
import { KeyIcon } from "@phosphor-icons/react";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";

const timeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function describe(entry: AuditLogEntry): string {
  const meta = entry.metadata as Record<string, unknown> | null;
  if (entry.action === "user.role.update" && meta)
    return `Role ${String(meta.from)} → ${String(meta.to)}`;
  return meta ? JSON.stringify(meta) : "";
}

export function AuditLogTable() {
  const log = useInfiniteQuery({
    queryKey: ["admin", "audit-log"],
    initialPageParam: "",
    queryFn: ({ pageParam }) =>
      apiFetch<Page<AuditLogEntry>>(`/admin/audit-log${pageParam ? `?cursor=${pageParam}` : ""}`),
    getNextPageParam: (last) => last.nextCursor,
  });
  const rows = log.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>When</TableHead>
              <TableHead>Who</TableHead>
              <TableHead>Action</TableHead>
              <TableHead className="hidden md:table-cell">Target</TableHead>
              <TableHead>Details</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {log.isPending &&
              Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-6 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {log.isSuccess && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Nothing logged yet.
                </TableCell>
              </TableRow>
            )}
            {rows.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {timeFormat.format(new Date(entry.createdAt))}
                </TableCell>
                <TableCell>
                  {entry.integration ? (
                    <span className="flex items-center gap-1.5">
                      <KeyIcon className="size-3.5 text-muted-foreground" />
                      {entry.integration.name}
                    </span>
                  ) : entry.actor ? (
                    `@${entry.actor.username}`
                  ) : (
                    "Deleted user"
                  )}
                </TableCell>
                <TableCell className="font-mono text-xs">{entry.action}</TableCell>
                <TableCell className="hidden font-mono text-xs text-muted-foreground md:table-cell">
                  {entry.targetType}
                  {entry.targetId ? `:${entry.targetId.slice(0, 8)}` : ""}
                </TableCell>
                <TableCell className="text-muted-foreground">{describe(entry)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {log.hasNextPage && (
        <Button
          variant="outline"
          onClick={() => void log.fetchNextPage()}
          disabled={log.isFetchingNextPage}
        >
          {log.isFetchingNextPage ? "Loading…" : "Load more"}
        </Button>
      )}
    </div>
  );
}
