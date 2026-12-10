import { describe, expect, it } from "vitest";
import { londonNaiveToUtcIso } from "../lib/courts/time.ts";
import { londonDayKey, londonHour, londonTimeLabel } from "./london.ts";

// Badminton slots are often 40 or 55 minutes and padel often 90, not hourly.
// A naive London time from a provider must store as the right UTC instant
// and display back as the same London time, in both GMT and BST.
describe("non-hourly slots, stored in UTC and shown in London time", () => {
  it("a 40-minute badminton slot in winter (GMT)", () => {
    const start = londonNaiveToUtcIso("2026-12-12T18:40:00");
    const end = londonNaiveToUtcIso("2026-12-12T19:20:00");
    expect(start).toBe("2026-12-12T18:40:00.000Z");
    expect(end).toBe("2026-12-12T19:20:00.000Z");
    expect(londonTimeLabel(start)).toBe("18:40");
    expect(londonTimeLabel(end)).toBe("19:20");
    expect(londonHour(start)).toBe(18); // sits in the 18:00 column of the grid
  });

  it("a 40-minute badminton slot in summer (BST)", () => {
    const start = londonNaiveToUtcIso("2026-07-11T18:40:00");
    const end = londonNaiveToUtcIso("2026-07-11T19:20:00");
    expect(start).toBe("2026-07-11T17:40:00.000Z");
    expect(londonTimeLabel(start)).toBe("18:40");
    expect(londonTimeLabel(end)).toBe("19:20");
  });

  it("a 90-minute padel slot that crosses an hour boundary", () => {
    const start = londonNaiveToUtcIso("2026-07-11T19:30:00");
    const end = londonNaiveToUtcIso("2026-07-11T21:00:00");
    expect(start).toBe("2026-07-11T18:30:00.000Z");
    expect(end).toBe("2026-07-11T20:00:00.000Z");
    expect(londonTimeLabel(start)).toBe("19:30");
    expect(londonTimeLabel(end)).toBe("21:00");
    expect(londonHour(start)).toBe(19);
  });

  it("an offset time from an OpenActive feed (already has its UTC offset)", () => {
    // OpenActive gives times with an offset, e.g. "+01:00", so no naive conversion is needed.
    const start = new Date("2026-07-11T22:20:00+01:00").toISOString();
    expect(londonTimeLabel(start)).toBe("22:20");
    expect(londonDayKey(start)).toBe("2026-07-11");
  });
});
