import { describe, expect, it } from "vitest";
import { BANKS, clockHref, fraudPages, parseFraudRoute } from "../src/lib/fraud/banks";

describe("fraud pages", () => {
  const pages = fraudPages();

  it("has one page per bank and kind of fraud, with unique paths and slugs", () => {
    expect(pages).toHaveLength(BANKS.length * 4);
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length);
    expect(new Set(BANKS.map((b) => b.slug)).size).toBe(BANKS.length);
  });

  it("round-trips every page through its route", () => {
    for (const page of pages) {
      const [, , bank, type] = page.path.split("/");
      expect(parseFraudRoute(bank, type)).toEqual(page);
    }
  });

  it("rejects unknown banks and types", () => {
    expect(parseFraudRoute("nope", "upi-fraud")).toBeNull();
    expect(parseFraudRoute("sbi", "wallet-fraud")).toBeNull();
  });

  it("opens the clock with the bank and type chosen", () => {
    expect(clockHref(parseFraudRoute("sbi", "credit-card-fraud")!)).toBe("/fraud?bank=sbi&type=credit_card");
  });
});
