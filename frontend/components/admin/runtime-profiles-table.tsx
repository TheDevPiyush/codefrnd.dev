"use client";

import {
  DEFAULT_RUN_LIMITS,
  LAB_LIMIT_CEILING,
  RUN_POOLS,
  type RunLimits,
  type RunPool,
  type RuntimeProfile,
} from "@codefrnd/shared";
import { PencilSimpleIcon, PlusIcon } from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent, type ReactElement } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch, ApiError } from "@/lib/api";

export const runtimeProfilesQuery = {
  queryKey: ["admin", "runtime-profiles"],
  queryFn: () => apiFetch<RuntimeProfile[]>("/lab/profiles"),
};

type NumericField = Exclude<keyof RunLimits, "pool" | "dailyComputeSeconds">;

const NUMERIC_FIELDS: { field: NumericField; label: string; hint: string }[] = [
  {
    field: "runTimeoutMs",
    label: "CPU time limit (ms)",
    hint: `Stops busy loops. Up to ${LAB_LIMIT_CEILING.runTimeoutMs}`,
  },
  {
    field: "sessionTimeoutMs",
    label: "Session limit (ms)",
    hint: `Wall clock, incl. waiting for input. Up to ${LAB_LIMIT_CEILING.sessionTimeoutMs}`,
  },
  {
    field: "compileTimeoutMs",
    label: "Compile time limit (ms)",
    hint: `Up to ${LAB_LIMIT_CEILING.compileTimeoutMs}`,
  },
  { field: "memoryMb", label: "Memory (MB)", hint: `Up to ${LAB_LIMIT_CEILING.memoryMb}` },
  { field: "runsPerMinute", label: "Runs per minute", hint: "Per user" },
  { field: "maxConcurrentRuns", label: "Runs at once", hint: "Per user" },
  { field: "priority", label: "Queue priority", hint: "1 is served first" },
];

