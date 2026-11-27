import {
  answersSchema,
  DEFAULT_SUCCESS_MESSAGE,
  ErrorCode,
  type AdminForm,
  type AdminFormSummary,
  type AdminSubmission,
  type FormCreateSchema,
  type FormField,
  type FormInputSchema,
  type MarkSubmissionsSchema,
  type Page,
  type PublicForm,
  type StoredAnswer,
  type SubmissionsQuerySchema,
} from "@codefrnd/shared";
import type { z } from "zod";
import { Prisma, type Form } from "../../generated/prisma/client";
import { recordAudit } from "../../lib/audit";
import { cached, invalidate } from "../../lib/cache";
import { lower, upper } from "../../lib/enum-case";
import { AppError, notFound } from "../../lib/errors";
import { prisma } from "../../lib/prisma";
import type { SessionProfile } from "../me/me.service";

const FORM_TTL_SECONDS = 300;
const PAGE_SIZE = 30;
const EXPORT_LIMIT = 10_000;

const formCacheKey = (slug: string) => `forms:public:${slug}`;
const fieldsOf = (form: { fields: Prisma.JsonValue }) => form.fields as unknown as FormField[];

const slugTaken = (err: unknown) =>
  err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002"
    ? new AppError(ErrorCode.Conflict, "That slug is already used", { field: "slug" })
    : err;

// ---- Public

async function loadOpenForm(slug: string) {
  const form = await cached(formCacheKey(slug), FORM_TTL_SECONDS, () =>
    prisma.form.findUnique({ where: { slug } }),
  );
  if (!form || form.status === "DRAFT") throw notFound("Form");
  return form;
}

export async function getPublicForm(slug: string): Promise<PublicForm> {
  const form = await loadOpenForm(slug);
  return {
    slug: form.slug,
    title: form.title,
    description: form.description,
    status: form.status === "OPEN" ? "open" : "closed",
    successMessage: form.successMessage || DEFAULT_SUCCESS_MESSAGE,
    fields: fieldsOf(form),
  };
}

export async function submitForm(
  slug: string,
  body: Record<string, unknown>,
  userId: string | undefined,
) {
  const form = await loadOpenForm(slug);
  if (form.status !== "OPEN") {
    throw new AppError(ErrorCode.Conflict, "This form isn't taking responses anymore.");
  }
  const fields = fieldsOf(form);
  const values = answersSchema(fields).parse(body);
  const answers: StoredAnswer[] = fields.map((field) => ({
    fieldId: field.id,
    label: field.label,
    value: values[field.id] as StoredAnswer["value"],
  }));
  // Signed in but without a profile yet (mid-onboarding) counts as anonymous.
  const profile = userId
    ? await prisma.profile.findUnique({ where: { id: userId }, select: { id: true } })
    : null;
  await prisma.formSubmission.create({
    data: {
      formId: form.id,
      answers: answers as unknown as Prisma.InputJsonValue,
      userId: profile?.id,
    },
  });
}

// ---- Admin

async function unreadCounts(formIds?: string[]) {
  const rows = await prisma.formSubmission.groupBy({
    by: ["formId"],
    where: { read: false, ...(formIds && { formId: { in: formIds } }) },
    _count: true,
  });
  return new Map(rows.map((row) => [row.formId, row._count]));
}

function toSummary(form: Form & { _count: { submissions: number } }, unread: number) {
  return {
    id: form.id,
    slug: form.slug,
    title: form.title,
    status: lower(form.status),
    submissions: form._count.submissions,
    unread,
    updatedAt: form.updatedAt.toISOString(),
  } satisfies AdminFormSummary;
}

export async function listForms(): Promise<AdminFormSummary[]> {
  const [forms, unread] = await Promise.all([
    prisma.form.findMany({
      orderBy: { updatedAt: "desc" },
      include: { _count: { select: { submissions: true } } },
    }),
    unreadCounts(),
  ]);
  return forms.map((form) => toSummary(form, unread.get(form.id) ?? 0));
}

export async function getForm(id: string): Promise<AdminForm> {
  const [form, unread] = await Promise.all([
    prisma.form.findUnique({
      where: { id },
      include: { _count: { select: { submissions: true } } },
    }),
    unreadCounts([id]),
  ]);
  if (!form) throw notFound("Form");
  return {
    ...toSummary(form, unread.get(id) ?? 0),
    description: form.description,
    successMessage: form.successMessage,
    fields: fieldsOf(form),
  };
}

export async function createForm(
  actor: SessionProfile,
  { title, slug }: z.output<typeof FormCreateSchema>,
): Promise<AdminForm> {
  const form = await prisma
    .$transaction(async (tx) => {
      const created = await tx.form.create({ data: { title, slug, createdById: actor.id } });
      await recordAudit(
        { actorId: actor.id, action: "form.create", targetType: "form", targetId: created.id },
        tx,
      );
      return created;
    })
    .catch((err: unknown) => {
      throw slugTaken(err);
    });
  await invalidate(formCacheKey(slug));
  return getForm(form.id);
}

