import { canAccess, canOpenLesson, cohortRefundOpen } from "@codefrnd/shared";
import { describe, expect, test } from "bun:test";
import { accessTimes, entitlementOf } from "./membership";

const now = new Date("2026-12-01T00:00:00Z");
const day = (n: number) => new Date(now.getTime() + n * 86_400_000);
const days = { zs: 30, ss: 60 };

describe("accessTimes", () => {
  test("a cohort's tier lasts until it ends plus the days after", () => {
    expect(accessTimes([{ tier: "zs", endsAt: day(10) }], [], days)).toEqual({ zs: day(40) });
  });

  test("a cohort without an end date is open-ended", () => {
    const times = accessTimes([{ tier: "ss", endsAt: null }], [], days);
    expect(times).toEqual({ ss: null });
    expect(entitlementOf(times, now)).toEqual({
      tier: "ss",
      until: null,
      times: [{ tier: "ss", until: null }],
    });
  });

  test("the later of two cohorts and a grant wins", () => {
    const times = accessTimes(
      [
        { tier: "zs", endsAt: day(-40) },
        { tier: "zs", endsAt: day(5) },
      ],
      [{ tier: "zs", until: day(50) }],
      days,
    );
    expect(times).toEqual({ zs: day(50) });
  });

  test("an open-ended cohort beats any date", () => {
    expect(
      accessTimes([{ tier: "zs", endsAt: null }], [{ tier: "zs", until: day(500) }], days),
    ).toEqual({ zs: null });
  });

  test("nothing enrolled is free", () => {
    expect(entitlementOf(accessTimes([], [], days), now)).toEqual({
      tier: "free",
      until: null,
      times: [],
    });
  });
});

describe("entitlementOf", () => {
  test("the highest running tier is the learner's tier", () => {
    const entitlement = entitlementOf({ zs: day(90), ss: day(20) }, now);
    expect(entitlement.tier).toBe("ss");
    expect(entitlement.until).toBe(day(20).toISOString());
    expect(entitlement.times.map((t) => t.tier)).toEqual(["ss", "zs"]);
  });

  test("time that has run out doesn't count", () => {
    expect(entitlementOf({ ss: day(-1), zs: day(3) }, now).tier).toBe("zs");
  });
});

describe("access rules", () => {
  test("Syntax to Server includes Zero to Syntax content", () => {
    expect(canAccess("ss", "zs")).toBe(true);
    expect(canAccess("zs", "ss")).toBe(false);
    expect(canAccess("free", "zs")).toBe(false);
  });

  test("a course's free lessons open for everyone", () => {
    const course = { access: "ss" as const, freeLessons: 2 };
    expect(canOpenLesson("free", course, 1)).toBe(true);
    expect(canOpenLesson("free", course, 2)).toBe(false);
    expect(canOpenLesson("ss", course, 9)).toBe(true);
  });

  test("a cohort's fee can be refunded until it starts", () => {
    expect(cohortRefundOpen(day(1), now)).toBe(true);
    expect(cohortRefundOpen(day(-1), now)).toBe(false);
    expect(cohortRefundOpen(null, now)).toBe(true);
  });
});
