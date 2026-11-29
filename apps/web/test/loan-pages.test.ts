import { describe, expect, it } from "vitest";
import { BANKS } from "../src/lib/fraud/banks";
import { kitHref, loanPages, parseLoanRoute } from "../src/lib/loans/pages";

describe("loan closed pages", () => {
  const pages = loanPages();

  it("has one page per bank and issue, with unique paths", () => {
    expect(pages).toHaveLength(BANKS.length * 3);
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length);
  });

  it("round-trips every page through its route and rejects unknown ones", () => {
    for (const page of pages) {
      const [, , bank, issue] = page.path.split("/");
      expect(parseLoanRoute(bank, issue)).toEqual(page);
    }
    expect(parseLoanRoute("sbi", "nope")).toBeNull();
    expect(parseLoanRoute("nope", "credit-report-error")).toBeNull();
  });

  it("opens the kit on the right tab and loan kind", () => {
    expect(kitHref(parseLoanRoute("sbi", "vehicle-noc-not-given")!)).toBe("/loan-closed?bank=sbi&tab=documents&loan=vehicle");
    expect(kitHref(parseLoanRoute("sbi", "credit-report-error")!)).toBe("/loan-closed?bank=sbi&tab=credit");
  });
});
