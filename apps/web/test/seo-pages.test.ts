import { describe, it, expect } from "vitest";
import { TEMPLATE_CATEGORY } from "@nyaypatra/core";
import { formConfig } from "../src/lib/intake/form-config";
import { PROBLEM_SLUG, parseSeoRoute, relatedPages, seoPages, startHref } from "../src/lib/seo-pages";
import { siteUrl } from "../src/lib/site";
import { parseNewRoute } from "../src/lib/new-route";

describe("seoPages", () => {
  const pages = seoPages();

  it("covers every company the form offers for every situation, and nothing else", () => {
    const expected = Object.keys(PROBLEM_SLUG).flatMap((id) =>
      formConfig(id as keyof typeof PROBLEM_SLUG).platforms.filter((p) => p !== "other")
    );
    expect(pages).toHaveLength(expected.length);
    expect(pages.length).toBeGreaterThanOrEqual(50);
  });

  it("has unique paths and unique problem slugs", () => {
    expect(new Set(pages.map((p) => p.path)).size).toBe(pages.length);
    expect(new Set(Object.values(PROBLEM_SLUG)).size).toBe(Object.keys(PROBLEM_SLUG).length);
  });

  it("round-trips every page through parseSeoRoute", () => {
    for (const page of pages) {
      const [, , platform, problem] = page.path.split("/");
      expect(parseSeoRoute(platform, problem)).toEqual(page);
    }
  });

  it("rejects pairs the form would not offer", () => {
    expect(parseSeoRoute("swiggy", "order-not-delivered")).toBeNull();
    expect(parseSeoRoute("flipkart", "nope")).toBeNull();
    expect(parseSeoRoute("other", "order-not-delivered")).toBeNull();
  });

  it("links every page to a form route that pre-picks its company", () => {
    for (const page of pages) {
      const url = new URL(startHref(page), "https://x.test");
      const route = parseNewRoute(
        url.pathname.split("/")[2],
        url.searchParams.get("template") ?? undefined,
        url.searchParams.get("platform") ?? undefined
      );
      expect(route).toEqual({ category: TEMPLATE_CATEGORY[page.templateId], templateId: page.templateId, platform: page.platform });
    }
  });

  it("relates a page to its siblings but never to itself", () => {
    const page = pages[0];
    const { sameCompany, sameProblem } = relatedPages(page);
    expect([...sameCompany, ...sameProblem].some((p) => p.path === page.path)).toBe(false);
  });
});

describe("siteUrl", () => {
  it("uses SITE_URL when it is a bare origin, trimming a trailing slash", () => {
    expect(siteUrl({ SITE_URL: " https://example.in/ " })).toBe("https://example.in");
  });
  it("falls back to the default for blank or malformed values", () => {
    expect(siteUrl({})).toBe("https://nyaypatra.vercel.app");
    expect(siteUrl({ SITE_URL: "example.in" })).toBe("https://nyaypatra.vercel.app");
    expect(siteUrl({ SITE_URL: "https://example.in/path" })).toBe("https://nyaypatra.vercel.app");
  });
});
