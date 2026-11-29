import { CategorySchema, TEMPLATE_CATEGORY, TemplateIdSchema, type Category, type Platform, type TemplateId } from "@nyaypatra/core";
import { formConfig } from "./intake/form-config";

/**
 * Reads /new/[category]?template=... . An unknown category is a 404 (null). A template that is
 * unknown, from another category, or repeated is ignored rather than an error.
 */
export function parseNewRoute(
  category: string,
  template: string | string[] | undefined,
  platform?: string | string[] | undefined
): { category: Category; templateId?: TemplateId; platform?: Platform } | null {
  const parsedCategory = CategorySchema.safeParse(category);
  if (!parsedCategory.success) return null;
  const route = { category: parsedCategory.data };
  if (typeof template !== "string") return route;
  const parsedTemplate = TemplateIdSchema.safeParse(template);
  if (!parsedTemplate.success || TEMPLATE_CATEGORY[parsedTemplate.data] !== route.category) return route;
  const templateId = parsedTemplate.data;
  // A company is pre-picked only when the form offers it for this situation; "other" is never pre-picked.
  const known = typeof platform === "string" ? formConfig(templateId).platforms.find((p) => p === platform && p !== "other") : undefined;
  return known ? { ...route, templateId, platform: known } : { ...route, templateId };
}
