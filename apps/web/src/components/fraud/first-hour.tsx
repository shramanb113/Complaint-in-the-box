"use client";

import { Button } from "@nyaypatra/ui";
import { track } from "@/lib/analytics/track";
import { fill } from "@/lib/i18n/define";
import type { FraudStrings } from "@/lib/i18n/messages/fraud";

/** The five things to do in the first hour, with a WhatsApp share so a victim's family can pass it on. */
export function FirstHour({ strings: t, url }: { strings: FraudStrings["firstHour"]; url: string }) {
  const shareHref = `https://wa.me/?text=${encodeURIComponent(fill(t.shareText, { url }))}`;
  return (
    <section aria-labelledby="first-hour" className="rounded-card border-[3px] border-ink bg-turmeric p-5 shadow-hard">
      <h2 id="first-hour" className="font-display text-2xl font-extrabold tracking-tight">
        {t.title}
      </h2>
      <ol className="mt-3 flex list-decimal flex-col gap-2 pl-6 text-base font-semibold">
        {t.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
      <Button asChild variant="secondary" className="mt-4">
        <a href={shareHref} target="_blank" rel="noopener noreferrer" onClick={() => track("fraud_steps_shared", {})}>
          {t.share}
        </a>
      </Button>
    </section>
  );
}
