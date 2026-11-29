import { describe, expect, it } from "vitest";
import { addBankWorkingDays, assessFraud, buildFraudLetter, smallValueCompensation, type FraudFacts } from "../src/fraud";

const base: FraudFacts = {
  occurredOn: "2027-01-10",
  instrument: "upi",
  cause: "not_shared",
  bankKind: "commercial",
  accountKind: "savings",
  grossLossInr: 40_000,
  recoveredInr: 0,
  claimedSmallValueBefore: false,
};
const NOW = new Date("2027-01-11T06:30:00Z");

describe("assessFraud, new rules (on or after 1 Jan 2027)", () => {
  it("picks the regime by transaction date", () => {
    expect(assessFraud(base, NOW).regime).toBe("2027");
    expect(assessFraud({ ...base, occurredOn: "2026-12-31" }, NOW).regime).toBe("2017");
  });

  it("gives zero liability when a third-party breach is reported within five calendar days", () => {
    const a = assessFraud({ ...base, reportedToBankOn: "2027-01-15" }, NOW);
    expect(a.reportBy).toBe("2027-01-15");
    expect(a.reportedInTime).toBe(true);
    expect(a.outcome).toEqual({ kind: "zero_liability" });
  });

  it("falls to the bank's policy one day late", () => {
    const a = assessFraud({ ...base, reportedToBankOn: "2027-01-16" }, NOW);
    expect(a.reportedInTime).toBe(false);
    expect(a.outcome).toEqual({ kind: "bank_policy" });
  });

  it("judges an unreported fraud as of today", () => {
    expect(assessFraud(base, NOW).outcome).toEqual({ kind: "zero_liability" });
    expect(assessFraud(base, new Date("2027-01-20T06:30:00Z")).outcome).toEqual({ kind: "bank_policy" });
  });

  it("leaves the loss before reporting with a customer who shared an OTP", () => {
    expect(assessFraud({ ...base, cause: "shared", reportedToBankOn: "2027-01-10" }, NOW).outcome).toEqual({
      kind: "customer_until_reported",
    });
  });

  it("sets bank dates: 45-day resolution, and a 5-day shadow credit for credit cards only", () => {
    const upi = assessFraud({ ...base, reportedToBankOn: "2027-01-11" }, NOW);
    expect(upi.bank).toEqual({ resolveBy: "2027-02-25" });
    const card = assessFraud({ ...base, instrument: "credit_card", reportedToBankOn: "2027-01-11" }, NOW);
    expect(card.bank).toEqual({ shadowCreditBy: "2027-01-16", resolveBy: "2027-02-25" });
  });

  it("opens the Ombudsman 30 days after the bank was told, for 90 days", () => {
    expect(assessFraud({ ...base, reportedToBankOn: "2027-01-11" }, NOW).ombudsman).toEqual({
      canFileFrom: "2027-02-10",
      fileBy: "2027-05-11",
    });
  });

  it("marks which banks the checked text covers", () => {
    expect(assessFraud(base, NOW).coverage).toBe("checked");
    expect(assessFraud({ ...base, bankKind: "rrb_or_cooperative" }, NOW).coverage).toBe("similar_rules_not_checked");
    expect(assessFraud({ ...base, bankKind: "nbfc_or_wallet" }, NOW).coverage).toBe("not_covered");
  });
});

