import { describe, expect, it } from "vitest";
import { assessFailedTransaction, buildFailedTransactionLetter } from "../src";

// RBI/2019-20/67 (20 Sep 2019) Annex: T is the transaction date as a calendar date; Rs 100 per day beyond the limit.
describe("assessFailedTransaction", () => {
  it("gives UPI debited-but-not-credited until T+1 and owes Rs 100 for each day after", () => {
    const result = assessFailedTransaction({ channel: "upi_not_credited", transactionOn: "2026-11-10", today: "2026-11-14" });
    expect(result).toMatchObject({ dueOn: "2026-11-11", delayDays: 3, compensationInr: 300 });
  });

  it("gives ATM cash-not-dispensed until T+5", () => {
    const result = assessFailedTransaction({ channel: "atm", transactionOn: "2026-11-10", today: "2026-11-20" });
    expect(result).toMatchObject({ dueOn: "2026-11-15", delayDays: 5, compensationInr: 500 });
  });

  it("uses T+5 for card shop and online payments with no confirmation, and for UPI merchant payments", () => {
    for (const channel of ["card_pos", "card_online", "upi_merchant"] as const) {
      expect(assessFailedTransaction({ channel, transactionOn: "2026-11-10", today: "2026-11-15" }).dueOn, channel).toBe("2026-11-15");
    }
  });

  it("uses T+1 for IMPS and card-to-card", () => {
    for (const channel of ["imps", "card_to_card"] as const) {
      expect(assessFailedTransaction({ channel, transactionOn: "2026-11-10", today: "2026-11-11" }).dueOn, channel).toBe("2026-11-11");
    }
  });

  it("owes nothing on the due date itself or before it", () => {
    expect(assessFailedTransaction({ channel: "upi_not_credited", transactionOn: "2026-11-10", today: "2026-11-11" })).toMatchObject({
      delayDays: 0,
      compensationInr: 0,
    });
    expect(assessFailedTransaction({ channel: "atm", transactionOn: "2026-11-10", today: "2026-11-10" }).delayDays).toBe(0);
  });

  it("stops counting on the day the money was reversed, even if that was late", () => {
    const result = assessFailedTransaction({ channel: "upi_not_credited", transactionOn: "2026-11-10", today: "2026-11-30", reversedOn: "2026-11-14" });
    expect(result).toMatchObject({ delayDays: 3, compensationInr: 300 });
  });

  it("crosses a month end by calendar days", () => {
    expect(assessFailedTransaction({ channel: "atm", transactionOn: "2026-11-28", today: "2026-12-04" }).dueOn).toBe("2026-12-03");
  });
});

describe("buildFailedTransactionLetter", () => {
  const facts = { channel: "upi_not_credited" as const, transactionOn: "2026-11-10", today: "2026-11-14" };

  it("states the deadline, the days late and the Rs 100 a day, and asks for it without a complaint being needed", () => {
    const letter = buildFailedTransactionLetter(facts, assessFailedTransaction(facts), { bank: "HDFC Bank", reference: "UTR123456789012", amountInr: 2500 });
    expect(letter.en).toContain("₹300");
    expect(letter.en).toContain("11 Nov 2026");
    expect(letter.en).toContain("RBI/2019-20/67");
    expect(letter.en).toContain("UTR123456789012");
    expect(letter.hi).toContain("₹300");
  });

  it("asks only for the reversal when no compensation is due yet", () => {
    const early = { channel: "upi_not_credited" as const, transactionOn: "2026-11-10", today: "2026-11-11" };
    const letter = buildFailedTransactionLetter(early, assessFailedTransaction(early), { bank: "HDFC Bank", amountInr: 2500 });
    expect(letter.en).not.toContain("₹0");
    expect(letter.en).toMatch(/reverse/i);
  });
});