export async function updateForm(
  actor: SessionProfile,
  id: string,
  input: z.output<typeof FormInputSchema>,
): Promise<AdminForm> {
  const before = await prisma.form.findUnique({ where: { id }, select: { slug: true } });
  if (!before) throw notFound("Form");
  await prisma
    .$transaction(async (tx) => {
      await tx.form.update({
        where: { id },
        data: {
          ...input,
          status: upper(input.status),
          fields: input.fields as unknown as Prisma.InputJsonValue,
        },
      });
      await recordAudit(
        {
          actorId: actor.id,
          action: "form.update",
          targetType: "form",
          targetId: id,
          metadata: { slug: input.slug, status: input.status, fields: input.fields.length },
        },
        tx,
      );
    })
    .catch((err: unknown) => {
      throw slugTaken(err);
    });
  await invalidate(formCacheKey(before.slug), formCacheKey(input.slug));
  return getForm(id);
}

export async function deleteForm(actor: SessionProfile, id: string) {
  const form = await prisma.form.findUnique({
    where: { id },
    include: { _count: { select: { submissions: true } } },
  });
  if (!form) throw notFound("Form");
  if (form._count.submissions > 0) {
    throw new AppError(
      ErrorCode.Conflict,
      "This form has responses. Close it instead, so they aren't lost.",
    );
  }
  await prisma.$transaction([
    prisma.form.delete({ where: { id } }),
    recordAudit({
      actorId: actor.id,
      action: "form.delete",
      targetType: "form",
      targetId: id,
      metadata: { slug: form.slug, title: form.title },
    }),
  ]);
  await invalidate(formCacheKey(form.slug));
}

export async function listSubmissions(
  formId: string,
  { read, cursor }: z.output<typeof SubmissionsQuerySchema>,
): Promise<Page<AdminSubmission>> {
  const rows = await prisma.formSubmission.findMany({
    where: { formId, ...(read && { read: read === "read" }) },
    include: { user: { select: { id: true, username: true } } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: PAGE_SIZE + 1,
    ...(cursor && { cursor: { id: cursor }, skip: 1 }),
  });
  const items = rows.slice(0, PAGE_SIZE);
  return {
    items: items.map((row) => ({
      id: row.id,
      answers: row.answers as unknown as StoredAnswer[],
      user: row.user,
      read: row.read,
      createdAt: row.createdAt.toISOString(),
    })),
    nextCursor: rows.length > PAGE_SIZE ? (items.at(-1)?.id ?? null) : null,
  };
}

export async function markSubmissions(
  formId: string,
  { ids, read }: z.output<typeof MarkSubmissionsSchema>,
) {
  await prisma.formSubmission.updateMany({
    where: { formId, ...(ids && { id: { in: ids } }) },
    data: { read },
  });
}

export async function deleteSubmission(formId: string, id: string) {
  const { count } = await prisma.formSubmission.deleteMany({ where: { id, formId } });
  if (count === 0) throw notFound("Submission");
}

/** Spreadsheet apps run a cell that starts with = + - @ as a formula, so those get a leading quote. */
const csvCell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/** One column per question; questions since deleted keep a column for the answers they got. */
export async function exportSubmissionsCsv(formId: string) {
  const form = await prisma.form.findUnique({ where: { id: formId } });
  if (!form) throw notFound("Form");
  const rows = await prisma.formSubmission.findMany({
    where: { formId },
    include: { user: { select: { username: true } } },
    orderBy: { createdAt: "asc" },
    take: EXPORT_LIMIT,
  });
  const columns = new Map(fieldsOf(form).map((field) => [field.id, field.label]));
  const submissions = rows.map((row) => ({
    ...row,
    answers: row.answers as unknown as StoredAnswer[],
  }));
  for (const answer of submissions.flatMap((row) => row.answers)) {
    if (!columns.has(answer.fieldId)) columns.set(answer.fieldId, answer.label);
  }
  const lines = [["Submitted at", "User", "Read", ...columns.values()]];
  for (const row of submissions) {
    const byField = new Map(row.answers.map((answer) => [answer.fieldId, answer.value]));
    lines.push([
      row.createdAt.toISOString(),
      row.user ? `@${row.user.username}` : "",
      row.read ? "yes" : "no",
      ...[...columns.keys()].map((fieldId) => {
        const value = byField.get(fieldId) ?? "";
        return Array.isArray(value) ? value.join("; ") : value;
      }),
    ]);
  }
  return {
    filename: `${form.slug}-responses.csv`,
    csv: lines.map((line) => line.map(csvCell).join(",")).join("\r\n") + "\r\n",
  };
}
