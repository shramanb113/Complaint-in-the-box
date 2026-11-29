"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { clientIp, hashIp } from "@/server/ip";
import { logFailure } from "@/server/log-failure";
import { parseOutcome } from "@/server/outcomes";
import { getServices } from "@/server/services";

/**
 * Form action behind "Tell us how it went". Stores one anonymous row: the company, the kind of problem,
 * whether money came back, where it was settled and a rough amount band. Nothing that could identify the
 * person or their letter is read from the form or kept.
 */
export async function reportOutcome(formData: FormData): Promise<void> {
  if (!formData.get("company") || !formData.get("situation")) redirect("/outcome?error=missing");
  const parsed = parseOutcome(
    {
      company: formData.get("company"),
      situation: formData.get("situation"),
      result: formData.get("result"),
      step: formData.get("step"),
      amountBand: formData.get("amountBand"),
    },
    new Date()
  );
  if (!parsed) redirect("/outcome?error=1");

  const services = getServices();
  try {
    // Same hourly limit as the letter form, on a separate key so one cannot use up the other.
    const hit = await services.limiter.hit(`outcome:${hashIp(clientIp(await headers(), services.trustProxyHops), services.ipHashSalt)}`);
    if (!hit.allowed) redirect("/outcome?error=limit");
  } catch (error) {
    if (isRedirect(error)) throw error;
    logFailure("rate limiter unavailable, allowing the outcome", error);
  }

  try {
    await services.outcomes.save(parsed);
  } catch (error) {
    logFailure("could not save the outcome", error);
    redirect("/outcome?error=save");
  }
  redirect("/outcome?done=1");
}

function isRedirect(error: unknown): boolean {
  return typeof error === "object" && error !== null && "digest" in error && String((error as { digest: unknown }).digest).startsWith("NEXT_REDIRECT");
}
