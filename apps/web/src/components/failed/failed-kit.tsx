"use client";

import { useMemo, useState } from "react";
import { CopyButton, DateField, Field, Input, MoneyField } from "@nyaypatra/ui";
import {
  assessFailedTransaction,
  buildFailedTransactionLetter,
  formatInr,
  formatYMDEn,
  formatYMDHi,
  ymdFromISODate,
  type FailedChannel,
} from "@nyaypatra/core";
import { track } from "@/lib/analytics/track";
import { BANKS } from "@/lib/fraud/banks";
import { fill } from "@/lib/i18n/define";
import type { UiLocale } from "@/lib/i18n/locale";
import type { FailedStrings } from "@/lib/i18n/messages/failed-transaction";

interface Props {
  locale: UiLocale;
  strings: FailedStrings;
  today: string;
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const OTHER = "other";
const select = "min-h-11 w-full rounded-field border-[2.5px] border-ink bg-white px-3 text-base font-semibold";
const box = "rounded-card border-[3px] border-ink p-4 shadow-hard";

export function FailedKit({ locale, strings: t, today }: Props) {
  const f = t.form;
  const fmt = (iso: string) => (locale === "hi" ? formatYMDHi : formatYMDEn)(ymdFromISODate(iso));

  const [channel, setChannel] = useState<FailedChannel>("upi_not_credited");
  const [bank, setBank] = useState("");
  const [amount, setAmount] = useState("");
  const [reference, setReference] = useState("");
  const [name, setName] = useState("");
  const [transactionOn, setTransactionOn] = useState("");
  const [reversed, setReversed] = useState<"no" | "yes">("no");
  const [reversedOn, setReversedOn] = useState("");

  const chosen = BANKS.find((b) => b.slug === bank);
  const amountInr = Number(amount.replace(/[^\d]/g, "")) || 0;

  const facts = useMemo(
    () =>
      ISO.test(transactionOn)
        ? { channel, transactionOn, today, reversedOn: reversed === "yes" && ISO.test(reversedOn) ? reversedOn : undefined }
        : null,
    [channel, transactionOn, today, reversed, reversedOn]
  );
  const result = facts ? assessFailedTransaction(facts) : null;
  const letter =
    facts && result
      ? buildFailedTransactionLetter(facts, result, {
          bank: chosen?.name ?? "[Your bank]",
          amountInr,
          reference: reference.trim() || undefined,
          name: name.trim() || undefined,
        })
      : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section className="flex flex-col gap-5" aria-label={t.title}>
        <p className="rounded-field border-2 border-ink bg-mint p-3 text-sm font-extrabold">{t.privacy}</p>
        <Field id="fk-channel" label={f.channel}>
          {(c) => (
            <select {...c} value={channel} onChange={(e) => setChannel(e.target.value as FailedChannel)} className={select}>
              {(Object.keys(f.channels) as FailedChannel[]).map((k) => (
                <option key={k} value={k}>
                  {f.channels[k]}
                </option>
              ))}
            </select>
          )}
        </Field>
        <Field id="fk-bank" label={f.bank}>
          {(c) => (
            <select {...c} value={bank} onChange={(e) => setBank(e.target.value)} className={select}>
              <option value="">—</option>
              {BANKS.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
              <option value={OTHER}>{f.bankOther}</option>
            </select>
          )}
        </Field>
        <Field id="fk-date" label={f.transactionOn}>
          {(c) => <DateField {...c} max={today} value={transactionOn} onChange={(e) => setTransactionOn(e.target.value)} />}
        </Field>
        <Field id="fk-amount" label={f.amount}>
          {(c) => <MoneyField {...c} value={amount} onChange={(e) => setAmount(e.target.value)} />}
        </Field>
        <Field id="fk-ref" label={f.reference}>
          {(c) => <Input {...c} maxLength={40} value={reference} onChange={(e) => setReference(e.target.value)} />}
        </Field>
        <Field id="fk-name" label={f.name}>
          {(c) => <Input {...c} maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />}
        </Field>
        <Field id="fk-reversed" label={f.reversed}>
          {(c) => (
            <select {...c} value={reversed} onChange={(e) => setReversed(e.target.value as "no" | "yes")} className={select}>
              <option value="no">{f.no}</option>
              <option value="yes">{f.yes}</option>
            </select>
          )}
        </Field>
        {reversed === "yes" ? (
          <Field id="fk-reversed-on" label={f.reversedOn}>
            {(c) => <DateField {...c} max={today} min={transactionOn || undefined} value={reversedOn} onChange={(e) => setReversedOn(e.target.value)} />}
          </Field>
        ) : null}
      </section>

      <section aria-live="polite" className="flex flex-col gap-5" aria-label={t.result.title}>
        <h2 className="font-display text-2xl font-extrabold tracking-tight">{t.result.title}</h2>
        {!result || !letter ? (
          <p className="text-base font-medium">{t.result.empty}</p>
        ) : (
          <>
            <div className={`${box} bg-butter`}>
              <p className="font-display text-xl font-extrabold">{fill(t.result.due, { date: fmt(result.dueOn) })}</p>
              <p className="text-base font-medium">{result.delayDays > 0 ? fill(t.result.late, { days: result.delayDays }) : t.result.onTime}</p>
              {result.compensationInr > 0 ? (
                <p className="mt-2 font-display text-lg font-extrabold">{fill(t.result.owed, { amount: formatInr(result.compensationInr) })}</p>
              ) : null}
              <p className="mt-2 text-sm font-medium">{t.result.perDay}</p>
            </div>
            {chosen?.nodalEmail ? <p className="text-base font-bold">{fill(t.result.sendTo, { email: chosen.nodalEmail })}</p> : null}
            <h3 className="font-display text-lg font-extrabold tracking-tight">{t.result.letter}</h3>
            <pre lang={locale} className="whitespace-pre-wrap break-words rounded-field border-2 border-ink bg-cream p-3 text-[15px] font-medium">
              {letter[locale]}
            </pre>
            <CopyButton
              className="self-start"
              text={letter[locale]}
              idleLabel={t.result.copy}
              doneLabel={t.result.copied}
              onCopied={() => track("copy_clicked", { tab: "failed_transaction", lang: locale })}
            />
          </>
        )}
        <p className="text-sm font-medium">{t.result.source}</p>
        <p className="text-sm font-medium">{t.result.notAdvice}</p>
      </section>
    </div>
  );
}
