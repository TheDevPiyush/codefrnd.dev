"use client";

import {
  DIFFICULTIES as DIFFICULTY_ORDER,
  type Difficulty,
  type Page,
  type ProblemListItem,
  type ProblemStatus,
} from "@codefrnd/shared";
import {
  CaretRightIcon,
  CheckCircleIcon,
  CircleHalfIcon,
  CircleIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react";
import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { DIFFICULTIES, TONE_FILL, TONE_TEXT } from "@/components/practice/verdict";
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
import { apiFetch } from "@/lib/api";
import { practiceProgressQuery } from "@/lib/practice";
import { cn } from "@/lib/utils";

type Kind = "puzzle" | "drill";

const KINDS: Record<Kind, { label: string; noun: string; description: string }> = {
  puzzle: {
    label: "Puzzles",
    noun: "puzzles",
    description: "Logic and pattern problems that sharpen how you think in code.",
  },
  drill: {
    label: "Drills",
    noun: "drills",
    description: "Data structures, algorithms and SQL, one problem at a time.",
  },
};

const DIFFICULTY_OPTIONS = [
  { value: "all", label: "Any difficulty" },
  ...DIFFICULTY_ORDER.map((d) => ({ value: d, label: DIFFICULTIES[d].label })),
];
const STATUS_OPTIONS = [
  { value: "all", label: "Any status" },
  { value: "unsolved", label: "Unsolved" },
  { value: "solved", label: "Solved" },
];

const SEARCH_DELAY_MS = 300;

export function PracticeList() {
  const [kind, setKind] = useState<Kind>("puzzle");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setQ(search.trim()), SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [search]);

  const filtered = difficulty !== "all" || status !== "all" || q !== "";
  const problems = useInfiniteQuery({
    queryKey: ["practice", "list", kind, difficulty, status, q],
    initialPageParam: "",
    queryFn: ({ pageParam }) => {
      const params = new URLSearchParams({ kind });
      if (difficulty !== "all") params.set("difficulty", difficulty);
      if (status !== "all") params.set("status", status);
      if (q) params.set("q", q);
      if (pageParam) params.set("cursor", pageParam);
      return apiFetch<Page<ProblemListItem>>(`/problems?${params}`);
    },
    getNextPageParam: (last) => last.nextCursor,
    placeholderData: keepPreviousData,
  });
  const rows = problems.data?.pages.flatMap((page) => page.items) ?? [];

  function clearFilters() {
    setDifficulty("all");
    setStatus("all");
    setSearch("");
    setQ("");
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <header className="space-y-1">
        <h1 className="font-heading text-3xl font-bold tracking-tight">Practice</h1>
        <p className="text-muted-foreground">
          Solve a problem, submit it, and every first solve counts toward your streak.
        </p>
      </header>

      <div className="space-y-2">
        <PanelTabs
          value={kind}
          onChange={setKind}
          className="border-b"
          tabs={(Object.keys(KINDS) as Kind[]).map((value) => ({
            value,
            label: KINDS[value].label,
          }))}
        />
        <p className="text-sm text-muted-foreground">{KINDS[kind].description}</p>
      </div>

      <ProgressCards
        kind={kind}
        selected={difficulty}
        onSelect={(next) => setDifficulty((current) => (current === next ? "all" : next))}
      />

      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${KINDS[kind].noun} by title or tag`}
            className="pl-9"
            aria-label="Search"
          />
        </div>
        <div className="flex gap-2">
          <FilterSelect
            options={DIFFICULTY_OPTIONS}
            value={difficulty}
            onChange={(next) => setDifficulty(next as Difficulty | "all")}
            label="Difficulty"
          />
          <FilterSelect
            options={STATUS_OPTIONS}
            value={status}
            onChange={setStatus}
            label="Status"
          />
        </div>
      </div>

      <div
        className={cn(
          "overflow-hidden rounded-2xl border transition-opacity",
          problems.isPlaceholderData && "opacity-60",
        )}
      >
        {problems.isPending &&
          Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex items-center gap-3 border-b px-4 py-3.5 last:border-0">
              <Skeleton className="size-5 rounded-full" />
              <Skeleton className="h-4 w-56" />
              <Skeleton className="ml-auto h-4 w-14" />
            </div>
          ))}
        {problems.isError && (
          <p className="px-4 py-12 text-center text-muted-foreground">
            Couldn&apos;t load {KINDS[kind].noun}.
          </p>
        )}
        {problems.isSuccess && rows.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-4 py-14 text-center">
            <p className="font-medium">
              {filtered ? "Nothing matches these filters" : `No ${KINDS[kind].noun} yet`}
            </p>
            <p className="text-sm text-muted-foreground">
              {filtered ? "Try a different search or filter." : "New ones are on the way."}
            </p>
            {filtered && (
              <Button variant="outline" size="sm" className="mt-2" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        )}
        <ul className="divide-y">
          {rows.map((problem, i) => (
            <li
              key={problem.slug}
              className="motion-safe:animate-in motion-safe:fill-mode-backwards motion-safe:fade-in"
              style={{ animationDelay: `${Math.min(i, 12) * 25}ms` }}
            >
              <ProblemRow problem={problem} />
            </li>
          ))}
        </ul>
      </div>

      {problems.hasNextPage && (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={() => void problems.fetchNextPage()}
            disabled={problems.isFetchingNextPage}
          >
            {problems.isFetchingNextPage ? "Loading…" : "Load more"}
          </Button>
        </div>
      )}
    </div>
  );
}

function ProgressCards({
  kind,
  selected,
  onSelect,
}: {
  kind: Kind;
  selected: Difficulty | "all";
  onSelect: (difficulty: Difficulty) => void;
}) {
  const progress = useQuery(practiceProgressQuery);

  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3">
      {DIFFICULTY_ORDER.map((difficulty) => {
        const { label, tone } = DIFFICULTIES[difficulty];
        const counts = progress.data?.[kind][difficulty];
        const percent = counts?.total ? (counts.solved / counts.total) * 100 : 0;
        return (
          <button
            key={difficulty}
            type="button"
            onClick={() => onSelect(difficulty)}
            aria-pressed={selected === difficulty}
            className={cn(
              "space-y-3 rounded-2xl border bg-card p-3 text-left transition-colors sm:p-4",
              selected === difficulty ? "border-foreground/30 bg-muted/50" : "hover:bg-muted/40",
            )}
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <span className={cn("text-sm font-medium", TONE_TEXT[tone])}>{label}</span>
              {counts ? (
                <span className="text-xs text-muted-foreground tabular-nums sm:text-sm">
                  <span className="font-semibold text-foreground">{counts.solved}</span> /{" "}
                  {counts.total}
                </span>
              ) : (
                <Skeleton className="h-4 w-10" />
              )}
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-[width] duration-700 ease-out",
                  TONE_FILL[tone],
                )}
                style={{ width: `${percent}%` }}
              />
            </div>
          </button>
        );
      })}
    </div>
  );
}

const STATUS_ICONS: Record<
  ProblemStatus | "none",
  { icon: typeof CircleIcon; className: string; label: string }
> = {
  solved: { icon: CheckCircleIcon, className: "text-success", label: "Solved" },
  attempted: { icon: CircleHalfIcon, className: "text-warning", label: "Attempted" },
  none: { icon: CircleIcon, className: "text-muted-foreground/40", label: "Not started" },
};

function ProblemRow({ problem }: { problem: ProblemListItem }) {
  const status = STATUS_ICONS[problem.status ?? "none"];
  const difficulty = DIFFICULTIES[problem.difficulty];
  return (
    <Link
      href={`/app/practice/${problem.slug}`}
      className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/40"
    >
      <status.icon
        weight={problem.status ? "fill" : "regular"}
        className={cn("size-5 shrink-0", status.className)}
        aria-label={status.label}
      />
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{problem.title}</p>
        {problem.tags.length > 0 && (
          <p className="truncate text-xs text-muted-foreground">{problem.tags.join(" · ")}</p>
        )}
      </div>
      <span className={cn("shrink-0 text-sm font-medium", TONE_TEXT[difficulty.tone])}>
        {difficulty.label}
      </span>
      <CaretRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

function FilterSelect({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <Select items={options} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger aria-label={label} className="flex-1 sm:w-40 sm:flex-none">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
