import { describe, expect, it } from "vitest";
import { assessAirline } from "../src";

describe("refund deadline (CAR Section 3 Series M Part II, para 3)", () => {
  it("is 7 days for a card payment, and immediate for cash", () => {
    expect(assessAirline({ kind: "refund", paidBy: "card", cancelledOn: "2026-11-02", today: "2026-11-05" })).toMatchObject({
      kind: "refund",
      dueOn: "2026-11-09",
      overdueDays: 0,
    });
    expect(assessAirline({ kind: "refund", paidBy: "cash", cancelledOn: "2026-11-02", today: "2026-11-05" })).toMatchObject({
      dueOn: "2026-11-02",
      overdueDays: 3,
    });
  });

  it("is 14 working days when a travel agent or portal sold the ticket (Part II Rev. 3, effective 26 Mar 2026), and the airline still owes it", () => {
    const result = assessAirline({ kind: "refund", paidBy: "agent", cancelledOn: "2026-11-02", today: "2026-11-25" });
    expect(result).toMatchObject({ dueOn: "2026-11-20", overdueDays: 5, airlineOwes: true });
  });

  it("counts days overdue from the due date, not before it", () => {
    const result = assessAirline({ kind: "refund", paidBy: "card", cancelledOn: "2026-11-02", today: "2026-11-09" });
    expect(result).toMatchObject({ overdueDays: 0 });
  });
});

describe("denied boarding (para 3.2.2)", () => {
  const base = { kind: "denied_boarding" as const, basicFareInr: 3000, fuelChargeInr: 500 };

  it("owes nothing when an alternate flight leaves within an hour", () => {
    expect(assessAirline({ ...base, alternate: "within_1h" })).toMatchObject({ compensationInr: 0, refundTicket: false });
  });

  it("owes 200% of fare plus fuel when the alternate leaves within 24 hours, capped at 10,000", () => {
    expect(assessAirline({ ...base, alternate: "within_24h" })).toMatchObject({ compensationInr: 7000 });
    expect(assessAirline({ ...base, basicFareInr: 6000, fuelChargeInr: 800, alternate: "within_24h" })).toMatchObject({
      compensationInr: 10000,
    });
  });

  it("owes 400% when the alternate leaves after 24 hours, capped at 20,000", () => {
    expect(assessAirline({ ...base, alternate: "after_24h" })).toMatchObject({ compensationInr: 14000 });
    expect(assessAirline({ ...base, basicFareInr: 6000, fuelChargeInr: 800, alternate: "after_24h" })).toMatchObject({
      compensationInr: 20000,
    });
  });

  it("owes the full ticket as well when the passenger does not take the alternate", () => {
    expect(assessAirline({ ...base, alternate: "declined" })).toMatchObject({ compensationInr: 14000, refundTicket: true });
  });
});

describe("cancellation (para 3.3.2)", () => {
  const base = { kind: "cancellation" as const, informedHoursBefore: 48 };

  it("pays the lower of the tier amount and fare plus fuel, by block time", () => {
    expect(assessAirline({ ...base, basicFareInr: 2800, fuelChargeInr: 400, blockMinutes: 50 })).toMatchObject({ compensationInr: 3200 });
    expect(assessAirline({ ...base, basicFareInr: 8000, fuelChargeInr: 1000, blockMinutes: 90 })).toMatchObject({ compensationInr: 7500 });
    expect(assessAirline({ ...base, basicFareInr: 11000, fuelChargeInr: 1000, blockMinutes: 150 })).toMatchObject({ compensationInr: 10000 });
  });

  it("treats exactly 60 and 120 minutes as the lower tier", () => {
    expect(assessAirline({ ...base, basicFareInr: 9000, fuelChargeInr: 1000, blockMinutes: 60 })).toMatchObject({ compensationInr: 5000 });
    expect(assessAirline({ ...base, basicFareInr: 9000, fuelChargeInr: 1000, blockMinutes: 120 })).toMatchObject({ compensationInr: 7500 });
  });

  it("pays nothing when the passenger was told two weeks or more ahead", () => {
    expect(assessAirline({ ...base, informedHoursBefore: 14 * 24, basicFareInr: 9000, fuelChargeInr: 1000, blockMinutes: 90 })).toMatchObject({
      compensationInr: 0,
    });
  });

  it("pays nothing in extraordinary circumstances, with no contact details given, or when an alternate was accepted", () => {
    const facts = { ...base, basicFareInr: 9000, fuelChargeInr: 1000, blockMinutes: 90 };
    expect(assessAirline({ ...facts, extraordinary: true })).toMatchObject({ compensationInr: 0, reason: "extraordinary" });
    expect(assessAirline({ ...facts, contactGiven: false })).toMatchObject({ compensationInr: 0, reason: "no_contact" });
    expect(assessAirline({ ...facts, alternateAccepted: true })).toMatchObject({ compensationInr: 0, reason: "alternate_accepted" });
  });

  it("still owes the full ticket refund even when no compensation is due", () => {
    expect(assessAirline({ ...base, informedHoursBefore: 400, basicFareInr: 9000, fuelChargeInr: 1000, blockMinutes: 90 })).toMatchObject({
      refundTicket: true,
    });
  });
});
