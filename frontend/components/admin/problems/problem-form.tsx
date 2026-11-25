"use client";

import {
  DIFFICULTIES,
  LANGUAGE_IDS,
  LANGUAGES,
  OUTPUT_COMPARES,
  PROBLEM_KINDS,
  type ContentProblem,
  type LanguageId,
  type OutputCompare,
  type ProblemInput,
} from "@codefrnd/shared";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, TrashIcon, XIcon } from "@phosphor-icons/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { CodeEditor } from "@/components/ide/code-editor";
import { LanguageIcon } from "@/components/language-icon";
import { Markdown } from "@/components/markdown";
import { PanelTabs } from "@/components/practice/panel-tabs";
import { DIFFICULTIES as DIFFICULTY_LABELS, KIND_LABELS } from "@/components/practice/verdict";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiError } from "@/lib/api";
import { contentErrorMessage, contentProblemQuery } from "@/lib/content";
import { cn } from "@/lib/utils";

type Language = ProblemInput["languages"][number];

/** The form's own shape: text fields stay text until saved, so typing is never fought. */
interface FormState {
  slug: string;
  title: string;
  kind: ProblemInput["kind"];
  difficulty: ProblemInput["difficulty"];
  statement: string;
  tags: string;
  hints: string[];
  compare: OutputCompare;
  timeLimitMs: string;
  memoryMb: string;
  setupSql: string;
  languages: Language[];
  tests: { input: string; expected: string; sample: boolean; explanation: string }[];
}

const COMPARE_LABELS: Record<OutputCompare, string> = {
  exact: "Exact lines",
  tokens: "Tokens (any whitespace)",
  rows_ordered: "SQL rows, in order",
  rows_unordered: "SQL rows, any order",
};

function newLanguage(language: LanguageId): Language {
  const { entryFile, template } = LANGUAGES[language];
  return {
    language,
    entryPath: entryFile,
    starterFiles: [{ path: entryFile, content: template }],
    solutionFiles: [{ path: entryFile, content: "" }],
  };
}

function toForm(problem: ContentProblem | null): FormState {
  const input = problem?.input;
  return {
    slug: problem?.slug ?? "",
    title: input?.title ?? "",
    kind: input?.kind ?? "puzzle",
    difficulty: input?.difficulty ?? "easy",
    statement: input?.statement ?? "",
    tags: input?.tags?.join(", ") ?? "",
    hints: input?.hints ?? [],
    compare: input?.compare ?? "exact",
    timeLimitMs: input?.timeLimitMs?.toString() ?? "",
    memoryMb: input?.memoryMb?.toString() ?? "",
    setupSql: input?.setupSql ?? "",
    languages: input?.languages ?? [newLanguage("python")],
    tests: (input?.tests ?? [{ input: "", sample: true }]).map((test) => ({
      input: test.input,
      expected: test.expected ?? "",
      sample: test.sample ?? false,
      explanation: test.explanation ?? "",
    })),
  };
}

function toInput(form: FormState): ProblemInput {
  const optionalNumber = (text: string) => (text.trim() ? Number(text) : null);
  return {
    kind: form.kind,
    title: form.title,
    difficulty: form.difficulty,
    statement: form.statement,
    tags: form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    hints: form.hints.filter((hint) => hint.trim()),
    compare: form.compare,
    timeLimitMs: optionalNumber(form.timeLimitMs),
    memoryMb: optionalNumber(form.memoryMb),
    setupSql: form.setupSql.trim() ? form.setupSql : null,
    languages: form.languages,
    tests: form.tests.map((test) => ({
      input: test.input,
      // Left empty, validation fills it from the reference solution.
      ...(test.expected !== "" && { expected: test.expected }),
      sample: test.sample,
      ...(test.sample && test.explanation.trim() && { explanation: test.explanation }),
    })),
  };
}

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

