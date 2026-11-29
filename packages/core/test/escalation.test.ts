import { describe, expect, it } from "vitest";
import { escalationSteps, generatePacket, loadCompanyCatalog, type Intake } from "../src";

const NOW = new Date("2026-09-19T06:30:00Z");
const intake: Intake = {
  category: "food",
  templateId: "food_missing_item",
  locale: "en",
  platform: "swiggy",
  orderId: "SW123",
  amountInr: 340,
  paidOn: "2026-09-18",
  whatHappened: "The paneer roll was missing from my order.",
  desiredRemedy: "full_refund_original_mode",
  deadlineDays: 7,
};

describe("grievance officer letter and escalation dates", () => {
  const packet = generatePacket(intake, loadCompanyCatalog(), NOW);

  it("cites rule 4(5) and names the company and order, in both languages", () => {
    const letter = packet.artifacts.grievanceLetter!;
    expect(letter.body.en).toContain("Rule 4(5)");
    expect(letter.body.en).toContain("Swiggy Limited");
    expect(letter.body.en).toContain("SW123");
    expect(letter.body.hi).toContain("4(5)");
    expect(letter.body.hi).toContain("SW123");
  });

  it("dates the path from the reply-by date: 48 hours and one month later", () => {
    const byId = Object.fromEntries(escalationSteps(packet).map((s) => [s.id, s.date]));
    expect(byId.company_reply).toEqual({ y: 2026, m: 9, d: 26 });
    expect(byId.no_acknowledgement).toEqual({ y: 2026, m: 9, d: 28 });
    expect(byId.not_resolved).toEqual({ y: 2026, m: 10, d: 26 });
  });

  it("has nothing for UPI disputes, which go to the bank", () => {
    const upi = generatePacket(
      { ...intake, category: "upi", templateId: "upi_double_debit", platform: "gpay" },
      loadCompanyCatalog(),
      NOW,
    );
    expect(upi.artifacts.grievanceLetter).toBeUndefined();
    expect(escalationSteps(upi)).toEqual([]);
  });
});
