"use client";

import { useEffect, useMemo, useState } from "react";
import { ChipGroup, CopyButton, DateField, Field, FieldGroup, Input, MoneyField } from "@nyaypatra/ui";
import {
  assessFraud,
  buildFraudLetter,
  formatInr,
  formatYMDEn,
  formatYMDHi,
  ymdFromISODate,
  type AccountKind,
  type BankKind,
  type FraudCause,
  type FraudFacts,
  type FraudInstrument,
} from "@nyaypatra/core";
import { track } from "@/lib/analytics/track";
import { BANKS } from "@/lib/fraud/banks";
import { fill } from "@/lib/i18n/define";
import type { UiLocale } from "@/lib/i18n/locale";
import type { FraudStrings } from "@/lib/i18n/messages/fraud";
import { EmailButtons } from "@/components/email-buttons";
import { buildEmailLinks } from "@/lib/mailto";

export interface FraudClockProps {
  locale: UiLocale;
  strings: FraudStrings;
  /** Today in IST, from the server, so the countdown agrees with the server render. */
  today: string;
  initialBank?: string;
  initialInstrument?: FraudInstrument;
}

const OTHER = "other";
const INSTRUMENTS: FraudInstrument[] = ["upi", "debit_card", "credit_card", "netbanking", "wallet"];
const BANK_KINDS: BankKind[] = ["commercial", "small_or_payments", "rrb_or_cooperative", "nbfc_or_wallet"];
const ACCOUNT_KINDS: AccountKind[] = [
  "savings",
  "basic_savings",
  "credit_card_up_to_5_lakh",
  "credit_card_above_5_lakh",
  "current_up_to_25_lakh",
  "current_above_25_lakh",
];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const rupees = (v: string) => {
  const n = Number.parseInt(v.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);

const box = "rounded-card border-[3px] border-ink p-4 shadow-hard";
const h3 = "font-display text-lg font-extrabold tracking-tight";

export function FraudClock({ locale, strings: t, today, initialBank, initialInstrument }: FraudClockProps) {
  const f = t.form;
  const fmt = (iso: string) => (locale === "hi" ? formatYMDHi : formatYMDEn)(ymdFromISODate(iso));

  const [bank, setBank] = useState(initialBank && BANKS.some((b) => b.slug === initialBank) ? initialBank : "");
  const [otherKind, setOtherKind] = useState<BankKind>("commercial");
  const [instrument, setInstrument] = useState<FraudInstrument | "">(initialInstrument ?? "");
  const [occurredOn, setOccurredOn] = useState("");
  const [bankReported, setBankReported] = useState<"no" | "yes">("no");
  const [bankOn, setBankOn] = useState("");
  const [cyberReported, setCyberReported] = useState<"no" | "yes">("no");
  const [cyberOn, setCyberOn] = useState("");
  const [cause, setCause] = useState<FraudCause | "">("");
  const [amount, setAmount] = useState("");
  const [recovered, setRecovered] = useState("");
  const [accountKind, setAccountKind] = useState<AccountKind>("savings");
  const [claimedBefore, setClaimedBefore] = useState<"no" | "yes">("no");
  const [name, setName] = useState("");
  const [last4, setLast4] = useState("");
  const [txnRef, setTxnRef] = useState("");
  const [cyberRef, setCyberRef] = useState("");
  const [bankRef, setBankRef] = useState("");

  const chosenBank = BANKS.find((b) => b.slug === bank);
  const bankKind: BankKind = chosenBank ? chosenBank.kind : otherKind;
  const bankName = chosenBank?.name ?? "";

  const facts: FraudFacts | null = useMemo(() => {
    if (!ISO.test(occurredOn) || !instrument || !cause || rupees(amount) <= 0) return null;
    return {
      occurredOn,
      reportedToBankOn: bankReported === "yes" && ISO.test(bankOn) ? bankOn : undefined,
      reportedToCybercrimeOn: cyberReported === "yes" && ISO.test(cyberOn) ? cyberOn : undefined,
      instrument,
      cause,
      bankKind,
      accountKind,
      grossLossInr: rupees(amount),
      recoveredInr: Math.min(rupees(recovered), rupees(amount)),
      claimedSmallValueBefore: claimedBefore === "yes",
    };
  }, [occurredOn, instrument, cause, amount, recovered, bankReported, bankOn, cyberReported, cyberOn, bankKind, accountKind, claimedBefore]);

  const a = useMemo(() => (facts ? assessFraud(facts, new Date(`${today}T12:00:00+05:30`)) : null), [facts, today]);

  useEffect(() => {
    if (a) track("fraud_assessed", { regime: a.regime, outcome: a.outcome.kind });
    // Only once per distinct outcome, not on every keystroke.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [a?.regime, a?.outcome.kind]);

  const letter =
    facts && a
      ? buildFraudLetter(facts, a, {
          bankName: bankName || (locale === "hi" ? "बैंक" : "Bank"),
          customerName: name.trim() || (locale === "hi" ? "(आपका नाम)" : "(your name)"),
          accountLast4: /^\d{4}$/.test(last4) ? last4 : undefined,
          transactionRef: txnRef.trim() || undefined,
          cybercrimeRef: cyberRef.trim() || undefined,
          bankComplaintRef: bankRef.trim() || undefined,
        })
      : null;

  const yesNo = (value: "yes" | "no", set: (v: "yes" | "no") => void, nameAttr: string, legend: string, yes = f.done, no = f.notYet) => (
    <ChipGroup
      name={nameAttr}
      legend={legend}
      value={value}
      onValueChange={(v) => set(v as "yes" | "no")}
      options={[
        { value: "no", label: no },
        { value: "yes", label: yes },
      ]}
    />
  );

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <section aria-labelledby="fraud-form" className="flex flex-col gap-5">
        <h2 id="fraud-form" className="font-display text-2xl font-extrabold tracking-tight">
          {f.title}
        </h2>
        <p className="rounded-field border-2 border-ink bg-mint p-3 text-sm font-extrabold">{t.privacy}</p>

        <Field id="fc-bank" label={f.bank}>
          {(c) => (
            <select
              {...c}
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="min-h-11 w-full rounded-field border-[2.5px] border-ink bg-white px-3 text-base font-semibold"
            >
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
        {bank === OTHER ? (
          <FieldGroup id="fc-kind" label={f.bankKind}>
            <ChipGroup
              name="bankKind"
              legend={f.bankKind}
              value={otherKind}
              onValueChange={(v) => setOtherKind(v as BankKind)}
              options={BANK_KINDS.map((k) => ({ value: k, label: f.bankKinds[k] }))}
            />
          </FieldGroup>
        ) : null}

        <FieldGroup id="fc-instrument" label={f.instrument}>
          <ChipGroup
            name="instrument"
            legend={f.instrument}
            value={instrument || undefined}
            onValueChange={(v) => setInstrument(v as FraudInstrument)}
            options={INSTRUMENTS.map((i) => ({ value: i, label: f.instruments[i] }))}
          />
        </FieldGroup>

        <Field id="fc-occurred" label={f.occurredOn} hint={f.occurredHint}>
          {(c) => <DateField {...c} max={today} value={occurredOn} onChange={(e) => setOccurredOn(e.target.value)} />}
        </Field>

        <FieldGroup id="fc-bank-reported" label={f.reportedBank}>
          {yesNo(bankReported, setBankReported, "bankReported", f.reportedBank)}
          {bankReported === "yes" ? (
            <DateField aria-label={f.reportedBank} className="mt-2" min={occurredOn || undefined} max={today} value={bankOn} onChange={(e) => setBankOn(e.target.value)} />
          ) : null}
        </FieldGroup>

        <FieldGroup id="fc-cyber-reported" label={f.reportedCyber}>
          {yesNo(cyberReported, setCyberReported, "cyberReported", f.reportedCyber)}
          {cyberReported === "yes" ? (
            <DateField aria-label={f.reportedCyber} className="mt-2" min={occurredOn || undefined} max={today} value={cyberOn} onChange={(e) => setCyberOn(e.target.value)} />
          ) : null}
        </FieldGroup>

        <FieldGroup id="fc-cause" label={f.cause} hint={f.causeHint}>
          <ChipGroup
            name="cause"
            legend={f.cause}
            value={cause || undefined}
            onValueChange={(v) => setCause(v as FraudCause)}
            options={[
              { value: "not_shared", label: f.causes.not_shared },
              { value: "shared", label: f.causes.shared },
            ]}
          />
        </FieldGroup>

        <Field id="fc-amount" label={f.amount}>
          {(c) => <MoneyField {...c} value={amount} onChange={(e) => setAmount(e.target.value)} />}
        </Field>
        <Field id="fc-recovered" label={f.recovered} optionalLabel={f.optional}>
          {(c) => <MoneyField {...c} value={recovered} onChange={(e) => setRecovered(e.target.value)} />}
        </Field>

        {a?.regime === "2017" && a.outcome.kind !== "customer_until_reported" ? (
          <Field id="fc-account" label={f.accountKind}>
            {(c) => (
              <select
                {...c}
                value={accountKind}
                onChange={(e) => setAccountKind(e.target.value as AccountKind)}
                className="min-h-11 w-full rounded-field border-[2.5px] border-ink bg-white px-3 text-base font-semibold"
              >
                {ACCOUNT_KINDS.map((k) => (
                  <option key={k} value={k}>
                    {f.accountKinds[k]}
                  </option>
                ))}
              </select>
            )}
          </Field>
        ) : null}

        {a?.regime === "2027" && cause === "shared" ? (
          <FieldGroup id="fc-claimed" label={f.claimedBefore}>
            {yesNo(claimedBefore, setClaimedBefore, "claimedBefore", f.claimedBefore, f.yes, f.no)}
          </FieldGroup>
        ) : null}
      </section>

      <section aria-labelledby="fraud-result" aria-live="polite" className="flex flex-col gap-5">
        <h2 id="fraud-result" className="font-display text-2xl font-extrabold tracking-tight">
          {t.result.title}
        </h2>
        {!a || !facts ? (
          <p className="text-base font-medium">{t.result.empty}</p>
        ) : (
          <>
            <Countdown a={a} today={today} t={t} fmt={fmt} />
            <div className={`${box} bg-white`}>
              <p className="text-sm font-bold">{t.result.regime[a.regime]}</p>
              <p className="mt-2 text-base font-semibold">
                {a.outcome.kind === "capped"
                  ? fill(t.result.outcome.capped, { cap: formatInr(a.outcome.capInr) })
                  : t.result.outcome[a.outcome.kind]}
              </p>
              {a.coverage !== "checked" ? <p className="mt-2 text-sm font-medium">{t.result.coverage[a.coverage]}</p> : null}
            </div>

            {a.regime === "2027" && facts.cause === "shared" ? (
              <div className={`${box} bg-butter`}>
                <h3 className={h3}>{t.result.smallValueTitle}</h3>
                {a.smallValue.eligible ? (
                  <p className="mt-1 text-base font-medium">{fill(t.result.smallValueYes, { amount: formatInr(a.smallValue.amountInr) })}</p>
                ) : (
                  <>
                    <p className="mt-1 text-base font-medium">{t.result.smallValueNo}</p>
                    <ul className="mt-1 list-disc pl-5 text-sm font-medium">
                      {a.smallValue.blocks.map((b) => (
                        <li key={b}>{t.result.blocks[b]}</li>
                      ))}
                    </ul>
                  </>
                )}
              </div>
            ) : null}

            {a.bank ? (
              <div className={`${box} bg-sky`}>
                <h3 className={h3}>{t.result.bankTitle}</h3>
                <ul className="mt-1 list-disc pl-5 text-base font-medium">
                  {a.bank.shadowCreditBy ? <li>{fill(t.result.shadowCredit, { date: fmt(a.bank.shadowCreditBy) })}</li> : null}
                  <li>{fill(t.result.resolve, { date: fmt(a.bank.resolveBy) })}</li>
                </ul>
              </div>
            ) : null}

            {a.ombudsman ? (
              <div className={`${box} bg-white`}>
                <h3 className={h3}>{t.result.ombudsmanTitle}</h3>
                <p className="mt-1 text-base font-medium">
                  {fill(t.result.ombudsman, { from: fmt(a.ombudsman.canFileFrom), by: fmt(a.ombudsman.fileBy) })}
                </p>
              </div>
            ) : null}

            {letter ? (
              <LetterBox
                t={t}
                locale={locale}
                letter={letter}
                fields={{ name, last4, txnRef, cyberRef, bankRef }}
                set={{ name: setName, last4: setLast4, txnRef: setTxnRef, cyberRef: setCyberRef, bankRef: setBankRef }}
              />
            ) : null}
            <p className="text-sm font-medium">{t.result.source}</p>
          </>
        )}
        <p className="text-sm font-medium">{t.disclaimer}</p>
      </section>
    </div>
  );
}

function Countdown({
  a,
  today,
  t,
  fmt,
}: {
  a: ReturnType<typeof assessFraud>;
  today: string;
  t: FraudStrings;
  fmt: (iso: string) => string;
}) {
  const left = daysBetween(today, a.reportBy);
  const reported = a.reportedInTime !== null;
  const tone = reported ? (a.reportedInTime ? "bg-mint" : "bg-butter") : left < 0 ? "bg-butter" : "bg-turmeric";
  return (
    <div className={`${box} ${tone}`}>
      <p className="font-display text-xl font-extrabold tracking-tight">
        {reported
          ? a.reportedInTime
            ? t.result.reportedInTime
            : t.result.reportedLate
          : left < 0
            ? fill(t.result.missed, { date: fmt(a.reportBy) })
            : fill(t.result.reportBy, { date: fmt(a.reportBy) })}
      </p>
      {!reported && left >= 0 ? (
        <p className="mt-1 font-mono text-3xl font-bold">
          {left === 0 ? t.result.lastDay : fill(t.result.daysLeft, { days: left })}
        </p>
      ) : null}
    </div>
  );
}

interface LetterFields {
  name: string;
  last4: string;
  txnRef: string;
  cyberRef: string;
  bankRef: string;
}

function LetterBox({
  t,
  locale,
  letter,
  fields,
  set,
}: {
  t: FraudStrings;
  locale: UiLocale;
  letter: ReturnType<typeof buildFraudLetter>;
  fields: LetterFields;
  set: Record<keyof LetterFields, (v: string) => void>;
}) {
  const l = t.letter;
  const mail = buildEmailLinks({ subject: letter.subject[locale], body: letter.body[locale], fallbackBody: l.mailNote });
  const inputs: { key: keyof LetterFields; label: string; props?: Record<string, unknown> }[] = [
    { key: "name", label: l.name, props: { autoComplete: "name", maxLength: 80 } },
    { key: "last4", label: l.last4, props: { inputMode: "numeric", maxLength: 4 } },
    { key: "txnRef", label: l.txnRef, props: { maxLength: 40 } },
    { key: "cyberRef", label: l.cyberRef, props: { maxLength: 40 } },
    { key: "bankRef", label: l.bankRef, props: { maxLength: 40 } },
  ];
  return (
    <div className={`${box} flex flex-col gap-4 bg-cream`}>
      <h3 className={h3}>{l.title}</h3>
      <p className="text-sm font-medium">{l.intro}</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {inputs.map((i) => (
          <Field key={i.key} id={`fc-l-${i.key}`} label={i.label} optionalLabel={i.key === "name" ? undefined : t.form.optional}>
            {(c) => (
              <Input
                {...c}
                {...i.props}
                value={fields[i.key]}
                onChange={(e) => set[i.key](i.key === "last4" ? e.target.value.replace(/\D/g, "").slice(0, 4) : e.target.value)}
              />
            )}
          </Field>
        ))}
      </div>
      <p className="-mb-2 text-sm font-extrabold">{l.subject}</p>
      <pre lang={locale} className="whitespace-pre-wrap rounded-field border-2 border-ink bg-white p-3 font-sans text-[15px]">
        {letter.subject[locale]}
      </pre>
      <p className="-mb-2 text-sm font-extrabold">{l.body}</p>
      <pre lang={locale} className="whitespace-pre-wrap rounded-field border-2 border-ink bg-white p-3 font-sans text-[15px]">
        {letter.body[locale]}
      </pre>
      <div className="flex flex-wrap gap-3">
        <CopyButton text={`${letter.subject[locale]}\n\n${letter.body[locale]}`} idleLabel={l.copy} doneLabel={l.copied} onCopied={() => track("fraud_letter_copied", {})} />
        <EmailButtons
          links={mail}
          labels={{ app: l.openEmail, gmail: l.openGmail, outlook: l.openOutlook }}
          onOpen={(target) => {
            // The links carry the letter when it fits; the clipboard always has it, for clients that trim links.
            navigator.clipboard?.writeText([letter.subject[locale], letter.body[locale]].join("\n\n")).catch(() => {});
            track("fraud_email_opened", { target });
          }}
        />
      </div>
    </div>
  );
}
