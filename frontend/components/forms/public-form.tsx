"use client";

import {
  answersSchema,
  ErrorCode,
  FORM_HONEYPOT,
  type FormAnswerValue,
  type FormField,
  type PublicForm,
} from "@codefrnd/shared";
import { CheckCircleIcon } from "@phosphor-icons/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, ApiError } from "@/lib/api";

const INPUT_TYPES: Partial<Record<FormField["type"], { type: string; inputMode?: "decimal" }>> = {
  short_text: { type: "text" },
  email: { type: "email" },
  number: { type: "text", inputMode: "decimal" },
  phone: { type: "tel" },
  url: { type: "url" },
  date: { type: "date" },
};

type Answers = Record<string, FormAnswerValue>;
type Errors = Record<string, string>;

const errorsFrom = (issues: { path: PropertyKey[]; message: string }[]): Errors => {
  const errors: Errors = {};
  for (const issue of issues) {
    const key = String(issue.path[0]);
    errors[key] ??= issue.message;
  }
  return errors;
};

/** A form at /forms/<slug>, fetched in the browser so the page itself stays static. */
export function PublicFormView({ slug }: { slug: string }) {
  const form = useQuery({
    queryKey: ["form", slug],
    queryFn: () => apiFetch<PublicForm>(`/forms/${slug}`),
    retry: (count, err) => !(err instanceof ApiError && err.status === 404) && count < 2,
  });

  if (form.isPending) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-2/3" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }
  if (form.isError) {
    const missing = form.error instanceof ApiError && form.error.status === 404;
    return (
      <Notice
        title={missing ? "This form doesn't exist" : "Couldn't load this form"}
        body={
          missing
            ? "Check the link you were given, or ask whoever shared it for a new one."
            : "Check your connection and refresh the page."
        }
      />
    );
  }
  return <FormRenderer form={form.data} />;
}

function Notice({ title, body }: { title: string; body: string }) {
  return (
    <div className="space-y-2 rounded-2xl border bg-card p-8 text-center">
      <h1 className="font-heading text-2xl font-bold tracking-tight">{title}</h1>
      <p className="text-pretty text-muted-foreground">{body}</p>
    </div>
  );
}

