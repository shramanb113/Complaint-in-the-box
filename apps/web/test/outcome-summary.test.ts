import { describe, expect, it } from "vitest";
import { outcomeSummary } from "../src/lib/outcome-summary";

const row = (result: "yes" | "partly" | "no", step: string) => ({ result, step });
const many = (n: number, result: "yes" | "partly" | "no", step = "grievance_officer") => Array.from({ length: n }, () => row(result, step));

describe("outcomeSummary", () => {
  it("shows nothing until 30 people have reported", () => {
    expect(outcomeSummary(many(29, "yes"))).toBeNull();
    expect(outcomeSummary(many(30, "yes"))).not.toBeNull();
  });

  it("counts everyone who got something back, in full or in part, as 'got money'", () => {
    const summary = outcomeSummary([...many(12, "yes"), ...many(6, "partly"), ...many(12, "no")])!;
    expect(summary.total).toBe(30);
    expect(summary.gotMoney).toBe(18);
  });

  it("names the step where most of the paid cases ended, ignoring people who got nothing", () => {
    const summary = outcomeSummary([
      ...many(5, "yes", "chat"),
      ...many(14, "yes", "grievance_officer"),
      ...many(11, "no", "commission"),
    ])!;
    expect(summary.topStep).toBe("grievance_officer");
  });

  it("has no top step when nobody got money", () => {
    expect(outcomeSummary(many(30, "no"))!.topStep).toBeNull();
  });
});
