"use client";

import { can, CONTENT_SOURCES, type ContentStatus, type Page } from "@codefrnd/shared";
import { MagnifyingGlassIcon, PlusIcon } from "@phosphor-icons/react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/auth/auth-provider";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { TableCell, TableRow } from "@/components/ui/table";
import { apiFetch } from "@/lib/api";

// The lists of authored content (problems, courses): shelves by status, search, filters, pages.

export type Shelf = "review" | "published" | "archived" | "trash";

const SHELVES: { value: Shelf; label: string; status?: ContentStatus }[] = [
  { value: "review", label: "Review queue", status: "draft" },
  { value: "published", label: "Published", status: "published" },
  { value: "archived", label: "Archived", status: "archived" },
  { value: "trash", label: "Trash" },
];
export const ALL = "all";
const SOURCE_ITEMS = [
  { value: ALL, label: "Any source" },
  ...CONTENT_SOURCES.map((source) => ({
    value: source,
    label: source === "manual" ? "Written by staff" : "From an integration",
  })),
];
export const dateTimeFormat = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
  timeStyle: "short",
});

/**
 * `collection` is the API path, e.g. /content/problems; `filters` are extra query params;
 * `firstShelf` is the tab it opens on, shown first.
 */
export function useContentList<T>(
  collection: string,
  filters: Record<string, string> = {},
  firstShelf: Shelf = "review",
) {
  const [shelf, setShelf] = useState<Shelf>(firstShelf);
  // The shelf a list opens on is also its first tab.
  const shelves = [...SHELVES].sort(
    (a, b) => +(b.value === firstShelf) - +(a.value === firstShelf),
  );
  const [source, setSource] = useState(ALL);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const list = useInfiniteQuery({
    queryKey: ["content", collection, shelf, source, query, filters],
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams(
        Object.entries(filters).filter(([, value]) => value !== ALL),
      );
      const status = SHELVES.find((s) => s.value === shelf)?.status;
      if (status) params.set("status", status);
      if (shelf === "trash") params.set("deleted", "true");
      if (source !== ALL) params.set("source", source);
      if (query) params.set("q", query);
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<T>>(`${collection}?${params}`);
    },
    getNextPageParam: (last) => last.nextCursor,
  });

  return {
    shelves,
    shelf,
    setShelf,
    source,
    setSource,
    search,
    setSearch,
    /** The search, once typing pauses. */
    query,
    list,
    rows: list.data?.pages.flatMap((page) => page.items) ?? [],
  };
}

type ContentList = ReturnType<typeof useContentList>;

/** Shelf tabs, the New button, search and filters (`filters` adds selects of its own). */
export function ContentListControls({
  state,
  newHref,
  newLabel,
  searchPlaceholder,
  filters,
  actions,
}: {
  state: ContentList;
  newHref: string;
  newLabel: string;
  searchPlaceholder: string;
  filters?: ReactNode;
  /** More buttons beside New, for staff who can draft. */
  actions?: ReactNode;
}) {
  const { role } = useAuth();
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3 border-b">
        <PanelTabs value={state.shelf} onChange={state.setShelf} tabs={state.shelves} />
        {can(role, "content:draft") && (
          <div className="mb-2 flex flex-wrap gap-2">
            {actions}
            <Button size="sm" nativeButton={false} render={<Link href={newHref} />}>
              <PlusIcon weight="bold" />
              {newLabel}
            </Button>
          </div>
        )}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={state.search}
            onChange={(e) => state.setSearch(e.target.value)}
            placeholder={searchPlaceholder}
            className="pl-9"
          />
        </div>
        {filters}
        <FilterSelect items={SOURCE_ITEMS} value={state.source} onChange={state.setSource} />
      </div>
    </>
  );
}

export function FilterSelect({
  items,
  value,
  onChange,
}: {
  items: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Select items={items} value={value} onValueChange={(next) => onChange(next ?? ALL)}>
      <SelectTrigger className="sm:w-48">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** The table's loading, error and empty rows. `noun` is plural, e.g. "problems". */
export function ListStatusRows({
  state,
  columns,
  noun,
}: {
  state: ContentList;
  columns: number;
  noun: string;
}) {
  const { list, rows, shelf } = state;
  const message = list.isError
    ? `Couldn't load ${noun}.`
    : list.isSuccess && rows.length === 0
      ? {
          review: "Nothing waiting for review.",
          published: `No published ${noun} match.`,
          archived: `No archived ${noun} match.`,
          trash: "The trash is empty.",
        }[shelf]
      : null;

  if (list.isPending) {
    return Array.from({ length: 5 }, (_, i) => (
      <TableRow key={i}>
        <TableCell colSpan={columns}>
          <Skeleton className="h-9 w-full" />
        </TableCell>
      </TableRow>
    ));
  }
  return message ? (
    <TableRow>
      <TableCell colSpan={columns} className="py-10 text-center text-muted-foreground">
        {message}
      </TableCell>
    </TableRow>
  ) : null;
}

export function LoadMore({ state }: { state: ContentList }) {
  if (!state.list.hasNextPage) return null;
  return (
    <div className="flex justify-center">
      <Button
        variant="outline"
        onClick={() => void state.list.fetchNextPage()}
        disabled={state.list.isFetchingNextPage}
      >
        Load more
      </Button>
    </div>
  );
}
