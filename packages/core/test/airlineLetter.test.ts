import { describe, expect, it } from "vitest";
import { assessAirline, buildAirlineLetter } from "../src";

const who = { airline: "IndiGo", pnr: "AB12CD", name: "Asha Verma" };

describe("buildAirlineLetter", () => {
  it("demands the denied-boarding amount in rupees and cites the paragraph, in both languages", () => {
    const facts = { kind: "denied_boarding" as const, basicFareInr: 3000, fuelChargeInr: 500, alternate: "within_24h" as const };
    const letter = buildAirlineLetter(facts, assessAirline(facts), who);
    expect(letter.en).toContain("₹7,000");
    expect(letter.en).toContain("para 3.2.2");
    expect(letter.en).toContain("AB12CD");
    expect(letter.hi).toContain("₹7,000");
    expect(letter.hi).toContain("3.2.2");
  });

  it("says the credit shell is the passenger's choice, and names the due date, for a late refund", () => {
    const facts = { kind: "refund" as const, paidBy: "card" as const, cancelledOn: "2026-11-02", today: "2026-11-20" };
    const letter = buildAirlineLetter(facts, assessAirline(facts), who);
    expect(letter.en).toContain("9 Nov 2026");
    expect(letter.en).toMatch(/credit shell/i);
    expect(letter.en).toContain("Part II");
  });

  it("makes no compensation demand when none is due, and says why it asks only for the refund", () => {
    const facts = { kind: "cancellation" as const, basicFareInr: 9000, fuelChargeInr: 1000, blockMinutes: 90, informedHoursBefore: 400 };
    const letter = buildAirlineLetter(facts, assessAirline(facts), who);
    expect(letter.en).not.toMatch(/compensation of ₹/);
    expect(letter.en).toMatch(/full refund/i);
  });
});
