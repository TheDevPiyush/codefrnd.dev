"use client";

import { useState, type ReactNode } from "react";
import { Markdown } from "@/components/markdown";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiError } from "@/lib/api";

// The pieces every content editor (problems, courses, lessons) is built from.

export const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/**
 * Form state that follows the server copy (a save, a status change, validation filling outputs)
 * whenever there are no edits here that would be lost.
 */
export function useSyncedForm<T extends object>(server: T) {
  const serverJson = JSON.stringify(server);
  const [form, setForm] = useState(server);
  const [syncedJson, setSyncedJson] = useState(serverJson);
  if (serverJson !== syncedJson) {
    if (JSON.stringify(form) === syncedJson) setForm(server);
    setSyncedJson(serverJson);
  }
  return {
    form,
    setForm,
    set: (patch: Partial<T>) => setForm((prev) => ({ ...prev, ...patch })),
    dirty: JSON.stringify(form) !== syncedJson,
    discard: () => setForm(server),
  };
}

/** PUT by slug replaces whatever is there, so creating checks first that the slug is free. */
export async function createBySlug<T>(collection: string, slug: string, input: unknown) {
  const taken = await apiFetch(`${collection}/by-slug/${slug}`).then(
    () => true,
    (err: unknown) => {
      if (err instanceof ApiError && err.status === 404) return false;
      throw err;
    },
  );
  if (taken) throw new Error(`The slug "${slug}" is already taken`);
  return apiFetch<T>(`${collection}/by-slug/${slug}`, {
    method: "PUT",
    body: JSON.stringify(input),
  });
}

export function Section({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-2xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="font-heading text-lg font-semibold">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Choice<T extends string>({
  value,
  onChange,
  items,
}: {
  value: T;
  onChange: (value: T) => void;
  items: { value: T; label: string }[];
}) {
  return (
    <Select items={items} value={value} onValueChange={(next) => next && onChange(next)}>
      <SelectTrigger className="w-full">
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

export function MarkdownEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [tab, setTab] = useState<"write" | "preview">("write");
  return (
    <div className="space-y-3">
      <PanelTabs
        value={tab}
        onChange={setTab}
        className="border-b"
        tabs={[
          { value: "write", label: "Write" },
          { value: "preview", label: "Preview" },
        ]}
      />
      {tab === "write" ? (
        <Textarea
          value={value}
          aria-label={label}
          className="min-h-64 font-mono text-sm"
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <div className="min-h-64 rounded-2xl border p-4">
          {value.trim() ? (
            <Markdown>{value}</Markdown>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing to preview.</p>
          )}
        </div>
      )}
    </div>
  );
}

/** Kept in view at the bottom of an editor while there is something to save. */
export function SaveBar({
  creating,
  live,
  pending,
  dirty,
  onDiscard,
}: {
  creating: boolean;
  live: boolean;
  pending: boolean;
  dirty: boolean;
  onDiscard: () => void;
}) {
  if (!dirty && !creating) return null;
  return (
    <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border bg-card/90 p-3 shadow-lg backdrop-blur">
      <p className="mr-auto pl-2 text-sm text-muted-foreground">
        {creating
          ? "It starts as a draft."
          : live
            ? "Unsaved changes. Saving updates what learners see."
            : "Unsaved changes."}
      </p>
      {!creating && (
        <Button type="button" variant="ghost" disabled={pending} onClick={onDiscard}>
          Discard
        </Button>
      )}
      <Button type="submit" disabled={pending || !dirty}>
        {pending && <Spinner />}
        {creating ? "Create draft" : "Save changes"}
      </Button>
    </div>
  );
}
