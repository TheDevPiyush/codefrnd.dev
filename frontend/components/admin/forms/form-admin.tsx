"use client";

import {
  DEFAULT_SUCCESS_MESSAGE,
  FORM_FIELD_TYPES,
  FORM_STATUSES,
  FormInputSchema,
  isChoiceField,
  type AdminForm,
  type FormField,
  type FormFieldType,
  type FormStatus,
} from "@codefrnd/shared";
import {
  ArrowSquareOutIcon,
  CopySimpleIcon,
  DotsSixVerticalIcon,
  EyeIcon,
  PlusIcon,
  TrashIcon,
  XIcon,
} from "@phosphor-icons/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState, type KeyboardEvent } from "react";
import { toast } from "sonner";
import { Choice, Section, SaveBar, useSyncedForm } from "@/components/admin/form-parts";
import { FormResponses } from "@/components/admin/forms/form-responses";
import {
  CopyLinkButton,
  FORMS_KEY,
  formName,
  FormStatusBadge,
  formUrl,
} from "@/components/admin/forms/forms-list";
import { FormRenderer } from "@/components/forms/public-form";
import { PanelTabs } from "@/components/practice/panel-tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useRouter } from "@/components/route-progress";

export const FIELD_TYPE_LABELS: Record<FormFieldType, string> = {
  short_text: "Short answer",
  long_text: "Paragraph",
  email: "Email",
  number: "Number",
  phone: "Phone number",
  url: "Link",
  date: "Date",
  radio: "One choice (radio)",
  checkbox: "Several choices (checkboxes)",
};

const STATUS_LABELS: Record<FormStatus, string> = {
  draft: "Draft: only you can see it",
  open: "Open: taking responses",
  closed: "Closed: the link says it's closed",
};

type Tab = "questions" | "responses" | "settings";

const errorMessage = (err: unknown) =>
  err instanceof ApiError || err instanceof Error ? err.message : "Something went wrong";

const newField = (type: FormFieldType): FormField => ({
  id: crypto.randomUUID(),
  type,
  label: "",
  required: false,
  ...(isChoiceField(type) && { options: ["Option 1", "Option 2"] }),
});

export function FormAdmin({ id, initialTab }: { id: string; initialTab?: Tab }) {
  const form = useQuery({
    queryKey: [...FORMS_KEY, id],
    queryFn: () => apiFetch<AdminForm>(`/admin/forms/${id}`),
  });
  if (form.isPending) return <Skeleton className="mx-auto h-96 max-w-4xl rounded-2xl" />;
  if (form.isError) {
    return <p className="py-10 text-center text-muted-foreground">Couldn&apos;t load this form.</p>;
  }
  return <FormEditor key={form.data.id} form={form.data} initialTab={initialTab} />;
}

