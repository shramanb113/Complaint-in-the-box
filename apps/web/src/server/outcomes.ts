import "server-only";

import { z } from "zod";
import { TEMPLATE_CATEGORY } from "@nyaypatra/core";
import { PLATFORM_NAMES } from "@/lib/intake/platforms";

/** Amounts are kept as a band, never the exact figure: the point is a rough sense of what people recover. */
export const AMOUNT_BANDS = ["under_500", "500_2000", "2000_10000", "over_10000"] as const;
export const RESULTS = ["yes", "partly", "no"] as const;
export const STEPS = ["chat", "grievance_officer", "helpline", "commission", "other"] as const;

export type OutcomeBand = (typeof AMOUNT_BANDS)[number];

/** Nothing in here can identify a person or a letter: no id, no address, no free text. */
export interface Outcome {
  company: string;
  situation: string;
  result: (typeof RESULTS)[number];
  step: (typeof STEPS)[number];
  amountBand: OutcomeBand | null;
  reportedAt: Date;
}

const COMPANIES = Object.keys(PLATFORM_NAMES);
const SITUATIONS = Object.keys(TEMPLATE_CATEGORY);

const OutcomeInput = z.object({
  company: z.string().refine((v) => COMPANIES.includes(v)),
  situation: z.string().refine((v) => SITUATIONS.includes(v)),
  result: z.enum(RESULTS),
  step: z.enum(STEPS),
  amountBand: z.enum(AMOUNT_BANDS).optional(),
});

/** Parses a submitted form. Anything outside the fixed lists is rejected rather than stored. */
export function parseOutcome(raw: Record<string, unknown>, now: Date): Outcome | undefined {
  const cleaned = Object.fromEntries(Object.entries(raw).filter(([, v]) => v !== "" && v !== undefined));
  const parsed = OutcomeInput.safeParse(cleaned);
  if (!parsed.success) return undefined;
  const { amountBand, ...rest } = parsed.data;
  // The amount means nothing when nothing came back.
  return { ...rest, amountBand: rest.result === "no" ? null : (amountBand ?? null), reportedAt: now };
}