describe("small-value compensation (para 76T)", () => {
  const shared: FraudFacts = {
    ...base,
    cause: "shared",
    reportedToBankOn: "2027-01-11",
    reportedToCybercrimeOn: "2027-01-11",
  };

  it("pays 85% of the net loss, capped at Rs 25,000", () => {
    expect(smallValueCompensation({ ...shared, grossLossInr: 10_000 })).toEqual({ eligible: true, amountInr: 8_500, blocks: [] });
    expect(smallValueCompensation({ ...shared, grossLossInr: 40_000, recoveredInr: 10_000 }).amountInr).toBe(25_000);
    expect(smallValueCompensation({ ...shared, grossLossInr: 20_000, recoveredInr: 5_000 }).amountInr).toBe(12_750);
  });

  it("refuses losses over Rs 50,000, late reports, repeat claims and old-rule frauds", () => {
    expect(smallValueCompensation({ ...shared, grossLossInr: 50_001 }).blocks).toContain("loss_too_big");
    expect(smallValueCompensation({ ...shared, reportedToCybercrimeOn: undefined }).blocks).toContain("not_reported_in_time");
    expect(smallValueCompensation({ ...shared, reportedToBankOn: "2027-01-16" }).blocks).toContain("not_reported_in_time");
    expect(smallValueCompensation({ ...shared, claimedSmallValueBefore: true }).blocks).toContain("claimed_before");
    expect(smallValueCompensation({ ...shared, occurredOn: "2026-12-30" }).blocks).toContain("not_new_rules");
    expect(smallValueCompensation({ ...shared, occurredOn: "2028-01-02", reportedToBankOn: "2028-01-02", reportedToCybercrimeOn: "2028-01-02" }).blocks).toContain("scheme_ended");
  });
});

describe("assessFraud, 2017 rules", () => {
  const old: FraudFacts = { ...base, occurredOn: "2026-11-02" }; // a Monday

  it("counts bank working days, skipping Sundays and the 2nd and 4th Saturdays", () => {
    // Sat 14 Nov 2026 is the 2nd Saturday; Sun 15 Nov is a Sunday.
    expect(addBankWorkingDays("2026-11-12", 2)).toBe("2026-11-16");
    expect(addBankWorkingDays("2026-11-06", 1)).toBe("2026-11-07"); // 1st Saturday is open
  });

  it("gives zero liability within 3 working days, the Table 1 cap within 7, then bank policy", () => {
    const now = new Date("2026-11-20T06:30:00Z");
    expect(assessFraud({ ...old, reportedToBankOn: "2026-11-05" }, now).outcome).toEqual({ kind: "zero_liability" });
    expect(assessFraud({ ...old, reportedToBankOn: "2026-11-06" }, now).outcome).toEqual({ kind: "capped", capInr: 10_000 });
    expect(assessFraud({ ...old, accountKind: "basic_savings", reportedToBankOn: "2026-11-06" }, now).outcome).toEqual({ kind: "capped", capInr: 5_000 });
    expect(assessFraud({ ...old, reportedToBankOn: "2026-11-12" }, now).outcome).toEqual({ kind: "bank_policy" });
  });

  it("gives 10 working days for the shadow credit and 90 days to resolve", () => {
    const a = assessFraud({ ...old, reportedToBankOn: "2026-11-03" }, new Date("2026-11-04T06:30:00Z"));
    expect(a.bank).toEqual({ shadowCreditBy: "2026-11-16", resolveBy: "2027-02-01" });
  });
});

describe("buildFraudLetter", () => {
  const facts: FraudFacts = { ...base, reportedToBankOn: "2027-01-11", reportedToCybercrimeOn: "2027-01-11" };
  const letter = buildFraudLetter(facts, assessFraud(facts, NOW), {
    bankName: "Sample Bank",
    customerName: "Asha Verma",
    accountLast4: "4321",
    transactionRef: "UPI123456",
    cybercrimeRef: "NCRP-99",
  });

  it("states the facts, the rule and the dates in English and Hindi", () => {
    expect(letter.body.en).toContain("ending 4321");
    expect(letter.body.en).toContain("RBI/2026-27/167");
    expect(letter.body.en).toContain("NCRP-99");
    expect(letter.body.en).toContain("reverse ₹40,000");
    expect(letter.body.en).toContain("25 Feb 2027");
    expect(letter.body.hi).toContain("RBI/2026-27/167");
    expect(letter.subject.hi).toMatch(/[ऀ-ॿ]/);
  });

  it("never leaves a blank or placeholder", () => {
    for (const text of [letter.body.en, letter.body.hi, letter.subject.en, letter.subject.hi]) {
      expect(text).not.toMatch(/undefined|null|\{\{|\[\[/);
    }
  });
});
