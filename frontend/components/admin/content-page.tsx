"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { ArrowLeftIcon } from "@phosphor-icons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/admin/content-badges";
import type { ContentStatus } from "@codefrnd/shared";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={href} />}>
      <ArrowLeftIcon />
      {label}
    </Button>
  );
}

/** Loading and failure for an editor page; renders `children` once the item is there. */
export function ContentPage<T>({
  query,
  back,
  noun,
  children,
}: {
  query: UseQueryResult<T>;
  back: { href: string; label: string };
  noun: string;
  children: (item: T) => ReactNode;
}) {
  if (query.isPending) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-10 w-96" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }
  if (query.isError) {
    return (
      <div className="mx-auto max-w-5xl space-y-4">
        <BackLink {...back} />
        <p className="py-12 text-center text-muted-foreground">
          {query.error instanceof ApiError && query.error.status === 404
            ? `This ${noun} doesn't exist.`
            : `Couldn't load this ${noun}.`}
        </p>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <BackLink {...back} />
      {children(query.data)}
    </div>
  );
}

/** Title, a line of facts and badges, and the item's actions; with the trash notice under it. */
export function ContentHeader({
  title,
  item,
  meta,
  actions,
}: {
  title: string;
  item: { status: ContentStatus; deletedAt: string | null };
  meta: ReactNode;
  actions: ReactNode;
}) {
  const deleted = item.deletedAt !== null;
  return (
    <>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight">{title}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted-foreground">
            {meta}
            <StatusBadge status={item.status} deleted={deleted} />
          </div>
        </div>
        {actions}
      </header>
      {deleted && (
        <p className="rounded-2xl bg-destructive/10 p-4 text-sm text-destructive">
          This is in the trash: learners can&apos;t see it and it can&apos;t be edited. Restore it
          to work on it again.
        </p>
      )}
    </>
  );
}
