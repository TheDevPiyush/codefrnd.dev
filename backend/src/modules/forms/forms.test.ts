import { answersSchema, FormFieldSchema, FormInputSchema, type FormField } from "@codefrnd/shared";
import { describe, expect, test } from "bun:test";

const field = (patch: Partial<FormField> & Pick<FormField, "id" | "type">): FormField => ({
  label: patch.id,
  required: true,
  ...patch,
});

const errorsOf = (fields: FormField[], answers: unknown): Record<string, string> => {
  const result = answersSchema(fields).safeParse(answers);
  return result.success
    ? {}
    : Object.fromEntries(result.error.issues.map((i) => [String(i.path[0]), i.message]));
};

describe("answersSchema", () => {
  test("required questions must be answered, optional ones may be left empty", () => {
    const fields = [
      field({ id: "name", type: "short_text" }),
      field({ id: "note", type: "long_text", required: false }),
    ];
    expect(errorsOf(fields, {})).toEqual({ name: "This is required" });
    expect(errorsOf(fields, { name: "   " })).toEqual({ name: "This is required" });
    expect(answersSchema(fields).parse({ name: " Asha " })).toEqual({ name: "Asha", note: "" });
  });

  test("each input type checks its format", () => {
    const cases: [FormField["type"], string, string][] = [
      ["email", "asha@example.com", "asha@"],
      ["number", "-12.5", "12a"],
      ["phone", "+91 98765 43210", "call me"],
      ["url", "https://codefrnd.dev/x", "codefrnd.dev"],
      ["date", "2026-11-28", "28/11/2026"],
    ];
    for (const [type, good, bad] of cases) {
      const fields = [field({ id: "q", type })];
      expect(errorsOf(fields, { q: good })).toEqual({});
      expect(Object.keys(errorsOf(fields, { q: bad }))).toEqual(["q"]);
    }
    expect(errorsOf([field({ id: "q", type: "url" })], { q: "javascript:alert(1)" })).not.toEqual(
      {},
    );
  });

  test("an optional typed question accepts empty but not a wrong format", () => {
    const fields = [field({ id: "mail", type: "email", required: false })];
    expect(errorsOf(fields, { mail: "" })).toEqual({});
    expect(errorsOf(fields, { mail: "nope" })).toEqual({ mail: "Enter a valid email address" });
  });

  test("text has a length limit", () => {
    expect(errorsOf([field({ id: "q", type: "short_text" })], { q: "a".repeat(301) })).not.toEqual(
      {},
    );
    expect(errorsOf([field({ id: "q", type: "long_text" })], { q: "a".repeat(2000) })).toEqual({});
    expect(errorsOf([field({ id: "q", type: "long_text" })], { q: "a".repeat(2001) })).not.toEqual(
      {},
    );
  });

  test("choices must come from the options", () => {
    const options = ["Morning", "Evening"];
    const radio = [field({ id: "slot", type: "radio", options })];
    expect(errorsOf(radio, { slot: "Evening" })).toEqual({});
    expect(errorsOf(radio, { slot: "Night" })).toEqual({ slot: "Pick one of the options" });

    const boxes = [field({ id: "days", type: "checkbox", options })];
    expect(errorsOf(boxes, { days: ["Morning", "Evening"] })).toEqual({});
    expect(errorsOf(boxes, { days: [] })).toEqual({ days: "Pick at least one" });
    expect(errorsOf(boxes, { days: ["Morning", "Night"] })).not.toEqual({});
    expect(errorsOf(boxes, { days: ["Morning", "Morning"] })).not.toEqual({});
    const optional = field({ id: "days", type: "checkbox", options, required: false });
    expect(answersSchema([optional]).parse({})).toEqual({ days: [] });
  });

  test("answers to questions the form doesn't have are dropped", () => {
    expect(
      answersSchema([field({ id: "q", type: "short_text" })]).parse({ q: "a", extra: "b" }),
    ).toEqual({ q: "a" });
  });
});

describe("FormFieldSchema", () => {
  test("choice questions need 2 to 20 different options, and lose any placeholder", () => {
    const base = { id: "q", label: "Pick", required: true };
    expect(FormFieldSchema.safeParse({ ...base, type: "radio", options: ["One"] }).success).toBe(
      false,
    );
    expect(FormFieldSchema.safeParse({ ...base, type: "radio", options: ["A", "A"] }).success).toBe(
      false,
    );
    expect(
      FormFieldSchema.parse({ ...base, type: "radio", options: ["A", "B"], placeholder: "x" }),
    ).toEqual({
      ...base,
      type: "radio",
      options: ["A", "B"],
      placeholder: undefined,
      help: undefined,
    });
    expect(
      FormFieldSchema.parse({ ...base, type: "email", options: ["A"], placeholder: "" }).options,
    ).toBeUndefined();
  });

  test("a form can't open without questions", () => {
    const form = { title: "T", slug: "feedback", description: "", successMessage: "", fields: [] };
    expect(FormInputSchema.safeParse({ ...form, status: "draft" }).success).toBe(true);
    expect(FormInputSchema.safeParse({ ...form, status: "open" }).success).toBe(false);
  });
});
