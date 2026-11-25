"use client";

import {
  can,
  CONTENT_SOURCES,
  PROBLEM_KINDS,
  type ContentProblemSummary,
  type ContentStatus,
  type Page,
} from "@codefrnd/shared";
import { MagnifyingGlassIcon, PlusIcon } from "@phosphor-icons/react";
import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AuthorLabel, StatusBadge, ValidationBadge } from "@/components/admin/content-badges";
import { useAuth } from "@/components/auth/auth-provider";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { DIFFICULTIES, KIND_LABELS, TONE_TEXT } from "@/components/practice/verdict";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";

type Shelf = "review" | "published" | "archived" | "trash";

const SHELVES: { value: Shelf; label: string; status?: ContentStatus }[] = [
  { value: "review", label: "Review queue", status: "draft" },
  { value: "published", label: "Published", status: "published" },
  { value: "archived", label: "Archived", status: "archived" },
  { value: "trash", label: "Trash" },
];
const EMPTY: Record<Shelf, string> = {
  review: "Nothing waiting for review.",
  published: "No published problems match.",
  archived: "No archived problems match.",
  trash: "The trash is empty.",
};
const ALL = "all";
const KIND_ITEMS = [
  { value: ALL, label: "All kinds" },
  ...PROBLEM_KINDS.map((kind) => ({ value: kind, label: KIND_LABELS[kind] })),
];
const SOURCE_ITEMS = [
  { value: ALL, label: "Any source" },
  ...CONTENT_SOURCES.map((source) => ({
    value: source,
    label: source === "manual" ? "Written by staff" : "From an integration",
  })),
];
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

export function ProblemsTable() {
  const router = useRouter();
  const { role } = useAuth();
  const [shelf, setShelf] = useState<Shelf>("review");
  const [kind, setKind] = useState(ALL);
  const [source, setSource] = useState(ALL);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const problems = useInfiniteQuery({
    queryKey: ["content", "problems", shelf, kind, source, query],
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams();
      const status = SHELVES.find((s) => s.value === shelf)?.status;
      if (status) params.set("status", status);
      if (shelf === "trash") params.set("deleted", "true");
      if (kind !== ALL) params.set("kind", kind);
      if (source !== ALL) params.set("source", source);
      if (query) params.set("q", query);
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<ContentProblemSummary>>(`/content/problems?${params}`);
    },
    getNextPageParam: (last) => last.nextCursor,
  });
  const rows = problems.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b">
        <PanelTabs value={shelf} onChange={setShelf} tabs={SHELVES} />
        {can(role, "content:draft") && (
          <Button
            size="sm"
            className="mb-2"
            nativeButton={false}
            render={<Link href="/app/admin/problems/new" />}
          >
            <PlusIcon weight="bold" />
            New problem
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title or slug"
            className="pl-9"
          />
        </div>
        <FilterSelect items={KIND_ITEMS} value={kind} onChange={setKind} />
        <FilterSelect items={SOURCE_ITEMS} value={source} onChange={setSource} />
      </div>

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
            {problems.isPending &&
              Array.from({ length: 5 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={5}>
                    <Skeleton className="h-9 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {problems.isError && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  Couldn&apos;t load problems.
                </TableCell>
              </TableRow>
            )}
            {problems.isSuccess && rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="py-10 text-center text-muted-foreground">
                  {EMPTY[shelf]}
                </TableCell>
              </TableRow>
            )}
            {rows.map((problem) => {
              const href = `/app/admin/problems/${problem.id}`;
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
                      <span className={TONE_TEXT[DIFFICULTIES[problem.difficulty].tone]}>
                        {DIFFICULTIES[problem.difficulty].label}
                      </span>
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
                    {dateFormat.format(new Date(problem.updatedAt))}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {problems.hasNextPage && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => void problems.fetchNextPage()}
            disabled={problems.isFetchingNextPage}
          >
            Load more
          </Button>
        </div>
      )}
    </div>
  );
}

function FilterSelect({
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