/** The form people fill in. `preview` is the admin editor's view of it: it checks answers but never sends them. */
export function FormRenderer({ form, preview = false }: { form: PublicForm; preview?: boolean }) {
  const { status, profile } = useAuth();
  const [answers, setAnswers] = useState<Answers>({});
  const [errors, setErrors] = useState<Errors>({});
  const [honeypot, setHoneypot] = useState("");
  const [sent, setSent] = useState(false);

  const submit = useMutation({
    mutationFn: () =>
      apiFetch<void>(`/forms/${form.slug}/submissions`, {
        method: "POST",
        body: JSON.stringify({ answers, [FORM_HONEYPOT]: honeypot }),
      }),
    onSuccess: () => {
      setSent(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    onError: (err) => {
      if (err instanceof ApiError && err.code === ErrorCode.ValidationFailed) {
        setErrors(errorsFrom((err.details ?? []) as { path: PropertyKey[]; message: string }[]));
      }
      toast.error(
        err instanceof ApiError && err.code !== ErrorCode.ValidationFailed
          ? err.message
          : "Some answers need another look.",
      );
    },
  });

  const set = (id: string, value: FormAnswerValue) => {
    setAnswers((prev) => ({ ...prev, [id]: value }));
    if (errors[id]) setErrors(({ [id]: _cleared, ...rest }) => rest);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = answersSchema(form.fields).safeParse(answers);
    if (!result.success) {
      setErrors(errorsFrom(result.error.issues));
      document.getElementById(`q-${String(result.error.issues[0]?.path[0])}`)?.focus();
      return;
    }
    if (preview) {
      toast.success("Every answer checks out. In the preview nothing is sent.");
      return;
    }
    submit.mutate();
  };

  if (sent) {
    return (
      <div className="space-y-4 rounded-2xl border bg-card p-8 text-center">
        <CheckCircleIcon weight="duotone" className="mx-auto size-12 text-success" />
        {form.title && (
          <h1 className="font-heading text-2xl font-bold tracking-tight">{form.title}</h1>
        )}
        <p className="text-pretty whitespace-pre-line text-muted-foreground">
          {form.successMessage}
        </p>
      </div>
    );
  }

  const Heading = preview ? "h2" : "h1";
  return (
    <form noValidate onSubmit={onSubmit} className="space-y-8">
      <header className="space-y-3">
        {form.title ? (
          <Heading className="font-heading text-3xl font-bold tracking-tight text-balance">
            {form.title}
          </Heading>
        ) : (
          <Heading className="sr-only">Form</Heading>
        )}
        {form.description && (
          <p className="text-pretty whitespace-pre-line text-muted-foreground">
            {form.description}
          </p>
        )}
        {status === "authenticated" && profile && !preview && (
          <p className="text-sm text-muted-foreground">
            Sending as <span className="font-medium text-foreground">@{profile.username}</span>
          </p>
        )}
      </header>

      {form.status === "closed" ? (
        <p className="rounded-2xl border bg-muted/50 p-5 text-muted-foreground">
          This form isn&apos;t taking responses anymore.
        </p>
      ) : (
        <>
          <div className="space-y-6 rounded-2xl border bg-card p-5 sm:p-7">
            {form.fields.map((field) => (
              <Question
                key={field.id}
                field={field}
                value={answers[field.id]}
                error={errors[field.id]}
                onChange={(value) => set(field.id, value)}
              />
            ))}
          </div>
          <input
            aria-hidden
            tabIndex={-1}
            autoComplete="off"
            name={FORM_HONEYPOT}
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="absolute -left-[9999px] size-px opacity-0"
          />
          <Button type="submit" size="lg" disabled={submit.isPending}>
            {submit.isPending && <Spinner />}
            Send
          </Button>
        </>
      )}
    </form>
  );
}

function Question({
  field,
  value,
  error,
  onChange,
}: {
  field: FormField;
  value: FormAnswerValue | undefined;
  error: string | undefined;
  onChange: (value: FormAnswerValue) => void;
}) {
  const id = `q-${field.id}`;
  const label = (
    <>
      {field.label}
      {field.required ? (
        <span className="text-destructive" aria-hidden>
          *
        </span>
      ) : (
        <span className="font-normal text-muted-foreground">(optional)</span>
      )}
    </>
  );
  const help = field.help && <FieldDescription>{field.help}</FieldDescription>;
  const invalid = error !== undefined;

  if (field.type === "radio" || field.type === "checkbox") {
    const options = field.options ?? [];
    const picked = Array.isArray(value) ? value : [];
    return (
      <FieldSet data-invalid={invalid}>
        <FieldLegend variant="label" className="flex gap-2">
          {label}
        </FieldLegend>
        {help}
        {field.type === "radio" ? (
          <RadioGroup
            id={id}
            value={typeof value === "string" ? value : ""}
            onValueChange={(next) => onChange(String(next))}
            aria-invalid={invalid}
          >
            {options.map((option, i) => (
              <Field key={option} orientation="horizontal">
                <RadioGroupItem value={option} id={`${id}-${i}`} aria-invalid={invalid} />
                <Label htmlFor={`${id}-${i}`} className="font-normal">
                  {option}
                </Label>
              </Field>
            ))}
          </RadioGroup>
        ) : (
          <div className="grid gap-3">
            {options.map((option, i) => (
              <Field key={option} orientation="horizontal">
                <Checkbox
                  id={i === 0 ? id : `${id}-${i}`}
                  checked={picked.includes(option)}
                  aria-invalid={invalid}
                  onCheckedChange={(checked) =>
                    onChange(
                      checked
                        ? options.filter((o) => o === option || picked.includes(o))
                        : picked.filter((o) => o !== option),
                    )
                  }
                />
                <Label htmlFor={i === 0 ? id : `${id}-${i}`} className="font-normal">
                  {option}
                </Label>
              </Field>
            ))}
          </div>
        )}
        <FieldError>{error}</FieldError>
      </FieldSet>
    );
  }

  const text = typeof value === "string" ? value : "";
  return (
    <Field data-invalid={invalid}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {field.type === "long_text" ? (
        <Textarea
          id={id}
          value={text}
          placeholder={field.placeholder}
          maxLength={2000}
          aria-invalid={invalid}
          className="min-h-28"
          onChange={(e) => onChange(e.target.value)}
        />
      ) : (
        <Input
          id={id}
          {...INPUT_TYPES[field.type]}
          value={text}
          placeholder={field.placeholder}
          maxLength={300}
          aria-invalid={invalid}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      {help}
      <FieldError>{error}</FieldError>
    </Field>
  );
}