function FormEditor({ form, initialTab }: { form: AdminForm; initialTab?: Tab }) {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<Tab>(initialTab ?? "questions");
  const [previewing, setPreviewing] = useState(false);
  const draft = useSyncedForm({
    title: form.title,
    slug: form.slug,
    description: form.description,
    status: form.status,
    successMessage: form.successMessage,
    fields: form.fields,
  });
  const { form: values, set, dirty, discard } = draft;

  const save = useMutation({
    mutationFn: (status: FormStatus) => {
      const parsed = FormInputSchema.safeParse({ ...values, status });
      if (!parsed.success) {
        const issue = parsed.error.issues[0];
        const question =
          issue?.path[0] === "fields" && typeof issue.path[1] === "number"
            ? `Question ${issue.path[1] + 1}: `
            : "";
        throw new Error(`${question}${issue?.message ?? "Check the form"}`);
      }
      return apiFetch<AdminForm>(`/admin/forms/${form.id}`, {
        method: "PUT",
        body: JSON.stringify(parsed.data),
      });
    },
    onSuccess: (saved) => {
      toast.success("Form saved");
      queryClient.setQueryData([...FORMS_KEY, form.id], saved);
      void queryClient.invalidateQueries({ queryKey: FORMS_KEY, exact: true });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <Link href="/app/admin/forms" className="text-sm text-muted-foreground hover:underline">
            Forms
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-2xl font-bold tracking-tight">{formName(form)}</h1>
            <FormStatusBadge status={form.status} />
          </div>
          <div className="flex items-center gap-1 text-sm text-muted-foreground">
            <span className="truncate">{formUrl(form.slug)}</span>
            {form.status !== "draft" && (
              <>
                <CopyLinkButton slug={form.slug} />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Open the form in a new tab"
                  render={<a href={`/forms/${form.slug}`} target="_blank" rel="noreferrer" />}
                >
                  <ArrowSquareOutIcon />
                </Button>
              </>
            )}
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setPreviewing(true)}>
            <EyeIcon />
            Preview
          </Button>
          {form.status !== "open" && (
            <Button disabled={save.isPending} onClick={() => save.mutate("open")}>
              {dirty ? "Save and open" : "Open form"}
            </Button>
          )}
        </div>
      </div>

      <PanelTabs
        value={tab}
        onChange={setTab}
        className="border-b"
        tabs={[
          { value: "questions", label: `Questions (${values.fields.length})` },
          {
            value: "responses",
            label: (
              <>
                Responses ({form.submissions}){form.unread > 0 && <Badge>{form.unread} new</Badge>}
              </>
            ),
          },
          { value: "settings", label: "Settings" },
        ]}
      />

      {tab === "responses" ? (
        <FormResponses form={form} />
      ) : (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            save.mutate(values.status);
          }}
        >
          {tab === "questions" ? (
            <>
              <Section
                title="Header"
                description="Both optional. Shown above the questions: what the form is for, an offer, a note."
              >
                <Field>
                  <FieldLabel htmlFor="form-title">Title</FieldLabel>
                  <Input
                    id="form-title"
                    maxLength={200}
                    placeholder="Cohort 3: are you in?"
                    value={values.title}
                    onChange={(e) => set({ title: e.target.value })}
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="form-description">Description</FieldLabel>
                  <Textarea
                    id="form-description"
                    maxLength={5000}
                    className="min-h-28"
                    placeholder="What it's about, any offer or message. Line breaks are kept."
                    value={values.description}
                    onChange={(e) => set({ description: e.target.value })}
                  />
                </Field>
              </Section>
              <Questions fields={values.fields} onChange={(fields) => set({ fields })} />
            </>
          ) : (
            <Settings form={form} values={values} set={set} />
          )}
          <SaveBar
            creating={false}
            live={form.status === "open"}
            pending={save.isPending}
            dirty={dirty}
            onDiscard={discard}
          />
        </form>
      )}

      <Dialog open={previewing} onOpenChange={setPreviewing}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogTitle className="sr-only">Preview</DialogTitle>
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Preview{dirty && ", with unsaved changes"}
          </p>
          <FormRenderer
            preview
            form={{
              slug: values.slug,
              title: values.title,
              description: values.description,
              status: "open",
              successMessage: values.successMessage || DEFAULT_SUCCESS_MESSAGE,
              fields: values.fields,
            }}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Questions({
  fields,
  onChange,
}: {
  fields: FormField[];
  onChange: (fields: FormField[]) => void;
}) {
  const [dragging, setDragging] = useState<string | null>(null);

  const update = (id: string, patch: Partial<FormField>) =>
    onChange(fields.map((field) => (field.id === id ? { ...field, ...patch } : field)));
  const moveTo = (id: string, index: number) => {
    const moving = fields.find((field) => field.id === id);
    if (!moving) return;
    const next = fields.filter((field) => field.id !== id);
    next.splice(index, 0, moving);
    onChange(next);
  };
  const onHandleKey = (event: KeyboardEvent, id: string, index: number) => {
    const by = event.key === "ArrowUp" ? -1 : event.key === "ArrowDown" ? 1 : 0;
    if (!by || index + by < 0 || index + by >= fields.length) return;
    event.preventDefault();
    moveTo(id, index + by);
    requestAnimationFrame(() => (event.target as HTMLElement).focus());
  };

  const addMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button type="button" variant={fields.length ? "outline" : "default"}>
            <PlusIcon />
            Add question
          </Button>
        }
      />
      <DropdownMenuContent align="start">
        {FORM_FIELD_TYPES.map((type) => (
          <DropdownMenuItem key={type} onClick={() => onChange([...fields, newField(type)])}>
            {FIELD_TYPE_LABELS[type]}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (fields.length === 0) {
    return (
      <div className="space-y-4 rounded-2xl border bg-card p-10 text-center">
        <p className="text-muted-foreground">No questions yet.</p>
        {addMenu}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {fields.length > 1 && (
        <p className="text-xs text-muted-foreground">
          Drag a question by its handle to reorder, or focus the handle and use the arrow keys.
        </p>
      )}
      <ol className="space-y-3">
        {fields.map((field, i) => (
          <li
            key={field.id}
            onDragOver={(e) => {
              if (!dragging) return;
              e.preventDefault();
              if (dragging !== field.id) moveTo(dragging, i);
            }}
            className={cn(
              "flex gap-2 rounded-2xl border bg-card p-3 pr-4 sm:p-4",
              dragging === field.id && "opacity-50",
            )}
          >
            <button
              type="button"
              aria-label={`Move question ${i + 1}: drag, or use the arrow keys`}
              className="h-fit cursor-grab rounded-lg p-1.5 text-muted-foreground hover:bg-muted active:cursor-grabbing"
              draggable
              onDragStart={(e) => {
                // Only the handle drags, so the card's inputs keep normal text selection.
                const card = e.currentTarget.closest("li");
                if (card) e.dataTransfer.setDragImage(card, 24, 24);
                e.dataTransfer.effectAllowed = "move";
                setDragging(field.id);
              }}
              onDragEnd={() => setDragging(null)}
              onKeyDown={(e) => onHandleKey(e, field.id, i)}
            >
              <DotsSixVerticalIcon weight="bold" className="size-4" />
            </button>
            <QuestionEditor
              field={field}
              index={i}
              onChange={(patch) => update(field.id, patch)}
              onDuplicate={() => {
                const next = [...fields];
                next.splice(i + 1, 0, { ...field, id: crypto.randomUUID() });
                onChange(next);
              }}
              onDelete={() => onChange(fields.filter((other) => other.id !== field.id))}
            />
          </li>
        ))}
      </ol>
      {addMenu}
    </div>
  );
}

function QuestionEditor({
  field,
  index,
  onChange,
  onDuplicate,
  onDelete,
}: {
  field: FormField;
  index: number;
  onChange: (patch: Partial<FormField>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const id = `field-${field.id}`;
  const choice = isChoiceField(field.type);
  const options = field.options ?? [];
  const setOption = (at: number, value: string) =>
    onChange({ options: options.map((option, i) => (i === at ? value : option)) });

  return (
    <div className="min-w-0 flex-1 space-y-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_15rem]">
        <Field>
          <FieldLabel htmlFor={`${id}-label`}>Question {index + 1}</FieldLabel>
          <Input
            id={`${id}-label`}
            maxLength={200}
            placeholder="What should we call you?"
            value={field.label}
            onChange={(e) => onChange({ label: e.target.value })}
          />
        </Field>
        <Field>
          <FieldLabel>Type</FieldLabel>
          <Choice
            value={field.type}
            onChange={(type) =>
              onChange({
                type,
                ...(isChoiceField(type) &&
                  options.length === 0 && { options: ["Option 1", "Option 2"] }),
              })
            }
            items={FORM_FIELD_TYPES.map((value) => ({ value, label: FIELD_TYPE_LABELS[value] }))}
          />
        </Field>
      </div>

      {choice ? (
        <div className="space-y-2">
          <FieldLabel>Options</FieldLabel>
          {options.map((option, i) => (
            <div key={i} className="flex items-center gap-2">
              <span
                aria-hidden
                className={cn(
                  "size-4 shrink-0 border border-border",
                  field.type === "radio" ? "rounded-full" : "rounded-[5px]",
                )}
              />
              <Input
                aria-label={`Option ${i + 1}`}
                maxLength={200}
                value={option}
                onChange={(e) => setOption(i, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (i === options.length - 1 && options.length < 20) {
                      onChange({ options: [...options, ""] });
                    }
                  }
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={`Remove option ${i + 1}`}
                disabled={options.length <= 2}
                onClick={() => onChange({ options: options.filter((_, at) => at !== i) })}
              >
                <XIcon />
              </Button>
            </div>
          ))}
          {options.length < 20 && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange({ options: [...options, `Option ${options.length + 1}`] })}
            >
              <PlusIcon />
              Add option
            </Button>
          )}
        </div>
      ) : (
        <Field>
          <FieldLabel htmlFor={`${id}-placeholder`}>Placeholder</FieldLabel>
          <Input
            id={`${id}-placeholder`}
            maxLength={200}
            placeholder="Shown faintly inside the empty box"
            value={field.placeholder ?? ""}
            onChange={(e) => onChange({ placeholder: e.target.value })}
          />
        </Field>
      )}

      <Field>
        <FieldLabel htmlFor={`${id}-help`}>Help text</FieldLabel>
        <Input
          id={`${id}-help`}
          maxLength={500}
          placeholder="Optional, shown under the question"
          value={field.help ?? ""}
          onChange={(e) => onChange({ help: e.target.value })}
        />
      </Field>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <label className="flex items-center gap-2 text-sm">
          <Switch checked={field.required} onCheckedChange={(required) => onChange({ required })} />
          Required
        </label>
        <div className="flex gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={onDuplicate}>
            <CopySimpleIcon />
            Duplicate
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="text-destructive"
            onClick={onDelete}
          >
            <TrashIcon />
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}

type Values = Pick<AdminForm, "title" | "slug" | "description" | "status" | "successMessage">;

function Settings({
  form,
  values,
  set,
}: {
  form: AdminForm;
  values: Values;
  set: (patch: Partial<Values>) => void;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const remove = useMutation({
    mutationFn: () => apiFetch<void>(`/admin/forms/${form.id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Form deleted");
      void queryClient.invalidateQueries({ queryKey: FORMS_KEY, exact: true });
      router.push("/app/admin/forms");
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  return (
    <div className="space-y-6">
      <Section title="After sending">
        <Field>
          <FieldLabel htmlFor="form-success">Message after sending</FieldLabel>
          <Textarea
            id="form-success"
            maxLength={1000}
            placeholder={DEFAULT_SUCCESS_MESSAGE}
            value={values.successMessage}
            onChange={(e) => set({ successMessage: e.target.value })}
          />
        </Field>
      </Section>

      <Section title="Link and status">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel htmlFor="form-slug">Slug</FieldLabel>
            <Input
              id="form-slug"
              maxLength={80}
              value={values.slug}
              onChange={(e) => set({ slug: e.target.value })}
            />
            <FieldDescription>
              {values.slug !== form.slug && form.status !== "draft"
                ? "Links you've already shared will stop working."
                : `/forms/${values.slug}`}
            </FieldDescription>
          </Field>
          <Field>
            <FieldLabel>Status</FieldLabel>
            <Choice
              value={values.status}
              onChange={(status) => set({ status })}
              items={FORM_STATUSES.map((value) => ({ value, label: STATUS_LABELS[value] }))}
            />
          </Field>
        </div>
      </Section>

      <Section
        title="Delete form"
        description={
          form.submissions > 0
            ? "It has responses, so it can't be deleted. Close it instead: the link then says it's closed and the responses stay here."
            : "Removes the form and its link for good."
        }
        action={
          <Button
            type="button"
            variant="destructive"
            disabled={form.submissions > 0}
            onClick={() => setConfirmDelete(true)}
          >
            <TrashIcon />
            Delete
          </Button>
        }
      >
        {null}
      </Section>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete &ldquo;{formName(form)}&rdquo;?</AlertDialogTitle>
            <AlertDialogDescription>
              The form and its link go away for good. This can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={remove.isPending}
              onClick={() => remove.mutate()}
            >
              Delete form
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
