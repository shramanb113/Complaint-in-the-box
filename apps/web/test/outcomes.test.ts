import { describe, expect, it } from "vitest";
import { parseOutcome } from "../src/server/outcomes";

const NOW = new Date("2026-11-29T10:00:00Z");
const good = { company: "swiggy", situation: "food_missing_item", result: "yes", step: "grievance_officer", amountBand: "500_2000" };

describe("parseOutcome", () => {
  it("keeps only the fixed fields", () => {
    expect(parseOutcome({ ...good, name: "Priya", orderId: "SW1" }, NOW)).toEqual({
      company: "swiggy",
      situation: "food_missing_item",
      result: "yes",
      step: "grievance_officer",
      amountBand: "500_2000",
      reportedAt: NOW,
    });
  });

  it("rejects a company or situation we do not know, so nothing free-form is stored", () => {
    expect(parseOutcome({ ...good, company: "<script>" }, NOW)).toBeUndefined();
    expect(parseOutcome({ ...good, situation: "anything" }, NOW)).toBeUndefined();
    expect(parseOutcome({ ...good, result: "maybe" }, NOW)).toBeUndefined();
  });

  it("treats a blank amount as not given, and drops the amount when nothing came back", () => {
    expect(parseOutcome({ ...good, amountBand: "" }, NOW)?.amountBand).toBeNull();
    expect(parseOutcome({ ...good, result: "no" }, NOW)?.amountBand).toBeNull();
  });
});
