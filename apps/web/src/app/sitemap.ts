import type { MetadataRoute } from "next";
import { seoPages } from "@/lib/seo-pages";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const fixed = ["/", "/how-it-works", "/help", "/legal/disclaimer", "/legal/privacy", "/legal/terms"];
  return [
    ...fixed.map((path) => ({ url: `${base}${path}`, priority: path === "/" ? 1 : 0.5 })),
    ...seoPages().map((p) => ({ url: `${base}${p.path}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
