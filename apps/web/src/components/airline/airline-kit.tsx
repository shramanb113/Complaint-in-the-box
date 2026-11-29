"use client";

import { useMemo, useState } from "react";
import { CopyButton, DateField, Field, Input, MoneyField } from "@nyaypatra/ui";
import {
  assessAirline,
  buildAirlineLetter,
  formatInr,
  formatYMDEn,
  formatYMDHi,
  ymdFromISODate,
  type AirlineFacts,
} from "@nyaypatra/core";
import { track } from "@/lib/analytics/track";
import { fill } from "@/lib/i18n/define";
import type { UiLocale } from "@/lib/i18n/locale";
import type { AirlineStrings } from "@/lib/i18n/messages/airline";

type Situation = "refund" | "denied_boarding" | "cancellation";

interface Props {
  locale: UiLocale;
  strings: AirlineStrings;
  today: string;
  initialSituation?: Situation;
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const BLOCK_MINUTES = { short: 60, medium: 90, long: 150 } as const;
const select = "min-h-11 w-full rounded-field border-[2.5px] border-ink bg-white px-3 text-base font-semibold";
const box = "rounded-card border-[3px] border-ink p-4 shadow-hard";

const toRupees = (value: string): number => {
  const n = Number(value.replace(/[^\d]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export function AirlineKit({ locale, strings: t, today, initialSituation = "refund" }: Props) {
  const f = t.form;
  const fmt = (iso: string) => (locale === "hi" ? formatYMDHi : formatYMDEn)(ymdFromISODate(iso));

  const [situation, setSituation] = useState<Situation>(initialSituation);
  const [airline, setAirline] = useState("");
  const [pnr, setPnr] = useState("");
  const [name, setName] = useState("");
  const [paidBy, setPaidBy] = useState<"card" | "cash" | "agent">("card");
  const [cancelledOn, setCancelledOn] = useState("");
  const [fare, setFare] = useState("");
  const [fuel, setFuel] = useState("");
  const [alternate, setAlternate] = useState<"within_1h" | "within_24h" | "after_24h" | "declined">("within_24h");
  const [block, setBlock] = useState<keyof typeof BLOCK_MINUTES>("medium");
  const [informed, setInformed] = useState<"late" | "early">("late");
  const [extraordinary, setExtraordinary] = useState(false);
  const [noContact, setNoContact] = useState(false);
  const [alternateAccepted, setAlternateAccepted] = useState(false);

  const facts = useMemo<AirlineFacts | null>(() => {
    if (situation === "refund") {
      return ISO.test(cancelledOn) ? { kind: "refund", paidBy, cancelledOn, today } : null;
    }
    const basicFareInr = toRupees(fare);
    if (basicFareInr <= 0) return null;
    const fuelChargeInr = toRupees(fuel);
    if (situation === "denied_boarding") return { kind: "denied_boarding", basicFareInr, fuelChargeInr, alternate };
    return {
      kind: "cancellation",
      basicFareInr,
      fuelChargeInr,
      blockMinutes: BLOCK_MINUTES[block],
      informedHoursBefore: informed === "early" ? 14 * 24 : 48,
      extraordinary,
      contactGiven: !noContact,
      alternateAccepted,
    };
  }, [situation, paidBy, cancelledOn, today, fare, fuel, alternate, block, informed, extraordinary, noContact, alternateAccepted]);

  const result = facts ? assessAirline(facts) : null;
  const letter = facts && result ? buildAirlineLetter(facts, result, { airline: airline.trim() || "[Airline]", pnr: pnr.trim() || undefined, name: name.trim() || undefined }) : null;

  function check(label: string, value: boolean, set: (v: boolean) => void) {
    return (
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base font-medium">
        <input type="checkbox" className="size-5 accent-ink" checked={value} onChange={(e) => set(e.target.checked)} />
        {label}
      </label>
    );
  }

  function choose<T extends string>(id: string, label: string, value: T, set: (v: T) => void, options: Record<T, string>) {
    return (
      <Field id={id} label={label}>
        {(c) => (
          <select {...c} value={value} onChange={(e) => set(e.target.value as T)} className={select}>
            {(Object.keys(options) as T[]).map((k) => (
              <option key={k} value={k}>
                {options[k]}
              </option>
            ))}
          </select>
        )}
      </Field>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" aria-label={t.kicker} className="flex flex-wrap gap-3">
        {(Object.keys(t.situations) as Situation[]).map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={situation === id}
            onClick={() => setSituation(id)}
            className={`min-h-11 rounded-xl border-[2.5px] border-ink px-4 font-display font-extrabold ${situation === id ? "bg-ink text-cream" : "bg-white hover:bg-turmeric"}`}
          >
            {t.situations[id]}
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-5" aria-label={t.situations[situation]}>
          <p className="rounded-field border-2 border-ink bg-mint p-3 text-sm font-extrabold">{t.privacy}</p>
          <Field id="ak-airline" label={f.airline}>
            {(c) => <Input {...c} maxLength={60} value={airline} onChange={(e) => setAirline(e.target.value)} />}
          </Field>
          <Field id="ak-pnr" label={f.pnr}>
            {(c) => <Input {...c} maxLength={12} value={pnr} onChange={(e) => setPnr(e.target.value)} />}
          </Field>
          <Field id="ak-name" label={f.name}>
            {(c) => <Input {...c} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />}
          </Field>

          {situation === "refund" ? (
            <>
              {choose("ak-paid", f.paidBy, paidBy, setPaidBy, f.paidByOptions)}
              <Field id="ak-cancelled" label={f.cancelledOn}>
                {(c) => <DateField {...c} max={today} value={cancelledOn} onChange={(e) => setCancelledOn(e.target.value)} />}
              </Field>
            </>
          ) : (
            <>
              <Field id="ak-fare" label={f.basicFare}>
                {(c) => <MoneyField {...c} value={fare} onChange={(e) => setFare(e.target.value)} />}
              </Field>
              <Field id="ak-fuel" label={f.fuel} hint={f.fuelHint}>
                {(c) => <MoneyField {...c} value={fuel} onChange={(e) => setFuel(e.target.value)} />}
              </Field>
              {situation === "denied_boarding" ? (
                choose("ak-alt", f.alternate, alternate, setAlternate, f.alternateOptions)
              ) : (
                <>
                  {choose("ak-block", f.block, block, setBlock, f.blockOptions)}
                  {choose("ak-informed", f.informed, informed, setInformed, f.informedOptions)}
                  {check(f.extraordinary, extraordinary, setExtraordinary)}
                  {check(f.noContact, noContact, setNoContact)}
                  {check(f.alternateAccepted, alternateAccepted, setAlternateAccepted)}
                </>
              )}
            </>
          )}
        </section>

        <section aria-live="polite" className="flex flex-col gap-5" aria-label={t.result.title}>
          <h2 className="font-display text-2xl font-extrabold tracking-tight">{t.result.title}</h2>
          {!result || !facts || !letter ? (
            <p className="text-base font-medium">{t.result.empty}</p>
          ) : (
            <>
              <div className={`${box} bg-butter`}>
                {result.kind === "refund" ? (
                  <>
                    <p className="font-display text-xl font-extrabold">{fill(t.result.refundDue, { date: fmt(result.dueOn) })}</p>
                    <p className="text-base font-medium">
                      {result.overdueDays > 0 ? fill(t.result.refundOverdue, { days: result.overdueDays }) : t.result.refundNotYet}
                    </p>
                    {paidBy === "agent" ? <p className="mt-2 text-base font-medium">{t.result.agentNote}</p> : null}
                  </>
                ) : (
                  <>
                    <p className="font-display text-xl font-extrabold">
                      {result.compensationInr > 0 ? fill(t.result.compensation, { amount: formatInr(result.compensationInr) }) : t.result.none}
                    </p>
                    {result.reason ? <p className="text-base font-medium">{t.result.reasons[result.reason]}</p> : null}
                    {result.refundTicket ? <p className="mt-2 text-base font-medium">{t.result.refundToo}</p> : null}
                  </>
                )}
              </div>
              <h3 className="font-display text-lg font-extrabold tracking-tight">{t.result.letter}</h3>
              <pre lang={locale} className="whitespace-pre-wrap break-words rounded-field border-2 border-ink bg-cream p-3 text-[15px] font-medium">
                {letter[locale]}
              </pre>
              <CopyButton
                className="self-start"
                text={letter[locale]}
                idleLabel={t.result.copy}
                doneLabel={t.result.copied}
                onCopied={() => track("copy_clicked", { tab: "airline", lang: locale })}
              />
            </>
          )}
          <p className="text-sm font-medium">{t.result.source}</p>
          <p className="text-sm font-medium">{t.result.notAdvice}</p>
        </section>
      </div>
    </div>
  );
}
