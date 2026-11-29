import { describe, expect, it } from "vitest";
import { assessCreditDispute, assessDocuments, buildCreditLetter, buildDocumentLetter, type DocumentFacts } from "../src/loans";

const NOW = new Date("2026-11-29T06:30:00Z"); // 29 Nov 2026 in IST

describe("assessDocuments", () => {
  const base: DocumentFacts = { lenderKind: "commercial", loanKind: "home", closedOn: "2026-10-01", lost: false };

  it("gives the bank 30 days, then counts Rs 5,000 for each day late", () => {
    const a = assessDocuments(base, NOW);
    expect(a.returnBy).toBe("2026-10-31");
    expect(a.daysLate).toBe(29);
    expect(a.compensationInr).toBe(145_000);
    expect(a.stillWaiting).toBe(true);
  });

  it("is not late on or before the due date", () => {
    expect(assessDocuments({ ...base, closedOn: "2026-11-15" }, NOW).daysLate).toBe(0);
    expect(assessDocuments({ ...base, returnedOn: "2026-10-31" }, NOW).daysLate).toBe(0);
  });

  it("stops the count on the day the documents came back", () => {
    const a = assessDocuments({ ...base, returnedOn: "2026-11-05" }, NOW);
    expect(a.daysLate).toBe(5);
    expect(a.compensationInr).toBe(25_000);
    expect(a.stillWaiting).toBe(false);
  });

  it("allows 60 days in all when the documents were lost", () => {
    const a = assessDocuments({ ...base, lost: true }, NOW);
    expect(a.returnBy).toBe("2026-11-30");
    expect(a.daysLate).toBe(0);
  });

  it("does not apply the rule to releases due before 1 Dec 2023", () => {
    const a = assessDocuments({ ...base, closedOn: "2023-10-15", returnedOn: "2024-01-15" }, NOW);
    expect(a.ruleApplies).toBe(false);
    expect(a.compensationInr).toBe(0);
  });

  it("opens the Ombudsman 30 days after the first written complaint", () => {
    expect(assessDocuments({ ...base, complainedOn: "2026-11-01" }, NOW).ombudsman).toEqual({ canFileFrom: "2026-12-01", fileBy: "2027-03-01" });
  });

  it("marks lenders outside the checked text", () => {
    expect(assessDocuments({ ...base, lenderKind: "other" }, NOW).coverage).toBe("not_checked");
  });
});

describe("assessCreditDispute", () => {
  it("gives 30 days, 21 of them to the lender, then Rs 100 a day", () => {
    const a = assessCreditDispute({ lenderKind: "commercial", complainedOn: "2026-10-01" }, NOW);
    expect(a.lenderBy).toBe("2026-10-22");
    expect(a.resolveBy).toBe("2026-10-31");
    expect(a.daysLate).toBe(29);
    expect(a.compensationInr).toBe(2_900);
  });

  it("stops at the resolution date", () => {
    expect(assessCreditDispute({ lenderKind: "commercial", complainedOn: "2026-10-01", resolvedOn: "2026-11-10" }, NOW).compensationInr).toBe(1_000);
  });
});

describe("letters", () => {
  const facts: DocumentFacts = { lenderKind: "commercial", loanKind: "vehicle", closedOn: "2026-10-01", lost: false };
  const doc = buildDocumentLetter(facts, assessDocuments(facts, NOW), {
    lenderName: "Sample Bank",
    customerName: "Asha Verma",
    loanAccount: "LN123",
    vehicleNumber: "WB01AB1234",
  });

  it("states the rule, the days late and the money owed", () => {
    expect(doc.body.en).toContain("paragraphs 354 to 360");
    expect(doc.body.en).toContain("29 days late");
    expect(doc.body.en).toContain("₹1,45,000");
    expect(doc.body.en).toContain("Form 35");
    expect(doc.body.en).toContain("WB01AB1234");
    expect(doc.subject.hi).toMatch(/[ऀ-ॿ]/);
  });

  it("writes the credit report letter with the Rs 100 a day rule", () => {
    const c = { lenderKind: "commercial" as const, complainedOn: "2026-10-01" };
    const l = buildCreditLetter(c, assessCreditDispute(c, NOW), {
      lenderName: "Sample Bank",
      customerName: "Asha Verma",
      errorDescription: "a closed loan still shows as overdue.",
    });
    expect(l.body.en).toContain("paragraph 35");
    expect(l.body.en).toContain("₹2,900");
    expect(l.body.hi).toContain("₹2,900");
  });

  it("never leaves a blank or placeholder", () => {
    for (const text of [doc.body.en, doc.body.hi, doc.subject.en, doc.subject.hi]) {
      expect(text).not.toMatch(/undefined|null|\{\{/);
    }
  });
});
