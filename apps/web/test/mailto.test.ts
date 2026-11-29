import { describe, it, expect } from "vitest";
import { buildMailto, MAILTO_LIMIT } from "../src/lib/mailto";

describe("buildMailto", () => {
  it("puts the whole letter and the company address in the link when it fits", () => {
    const m = buildMailto({ to: "grievance.officer@flipkart.com", subject: "Order OD1", body: "Dear team,\nPlease refund.", fallbackBody: "note" });
    expect(m.bodyIncluded).toBe(true);
    expect(m.href.startsWith("mailto:grievance.officer@flipkart.com?subject=Order%20OD1&body=")).toBe(true);
    expect(decodeURIComponent(m.href.split("body=")[1])).toBe("Dear team,\r\nPlease refund.");
  });

  it("leaves the recipient blank when the company address is not known", () => {
    expect(buildMailto({ subject: "s", body: "b", fallbackBody: "n" }).href.startsWith("mailto:?subject=")).toBe(true);
  });

  it("falls back to the short note when the letter would be cut off", () => {
    const m = buildMailto({ to: "a@b.in", subject: "s", body: "म".repeat(1200), fallbackBody: "[paste here]" });
    expect(m.bodyIncluded).toBe(false);
    expect(m.href.length).toBeLessThanOrEqual(MAILTO_LIMIT);
    expect(decodeURIComponent(m.href.split("body=")[1])).toBe("[paste here]");
  });
});
