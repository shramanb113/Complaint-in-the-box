import { TEMPLATE_CATEGORY, type Category, type Platform, type TemplateId } from "@nyaypatra/core";
import { formConfig } from "./intake/form-config";

export type NamedPlatform = Exclude<Platform, "other">;

/** The URL word for each situation. Changing one moves a page that may already be indexed, so treat these as permanent. */
export const PROBLEM_SLUG: Record<TemplateId, string> = {
  ecom_wrong_item: "wrong-item-delivered",
  ecom_not_delivered: "order-not-delivered",
  ecom_damaged: "damaged-item",
  ecom_refund_to_wallet: "refund-to-wallet",
  ecom_seller_ghosted: "seller-not-replying",
  upi_debit_merchant_no_credit: "upi-debited-not-received",
  upi_double_debit: "upi-charged-twice",
  food_missing_item: "missing-item",
  food_wrong_item: "wrong-item",
  fee_drip_pricing: "hidden-charges",
};

const TEMPLATE_BY_SLUG = new Map<string, TemplateId>(
  (Object.entries(PROBLEM_SLUG) as [TemplateId, string][]).map(([id, slug]) => [slug, id])
);

export interface SeoPage {
  platform: NamedPlatform;
  templateId: TemplateId;
  category: Category;
  /** e.g. /help/flipkart/order-not-delivered */
  path: string;
}

function page(platform: NamedPlatform, templateId: TemplateId): SeoPage {
  return {
    platform,
    templateId,
    category: TEMPLATE_CATEGORY[templateId],
    path: `/help/${platform}/${PROBLEM_SLUG[templateId]}`,
  };
}

/**
 * Every company x problem pair the intake form can actually handle. The form's own platform list per
 * template is the source of truth, so a page can never promise a combination the form would refuse.
 */
export function seoPages(): SeoPage[] {
  const pages: SeoPage[] = [];
  for (const templateId of Object.keys(PROBLEM_SLUG) as TemplateId[]) {
    for (const platform of formConfig(templateId).platforms) {
      if (platform !== "other") pages.push(page(platform, templateId));
    }
  }
  return pages;
}

/** Reads /help/[platform]/[problem]. Anything that is not a real pair is null (a 404). */
export function parseSeoRoute(platform: string, problem: string): SeoPage | null {
  const templateId = TEMPLATE_BY_SLUG.get(problem);
  if (!templateId) return null;
  const found = formConfig(templateId).platforms.find((candidate) => candidate !== "other" && candidate === platform);
  return found && found !== "other" ? page(found, templateId) : null;
}

/** Links to put under a page: the same company's other problems, and the same problem on other apps. */
export function relatedPages(current: SeoPage): { sameCompany: SeoPage[]; sameProblem: SeoPage[] } {
  const all = seoPages();
  return {
    sameCompany: all.filter((p) => p.platform === current.platform && p.templateId !== current.templateId),
    sameProblem: all.filter((p) => p.templateId === current.templateId && p.platform !== current.platform),
  };
}

/** The intake form link that skips the pick-a-company step. */
export function startHref(current: SeoPage): string {
  return `/new/${current.category}?template=${current.templateId}&platform=${current.platform}`;
}