/** Creates a problem (`problem` null) or edits one. Saving always revalidates what changed. */
export function ProblemForm({
  problem,
  readOnly = false,
}: {
  problem: ContentProblem | null;
  readOnly?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const serverJson = JSON.stringify(toForm(problem));
  const [form, setForm] = useState(() => toForm(problem));
  const [syncedJson, setSyncedJson] = useState(serverJson);
  const [slugEdited, setSlugEdited] = useState(problem !== null);

  // The server copy changed (a save, a status change, validation filling outputs): follow it,
  // unless there are edits here that would be lost.
  if (serverJson !== syncedJson) {
    if (JSON.stringify(form) === syncedJson) setForm(toForm(problem));
    setSyncedJson(serverJson);
  }
  const dirty = JSON.stringify(form) !== syncedJson;
  const set = (patch: Partial<FormState>) => setForm((prev) => ({ ...prev, ...patch }));

  const save = useMutation({
    mutationFn: async () => {
      const input = toInput(form);
      if (problem) {
        return apiFetch<ContentProblem>(`/content/problems/${problem.id}`, {
          method: "PATCH",
          body: JSON.stringify({ ...input, slug: form.slug }),
        });
      }
      // PUT by slug replaces what is there, so a new problem must not take an existing slug.
      const taken = await apiFetch(`/content/problems/by-slug/${form.slug}`).then(
        () => true,
        (err: unknown) => {
          if (err instanceof ApiError && err.status === 404) return false;
          throw err;
        },
      );
      if (taken) throw new Error(`The slug "${form.slug}" is already used by another problem`);
      return apiFetch<ContentProblem>(`/content/problems/by-slug/${form.slug}`, {
        method: "PUT",
        body: JSON.stringify(input),
      });
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(contentProblemQuery(saved.id).queryKey, saved);
      void queryClient.invalidateQueries({ queryKey: ["content"] });
      if (problem) {
        setForm(toForm(saved));
        toast.success(saved.validation === "pending" ? "Saved. Validating…" : "Saved");
      } else {
        toast.success("Draft created. Validating…");
        router.replace(`/app/admin/problems/${saved.id}`);
      }
    },
    onError: (err) => toast.error(contentErrorMessage(err, err.message || "Couldn't save")),
  });

  const usesSql = form.languages.some((l) => l.language === "sql");

  return (
    <form
      className="space-y-6 pb-24"
      onSubmit={(e) => {
        e.preventDefault();
        if (dirty && !readOnly) save.mutate();
      }}
    >
      <fieldset disabled={readOnly} className="min-w-0 space-y-6">
        <Section title="Basics">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="problem-title">Title</FieldLabel>
              <Input
                id="problem-title"
                value={form.title}
                maxLength={120}
                onChange={(e) =>
                  set({
                    title: e.target.value,
                    ...(!slugEdited && { slug: slugify(e.target.value) }),
                  })
                }
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="problem-slug">Slug</FieldLabel>
              <Input
                id="problem-slug"
                value={form.slug}
                className="font-mono"
                maxLength={80}
                onChange={(e) => {
                  setSlugEdited(true);
                  set({ slug: e.target.value });
                }}
              />
              <FieldDescription>Its address: /app/practice/{form.slug || "…"}</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="problem-tags">Tags</FieldLabel>
              <Input
                id="problem-tags"
                value={form.tags}
                placeholder="loops, patterns"
                onChange={(e) => set({ tags: e.target.value })}
              />
              <FieldDescription>Separated by commas.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel>Kind</FieldLabel>
              <Choice
                value={form.kind}
                onChange={(kind) => set({ kind })}
                items={PROBLEM_KINDS.map((kind) => ({ value: kind, label: KIND_LABELS[kind] }))}
              />
            </Field>
            <Field>
              <FieldLabel>Difficulty</FieldLabel>
              <Choice
                value={form.difficulty}
                onChange={(difficulty) => set({ difficulty })}
                items={DIFFICULTIES.map((d) => ({ value: d, label: DIFFICULTY_LABELS[d].label }))}
              />
            </Field>
          </div>
        </Section>

        <Section title="Statement" description="Markdown. Raw HTML isn't rendered.">
          <StatementEditor value={form.statement} onChange={(statement) => set({ statement })} />
        </Section>

        <Section
          title="Hints"
          description="Revealed one at a time, gentlest first."
          action={
            form.hints.length < 5 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => set({ hints: [...form.hints, ""] })}
              >
                <PlusIcon />
                Add hint
              </Button>
            )
          }
        >
          {form.hints.length === 0 ? (
            <p className="text-sm text-muted-foreground">No hints.</p>
          ) : (
            <ol className="space-y-3">
              {form.hints.map((hint, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-3 w-5 shrink-0 text-sm text-muted-foreground tabular-nums">
                    {i + 1}.
                  </span>
                  <Textarea
                    value={hint}
                    aria-label={`Hint ${i + 1}`}
                    onChange={(e) =>
                      set({ hints: form.hints.map((h, j) => (j === i ? e.target.value : h)) })
                    }
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    className="mt-1.5"
                    aria-label={`Remove hint ${i + 1}`}
                    onClick={() => set({ hints: form.hints.filter((_, j) => j !== i) })}
                  >
                    <XIcon />
                  </Button>
                </li>
              ))}
            </ol>
          )}
        </Section>

        <Section
          title="Code"
          description="What learners start with, and a correct solution. Validation runs every solution on every test; learners never see them."
        >
          <LanguagesEditor
            slug={form.slug || "new"}
            languages={form.languages}
            onChange={(languages) => set({ languages })}
          />
        </Section>

        <Section
          title="Tests"
          description="Samples are shown as examples; the rest are hidden. Leave an expected output empty to have validation fill it from the solution."
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={form.tests.every((t) => t.expected === "")}
              onClick={() => set({ tests: form.tests.map((t) => ({ ...t, expected: "" })) })}
            >
              Clear expected outputs
            </Button>
          }
        >
          <TestsEditor tests={form.tests} onChange={(tests) => set({ tests })} />
        </Section>

        <Section title="Grading">
          <div className="grid gap-5 sm:grid-cols-3">
            <Field>
              <FieldLabel>Compare output</FieldLabel>
              <Choice
                value={form.compare}
                onChange={(compare) => set({ compare })}
                items={OUTPUT_COMPARES.map((c) => ({ value: c, label: COMPARE_LABELS[c] }))}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="problem-time">Time limit per test (ms)</FieldLabel>
              <Input
                id="problem-time"
                inputMode="numeric"
                placeholder="Default (2000)"
                value={form.timeLimitMs}
                onChange={(e) => set({ timeLimitMs: e.target.value.replace(/\D/g, "") })}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="problem-memory">Memory (MB)</FieldLabel>
              <Input
                id="problem-memory"
                inputMode="numeric"
                placeholder="Default"
                value={form.memoryMb}
                onChange={(e) => set({ memoryMb: e.target.value.replace(/\D/g, "") })}
              />
            </Field>
            {(usesSql || form.setupSql) && (
              <Field className="sm:col-span-3">
                <FieldLabel htmlFor="problem-setup-sql">Setup SQL</FieldLabel>
                <Textarea
                  id="problem-setup-sql"
                  value={form.setupSql}
                  className="min-h-32 font-mono text-sm"
                  placeholder="CREATE TABLE … ; INSERT INTO …"
                  onChange={(e) => set({ setupSql: e.target.value })}
                />
                <FieldDescription>
                  Schema and data, run before each test&apos;s own statements.
                </FieldDescription>
              </Field>
            )}
          </div>
        </Section>
      </fieldset>

      {!readOnly && (dirty || !problem) && (
        <div className="sticky bottom-4 z-10 flex flex-wrap items-center justify-end gap-3 rounded-2xl border bg-card/90 p-3 shadow-lg backdrop-blur">
          <p className="mr-auto pl-2 text-sm text-muted-foreground">
            {problem?.status === "published"
              ? "Unsaved changes. Saving updates the live problem."
              : problem
                ? "Unsaved changes."
                : "A new problem starts as a draft."}
          </p>
          {problem && (
            <Button
              type="button"
              variant="ghost"
              disabled={save.isPending}
              onClick={() => setForm(toForm(problem))}
            >
              Discard
            </Button>
          )}
          <Button type="submit" disabled={save.isPending || !dirty}>
            {save.isPending && <Spinner />}
            {problem ? "Save changes" : "Create draft"}
          </Button>
        </div>
      )}
    </form>
  );
}

