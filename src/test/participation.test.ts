import { describe, expect, it } from "vitest";
import { eligibleQuestions, periodFor } from "../lib/participation";
import type { Question } from "../lib/questions";
const weekly: Question = { id: "w", category: "Groceries", promptTemplate: "Weekly?", options: ["1", "2"], frequency: "weekly" };
const monthly: Question = { id: "m", category: "Housing", promptTemplate: "Monthly?", options: ["1", "2"], frequency: "monthly" };
describe("browser participation periods", () => {
  it("resets weekly at Monday midnight Indian time", () => {
    expect(periodFor("weekly", new Date("2026-12-27T18:29:59Z")).start).toBe("2026-12-21");
    expect(periodFor("weekly", new Date("2026-12-27T18:30:00Z")).start).toBe("2026-12-28");
  });
  it("resets monthly on the first at midnight Indian time, including year rollover", () => {
    expect(periodFor("monthly", new Date("2026-12-31T18:29:59Z"))).toEqual({ start: "2026-12-01", next: "2027-01-01" });
    expect(periodFor("monthly", new Date("2026-12-31T18:30:00Z")).start).toBe("2027-01-01");
  });
  it("blocks another question in the same category for this browser’s current period", () => {
    expect(eligibleQuestions([weekly, { ...weekly, id: "other" }], [{ category: "Groceries", frequency: "weekly", period_start: "2026-12-21" }], new Date("2026-12-24T05:40:00Z"))).toEqual([]);
  });
  it("allows weekly questions again while monthly questions remain blocked", () => {
    expect(eligibleQuestions([weekly, monthly], [{ category: "Groceries", frequency: "weekly", period_start: "2026-12-21" }, { category: "Housing", frequency: "monthly", period_start: "2026-12-01" }], new Date("2026-12-28T05:40:00Z"))).toEqual([weekly]);
  });
  it("allows monthly questions in the next month", () => {
    expect(eligibleQuestions([monthly], [{ category: "Housing", frequency: "monthly", period_start: "2026-12-01" }], new Date("2027-01-01T05:40:00Z"))).toEqual([monthly]);
  });
});
