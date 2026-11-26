import { canOpenLesson, refundableUntil } from "@codefrnd/shared";
import { describe, expect, test } from "bun:test";
import { addTime, entitlementOf } from "./membership";

const now = new Date("2026-12-01T00:00:00Z");
const day = (n: number) => new Date(now.getTime() + n * 86_400_000);

describe("addTime", () => {
  test("a first pass starts now", () => {
    expect(addTime({}, "gold", 90, now)).toEqual({ gold: day(90) });
  });

  test("buying the same tier again extends it", () => {
    expect(addTime({ gold: day(10) }, "gold", 90, now)).toEqual({ gold: day(100) });
  });

  test("expired time doesn't count", () => {
    expect(addTime({ gold: day(-5) }, "gold", 30, now)).toEqual({ gold: day(30) });
  });

  test("upgrading pauses the lower tier instead of spending it", () => {
    const times = addTime({ gold: day(40) }, "diamond", 90, now);
    expect(times).toEqual({ gold: day(130), diamond: day(90) });
    expect(entitlementOf(times, now)).toEqual({
      tier: "diamond",
      until: day(90).toISOString(),
      times: [
        { tier: "diamond", until: day(90).toISOString() },
        { tier: "gold", until: day(130).toISOString() },
      ],
    });
    expect(entitlementOf(times, day(100)).tier).toBe("gold");
  });

  test("a lower tier bought during a higher one waits for it", () => {
    expect(addTime({ diamond: day(30) }, "gold", 90, now)).toEqual({
      diamond: day(30),
      gold: day(120),
    });
  });

  test("extending the higher tier keeps pushing the paused one back", () => {
    const times = addTime({ gold: day(130), diamond: day(90) }, "diamond", 30, now);
    expect(times).toEqual({ gold: day(160), diamond: day(120) });
  });

  test("a refund undoes the purchase, paused time included", () => {
    const bought = addTime({ gold: day(40) }, "diamond", 90, now);
    const refunded = addTime(bought, "diamond", -90, day(1));
    expect(refunded).toEqual({ gold: day(40), diamond: now });
    expect(entitlementOf(refunded, day(1)).tier).toBe("gold");
  });
});

describe("entitlementOf", () => {
  test("nothing bought is free", () => {
    expect(entitlementOf({}, now)).toEqual({ tier: "free", until: null, times: [] });
  });

  test("time that ran out is free", () => {
    expect(entitlementOf({ diamond: now }, now).tier).toBe("free");
  });
});

test("free lessons open to everyone, the rest need the course's tier", () => {
  const course = { access: "gold" as const, freeLessons: 2 };
  expect(canOpenLesson("free", course, 1)).toBe(true);
  expect(canOpenLesson("free", course, 2)).toBe(false);
  expect(canOpenLesson("gold", course, 2)).toBe(true);
  expect(canOpenLesson("diamond", course, 9)).toBe(true);
});

test("a payment is refundable for 48 hours", () => {
  expect(refundableUntil(now)).toEqual(new Date("2026-12-03T00:00:00Z"));
});
