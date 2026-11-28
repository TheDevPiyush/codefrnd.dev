import { ApplySchema, canMoveTo, CohortInputSchema } from "@codefrnd/shared";
import { describe, expect, test } from "bun:test";
import { cohortEmail } from "./cohort-emails";

const cohort = { tier: "zs", title: "Zero to Syntax · January", pricePaise: 499_900 };

describe("canMoveTo", () => {
  test("staff review applied applications, and can undo a review", () => {
    expect(canMoveTo("applied", "payment_pending")).toBe(true);
    expect(canMoveTo("applied", "rejected")).toBe(true);
    expect(canMoveTo("payment_pending", "applied")).toBe(true);
    expect(canMoveTo("rejected", "applied")).toBe(true);
  });

  test("enrolment and cancelling only come from payments", () => {
    expect(canMoveTo("payment_pending", "enrolled")).toBe(false);
    expect(canMoveTo("enrolled", "rejected")).toBe(false);
    expect(canMoveTo("enrolled", "cancelled")).toBe(false);
  });
});

describe("CohortInputSchema", () => {
  test("fills defaults, and only takes https links", () => {
    expect(CohortInputSchema.parse(cohort)).toMatchObject({
      status: "draft",
      classLink: null,
      timing: "",
    });
    const meet = "https://meet.google.com/abc-defg-hij";
    expect(CohortInputSchema.parse({ ...cohort, classLink: meet }).classLink).toBe(meet);
    expect(CohortInputSchema.safeParse({ ...cohort, classLink: "http://x.com" }).success).toBe(
      false,
    );
    expect(
      CohortInputSchema.safeParse({ ...cohort, classLink: "javascript:alert(1)" }).success,
    ).toBe(false);
  });

  test("a cohort can't end before it starts", () => {
    const result = CohortInputSchema.safeParse({
      ...cohort,
      startsAt: "2027-01-10T14:30:00.000Z",
      endsAt: "2027-01-01T14:30:00.000Z",
    });
    expect(result.success).toBe(false);
  });
});

describe("ApplySchema", () => {
  const base = { name: "Asha Rao", email: "asha@example.com", phone: "+91 98765 43210" };

  test("takes Indian and international numbers; the reason is optional", () => {
    expect(ApplySchema.parse(base)).toEqual({ ...base, reason: "" });
    expect(ApplySchema.safeParse({ ...base, phone: "(415) 555-0132" }).success).toBe(true);
  });

  test("refuses what isn't a phone number or an email", () => {
    expect(ApplySchema.safeParse({ ...base, phone: "call me" }).success).toBe(false);
    expect(ApplySchema.safeParse({ ...base, email: "asha@" }).success).toBe(false);
  });
});

describe("cohortEmail", () => {
  const facts = {
    to: "asha@example.com",
    dashboardUrl: "https://codefrnd.dev/app/cohorts",
    name: "Asha <b>Rao</b>",
    cohort: "Zero to Syntax · January",
    track: "Zero to Syntax",
    pricePaise: 499_900,
    startsAt: new Date("2027-01-10T14:30:00Z"),
    timing: "Mon, Wed, Fri · 8–9:30 PM IST",
  };

  test("asks for the fee once reviewed, and escapes what the learner typed", () => {
    const email = cohortEmail("payment_pending", facts);
    expect(email?.subject).toContain("one step left");
    expect(email?.text).toContain("₹4,999");
    expect(email?.html).not.toContain("<b>");
    expect(email?.html).toContain("Hi Asha,");
  });

  test("tells an enrolled learner when it starts", () => {
    expect(cohortEmail("enrolled", facts)?.text).toContain("10 January 2027");
  });

  test("moves without an email send none", () => {
    expect(cohortEmail("cancelled", facts)).toBeNull();
  });
});
