import type { MetadataRoute } from "next";
import { fraudPages } from "@/lib/fraud/banks";
import { seoPages } from "@/lib/seo-pages";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const fixed = ["/", "/fraud", "/how-it-works", "/help", "/legal/disclaimer", "/legal/privacy", "/legal/terms"];
  return [
    ...fixed.map((path) => ({ url: `${base}${path}`, priority: path === "/" ? 1 : 0.5 })),
    ...seoPages().map((p) => ({ url: `${base}${p.path}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...fraudPages().map((p) => ({ url: `${base}${p.path}`, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
