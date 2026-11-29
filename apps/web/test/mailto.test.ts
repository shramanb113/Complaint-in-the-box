import { describe, it, expect } from "vitest";
import { buildEmailLinks, buildMailto, MAILTO_LIMIT, WEB_COMPOSE_LIMIT } from "../src/lib/mailto";

const bodyOf = (href: string) => decodeURIComponent(new URL(href.replace(/^mailto:/, "mailto://x/")).searchParams.get("body") ?? "");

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

  it("keeps the mail-app link short enough for Windows, using the note for a long letter", () => {
    const m = buildMailto({ to: "a@b.in", subject: "s", body: "a long letter ".repeat(200), fallbackBody: "[paste here]" });
    expect(m.bodyIncluded).toBe(false);
    expect(m.href.length).toBeLessThanOrEqual(MAILTO_LIMIT);
    expect(decodeURIComponent(m.href.split("body=")[1])).toBe("[paste here]");
  });
});

describe("buildEmailLinks", () => {
  it("offers Gmail and Outlook on the web, which take a letter too long for the mail app", () => {
    const body = "a long letter ".repeat(200);
    const links = buildEmailLinks({ to: "a@b.in", subject: "Fraud", body, fallbackBody: "[paste here]" });
    expect(links.app.bodyIncluded).toBe(false);
    expect(links.gmail.bodyIncluded).toBe(true);
    expect(links.gmail.href.startsWith("https://mail.google.com/mail/?view=cm&fs=1&to=a@b.in&su=Fraud&body=")).toBe(true);
    expect(links.outlook.href.startsWith("https://outlook.live.com/mail/0/deeplink/compose?to=a@b.in&subject=Fraud&body=")).toBe(true);
    expect(bodyOf(links.gmail.href)).toBe(body);
  });

  it("falls back to the note on the web too when a letter is extremely long", () => {
    const links = buildEmailLinks({ subject: "s", body: "म".repeat(1200), fallbackBody: "[paste here]" });
    expect(links.gmail.bodyIncluded).toBe(false);
    expect(links.gmail.href.length).toBeLessThanOrEqual(WEB_COMPOSE_LIMIT);
  });
});