export function RuntimeProfilesTable() {
  const profiles = useQuery(runtimeProfilesQuery);

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <ProfileDialog
          trigger={
            <Button>
              <PlusIcon />
              New profile
            </Button>
          }
        />
      </div>

      <div className="overflow-x-auto rounded-2xl border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Profile</TableHead>
              <TableHead>CPU / session / compile</TableHead>
              <TableHead>Memory</TableHead>
              <TableHead className="hidden md:table-cell">Runs/min · at once</TableHead>
              <TableHead className="hidden md:table-cell">Daily CPU</TableHead>
              <TableHead className="hidden lg:table-cell">Pool</TableHead>
              <TableHead className="hidden lg:table-cell">Users</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {profiles.isPending &&
              Array.from({ length: 3 }, (_, i) => (
                <TableRow key={i}>
                  <TableCell colSpan={8}>
                    <Skeleton className="h-8 w-full" />
                  </TableCell>
                </TableRow>
              ))}
            {profiles.isError && (
              <TableRow>
                <TableCell colSpan={8} className="py-10 text-center text-muted-foreground">
                  Couldn&apos;t load runtime profiles.
                </TableCell>
              </TableRow>
            )}
            {profiles.data?.map((profile) => (
              <TableRow key={profile.id}>
                <TableCell>
                  <div className="flex items-center gap-2 font-medium">
                    {profile.name}
                    {profile.isDefault && <Badge variant="secondary">Default</Badge>}
                  </div>
                  <div className="text-xs text-muted-foreground">{profile.key}</div>
                </TableCell>
                <TableCell>
                  {profile.runTimeoutMs / 1000}s / {profile.sessionTimeoutMs / 1000}s /{" "}
                  {profile.compileTimeoutMs / 1000}s
                </TableCell>
                <TableCell>{profile.memoryMb} MB</TableCell>
                <TableCell className="hidden md:table-cell">
                  {profile.runsPerMinute} · {profile.maxConcurrentRuns}
                </TableCell>
                <TableCell className="hidden md:table-cell">
                  {profile.dailyComputeSeconds === null
                    ? "Unlimited"
                    : `${Math.round(profile.dailyComputeSeconds / 60)} min`}
                </TableCell>
                <TableCell className="hidden lg:table-cell">
                  <Badge variant="outline">{profile.pool}</Badge>
                </TableCell>
                <TableCell className="hidden text-muted-foreground lg:table-cell">
                  {profile.userCount}
                </TableCell>
                <TableCell className="text-right">
                  <ProfileDialog
                    profile={profile}
                    trigger={
                      <Button variant="ghost" size="icon-sm" aria-label={`Edit ${profile.name}`}>
                        <PencilSimpleIcon />
                      </Button>
                    }
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

type FormState = Record<NumericField | "key" | "name" | "dailyComputeMinutes", string> & {
  pool: RunPool;
};

function toForm(profile: RuntimeProfile | undefined): FormState {
  const base = profile ?? { ...DEFAULT_RUN_LIMITS, key: "", name: "" };
  return {
    key: base.key,
    name: base.name,
    runTimeoutMs: String(base.runTimeoutMs),
    sessionTimeoutMs: String(base.sessionTimeoutMs),
    compileTimeoutMs: String(base.compileTimeoutMs),
    memoryMb: String(base.memoryMb),
    runsPerMinute: String(base.runsPerMinute),
    maxConcurrentRuns: String(base.maxConcurrentRuns),
    priority: String(base.priority),
    dailyComputeMinutes:
      base.dailyComputeSeconds === null ? "" : String(Math.round(base.dailyComputeSeconds / 60)),
    pool: base.pool,
  };
}

function ProfileDialog({ profile, trigger }: { profile?: RuntimeProfile; trigger: ReactElement }) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => toForm(profile));
  const set = (field: keyof FormState, value: string) =>
    setForm((current) => ({ ...current, [field]: value }));

  const save = useMutation({
    mutationFn: () => {
      const body = {
        key: form.key.trim(),
        name: form.name.trim(),
        pool: form.pool,
        dailyComputeSeconds: form.dailyComputeMinutes.trim()
          ? Number(form.dailyComputeMinutes) * 60
          : null,
        ...Object.fromEntries(NUMERIC_FIELDS.map(({ field }) => [field, Number(form[field])])),
      };
      return apiFetch<void>(profile ? `/lab/profiles/${profile.id}` : "/lab/profiles", {
        method: profile ? "PATCH" : "POST",
        body: JSON.stringify(body),
      });
    },
    onSuccess: () => {
      toast.success(profile ? "Profile updated" : "Profile created");
      setOpen(false);
      void queryClient.invalidateQueries({ queryKey: runtimeProfilesQuery.queryKey });
    },
  });

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    save.mutate();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) setForm(toForm(profile));
        else save.reset();
      }}
    >
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{profile ? `Edit ${profile.name}` : "New runtime profile"}</DialogTitle>
          <DialogDescription>
            Limits for every run a user on this profile starts. Changes apply within a minute.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="flex flex-col gap-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="profile-name">Name</FieldLabel>
              <Input
                id="profile-name"
                value={form.name}
                maxLength={60}
                onChange={(e) => set("name", e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="profile-key">Key</FieldLabel>
              <Input
                id="profile-key"
                value={form.key}
                maxLength={32}
                placeholder="e.g. pro"
                onChange={(e) => set("key", e.target.value.toLowerCase())}
              />
            </Field>
            {NUMERIC_FIELDS.map(({ field, label, hint }) => (
              <Field key={field}>
                <FieldLabel htmlFor={`profile-${field}`}>{label}</FieldLabel>
                <Input
                  id={`profile-${field}`}
                  type="number"
                  min={1}
                  value={form[field]}
                  onChange={(e) => set(field, e.target.value)}
                />
                <FieldDescription>{hint}</FieldDescription>
              </Field>
            ))}
            <Field>
              <FieldLabel htmlFor="profile-daily">Daily CPU time (minutes)</FieldLabel>
              <Input
                id="profile-daily"
                type="number"
                min={1}
                placeholder="Unlimited"
                value={form.dailyComputeMinutes}
                onChange={(e) => set("dailyComputeMinutes", e.target.value)}
              />
              <FieldDescription>Leave empty for no daily cap</FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Worker pool</FieldLabel>
              <Select
                items={RUN_POOLS.map((pool) => ({ value: pool, label: pool }))}
                value={form.pool}
                onValueChange={(pool) => pool && set("pool", pool)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RUN_POOLS.map((pool) => (
                    <SelectItem key={pool} value={pool}>
                      {pool}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>Heavy runs only go to machines serving that pool</FieldDescription>
            </Field>
          </div>

          {save.error && (
            <FieldError>
              {save.error instanceof ApiError ? save.error.message : "Couldn't save the profile"}
            </FieldError>
          )}
          <DialogFooter>
            <Button
              type="submit"
              disabled={save.isPending || !form.name.trim() || !form.key.trim()}
            >
              {save.isPending && <Spinner />}
              {profile ? "Save changes" : "Create profile"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
