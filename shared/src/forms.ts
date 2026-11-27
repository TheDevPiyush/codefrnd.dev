import { z } from "zod";
import { IdSchema } from "./schemas/common";
import { SlugSchema } from "./schemas/content";

export const FORM_FIELD_TYPES = [
  "short_text",
  "long_text",
  "email",
  "number",
  "phone",
  "url",
  "date",
  "radio",
  "checkbox",
] as const;
export type FormFieldType = (typeof FORM_FIELD_TYPES)[number];

export const FORM_STATUSES = ["draft", "open", "closed"] as const;
export type FormStatus = (typeof FORM_STATUSES)[number];

export const DEFAULT_SUCCESS_MESSAGE = "Thanks, we got your response.";
/** A field people never see. Bots fill it; a submission that has it is dropped. */
export const FORM_HONEYPOT = "fax";

export const isChoiceField = (type: FormFieldType) => type === "radio" || type === "checkbox";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || undefined);

export const FormFieldSchema = z
  .object({
    id: IdSchema,
    type: z.enum(FORM_FIELD_TYPES),
    label: z.string().trim().min(1, "Every question needs a label").max(200),
    placeholder: optionalText(200),
    help: optionalText(500),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1, "Options can't be empty").max(200)).optional(),
  })
  .superRefine((field, ctx) => {
    if (!isChoiceField(field.type)) return;
    const options = field.options ?? [];
    if (options.length < 2 || options.length > 20) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "Give 2 to 20 options" });
    } else if (new Set(options).size !== options.length) {
      ctx.addIssue({ code: "custom", path: ["options"], message: "Options must be different" });
    }
  })
  .transform((field): FormField =>
    isChoiceField(field.type)
      ? { ...field, placeholder: undefined }
      : { ...field, options: undefined },
  );

export interface FormField {
  id: string;
  type: FormFieldType;
  label: string;
  /** Text questions only. */
  placeholder?: string;
  help?: string;
  required: boolean;
  /** Radio and checkbox questions only. */
  options?: string[];
}

export const FormCreateSchema = z.object({
  /** Optional: an untitled form shows only its questions (and description, if any). */
  title: z.string().trim().max(200).default(""),
  slug: SlugSchema,
});

export const FormInputSchema = FormCreateSchema.extend({
  description: z.string().trim().max(5000),
  status: z.enum(FORM_STATUSES),
  successMessage: z.string().trim().max(1000),
  fields: z
    .array(FormFieldSchema)
    .max(50)
    .refine(
      (fields) => new Set(fields.map((field) => field.id)).size === fields.length,
      "Questions must have different ids",
    ),
}).refine((form) => form.status !== "open" || form.fields.length > 0, {
  path: ["fields"],
  message: "Add a question before opening the form",
});
export type FormInput = z.input<typeof FormInputSchema>;

const PHONE = /^\+?[0-9][0-9 ()-]{5,19}$/;
const NUMBER = /^-?\d+(\.\d+)?$/;

function answerSchema(field: FormField) {
  if (field.type === "checkbox") {
    const picks = z
      .array(
        z.enum((field.options ?? []) as [string, ...string[]], "Pick from the options"),
        "Pick at least one",
      )
      .refine((values) => new Set(values).size === values.length, "Pick each option once");
    return field.required ? picks.min(1, "Pick at least one") : picks.default([]);
  }
  const typed = {
    short_text: z.string().max(300),
    long_text: z.string().max(2000),
    email: z.email("Enter a valid email address"),
    number: z.string().regex(NUMBER, "Enter a number"),
    phone: z.string().regex(PHONE, "Enter a valid phone number"),
    url: z.url({ protocol: /^https?$/, error: "Enter a full link, starting with https://" }),
    date: z.iso.date("Pick a date"),
    radio: z.enum((field.options ?? []) as [string, ...string[]], "Pick one of the options"),
  }[field.type];
  const text = z.string("This is required").trim().max(2000);
  return field.required
    ? text.min(1, "This is required").pipe(typed)
    : z
        .string()
        .trim()
        .max(2000)
        .default("")
        .pipe(z.union([z.literal(""), typed]));
}

/** One submission's answers, keyed by question id. The browser and the API check with the same rules. */
export function answersSchema(fields: FormField[]) {
  return z.object(Object.fromEntries(fields.map((field) => [field.id, answerSchema(field)])));
}

export type FormAnswerValue = string | string[];

export const SubmitFormSchema = z.object({
  answers: z.record(z.string(), z.union([z.string(), z.array(z.string())])),
  [FORM_HONEYPOT]: z.string().optional(),
});

/** An answer as stored: the question's label is copied in, so later edits to the form don't change it. */
export interface StoredAnswer {
  fieldId: string;
  label: string;
  value: FormAnswerValue;
}

export interface PublicForm {
  slug: string;
  title: string;
  description: string;
  status: Exclude<FormStatus, "draft">;
  successMessage: string;
  fields: FormField[];
}

export interface AdminFormSummary {
  id: string;
  slug: string;
  title: string;
  status: FormStatus;
  submissions: number;
  unread: number;
  updatedAt: string;
}

export interface AdminForm extends AdminFormSummary {
  description: string;
  successMessage: string;
  fields: FormField[];
}

export interface AdminSubmission {
  id: string;
  answers: StoredAnswer[];
  user: { id: string; username: string } | null;
  read: boolean;
  createdAt: string;
}

export const SubmissionsQuerySchema = z.object({
  read: z.enum(["read", "unread"]).optional(),
  cursor: IdSchema.optional(),
});

/** Without `ids`, it marks every submission of the form. */
export const MarkSubmissionsSchema = z.object({
  ids: z.array(IdSchema).min(1).max(100).optional(),
  read: z.boolean(),
});