function Section({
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

function Choice<T extends string>({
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

function StatementEditor({
  value,
  onChange,
}: {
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
          aria-label="Statement"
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

/** Edits each language's entry file; any other files a language has are kept as they are. */
function LanguagesEditor({
  slug,
  languages,
  onChange,
}: {
  slug: string;
  languages: Language[];
  onChange: (languages: Language[]) => void;
}) {
  const [active, setActive] = useState<LanguageId>(languages[0]?.language ?? "python");
  const current = languages.find((l) => l.language === active) ?? languages[0];
  const available = LANGUAGE_IDS.filter((id) => !languages.some((l) => l.language === id));

  const update = (next: Language) =>
    onChange(languages.map((l) => (l.language === next.language ? next : l)));
  const entryOf = (files: Language["starterFiles"], entryPath: string) =>
    files.find((f) => f.path === entryPath)?.content ?? "";
  const withEntry = (files: Language["starterFiles"], entryPath: string, content: string) =>
    files.some((f) => f.path === entryPath)
      ? files.map((f) => (f.path === entryPath ? { ...f, content } : f))
      : [...files, { path: entryPath, content }];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {languages.map((l) => (
          <Button
            key={l.language}
            type="button"
            size="sm"
            variant={l.language === current?.language ? "secondary" : "ghost"}
            onClick={() => setActive(l.language)}
          >
            <LanguageIcon language={l.language} className="size-4" />
            {LANGUAGES[l.language].label}
          </Button>
        ))}
        {available.length > 0 && (
          <Select
            items={available.map((id) => ({ value: id, label: LANGUAGES[id].label }))}
            value={null}
            onValueChange={(id) => {
              if (!id) return;
              onChange([...languages, newLanguage(id)]);
              setActive(id);
            }}
          >
            <SelectTrigger size="sm" className="border-dashed">
              <PlusIcon />
              <SelectValue placeholder="Add language" />
            </SelectTrigger>
            <SelectContent>
              {available.map((id) => (
                <SelectItem key={id} value={id}>
                  <LanguageIcon language={id} className="size-4" />
                  {LANGUAGES[id].label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      {current && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <Field className="w-56">
              <FieldLabel htmlFor="problem-entry">Entry file</FieldLabel>
              <Input
                id="problem-entry"
                className="font-mono"
                value={current.entryPath}
                onChange={(e) => {
                  const entryPath = e.target.value;
                  const rename = (files: Language["starterFiles"]) =>
                    files.map((f) =>
                      f.path === current.entryPath ? { ...f, path: entryPath } : f,
                    );
                  update({
                    ...current,
                    entryPath,
                    starterFiles: rename(current.starterFiles),
                    solutionFiles: rename(current.solutionFiles),
                  });
                }}
              />
            </Field>
            {languages.length > 1 && (
              <Button
                type="button"
                variant="ghost"
                className="text-destructive"
                onClick={() => {
                  const rest = languages.filter((l) => l.language !== current.language);
                  onChange(rest);
                  setActive(rest[0]?.language ?? "python");
                }}
              >
                <TrashIcon />
                Remove {LANGUAGES[current.language].label}
              </Button>
            )}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            {(["starterFiles", "solutionFiles"] as const).map((key) => {
              const others = current[key].filter((f) => f.path !== current.entryPath);
              return (
                <div key={key} className="min-w-0 space-y-1.5">
                  <p className="text-sm font-medium">
                    {key === "starterFiles" ? "Starter code" : "Reference solution"}
                  </p>
                  <div className="h-72 overflow-hidden rounded-xl border">
                    <CodeEditor
                      path={`admin/${slug}/${current.language}/${key}/${current.entryPath}`}
                      value={entryOf(current[key], current.entryPath)}
                      onChange={(content) =>
                        update({
                          ...current,
                          [key]: withEntry(current[key], current.entryPath, content),
                        })
                      }
                    />
                  </div>
                  {others.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Also has {others.map((f) => f.path).join(", ")} (kept as is).
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function TestsEditor({
  tests,
  onChange,
}: {
  tests: FormState["tests"];
  onChange: (tests: FormState["tests"]) => void;
}) {
  const update = (i: number, patch: Partial<FormState["tests"][number]>) =>
    onChange(tests.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  const move = (i: number, by: number) => {
    const next = [...tests];
    const [test] = next.splice(i, 1);
    if (test) next.splice(i + by, 0, test);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {tests.map((test, i) => (
        <div
          key={i}
          className={cn("space-y-3 rounded-xl border p-4", test.sample && "bg-muted/40")}
        >
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-medium">Test {i + 1}</p>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
              <Switch
                size="sm"
                checked={test.sample}
                onCheckedChange={(sample) => update(i, { sample })}
              />
              Sample
            </label>
            <div className="ml-auto flex items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Move test ${i + 1} up`}
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                <ArrowUpIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Move test ${i + 1} down`}
                disabled={i === tests.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDownIcon />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove test ${i + 1}`}
                disabled={tests.length === 1}
                onClick={() => onChange(tests.filter((_, j) => j !== i))}
              >
                <TrashIcon />
              </Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field>
              <FieldLabel>Input</FieldLabel>
              <Textarea
                value={test.input}
                className="min-h-20 font-mono text-sm"
                onChange={(e) => update(i, { input: e.target.value })}
              />
            </Field>
            <Field>
              <FieldLabel>Expected output</FieldLabel>
              <Textarea
                value={test.expected}
                placeholder="Filled by validation"
                className="min-h-20 font-mono text-sm"
                onChange={(e) => update(i, { expected: e.target.value })}
              />
            </Field>
          </div>
          {test.sample && (
            <Field>
              <FieldLabel>Explanation</FieldLabel>
              <Input
                value={test.explanation}
                placeholder="Optional: why this is the output"
                onChange={(e) => update(i, { explanation: e.target.value })}
              />
            </Field>
          )}
        </div>
      ))}
      {tests.length < 50 && (
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            onChange([...tests, { input: "", expected: "", sample: false, explanation: "" }])
          }
        >
          <PlusIcon />
          Add test
        </Button>
      )}
    </div>
  );
}
