"use client";

import { useEffect, useMemo, useState } from "react";
import { ChipGroup, CopyButton, DateField, Field, FieldGroup, Input, Textarea } from "@nyaypatra/ui";
import {
  assessCreditDispute,
  assessDocuments,
  buildCreditLetter,
  buildDocumentLetter,
  CREDIT_PENALTY_PER_DAY,
  DOCUMENT_PENALTY_PER_DAY,
  formatInr,
  formatYMDEn,
  formatYMDHi,
  ymdFromISODate,
  type Letter,
  type LoanKind,
} from "@nyaypatra/core";
import { EmailButtons } from "@/components/email-buttons";
import { track } from "@/lib/analytics/track";
import { BANKS } from "@/lib/fraud/banks";
import { fill } from "@/lib/i18n/define";
import type { UiLocale } from "@/lib/i18n/locale";
import type { LoanStrings } from "@/lib/i18n/messages/loans";
import { buildEmailLinks } from "@/lib/mailto";

export type LoanTab = "documents" | "credit";

export interface LoanKitProps {
  locale: UiLocale;
  strings: LoanStrings;
  today: string;
  initialBank?: string;
  initialTab?: LoanTab;
  initialLoanKind?: LoanKind;
}

const OTHER = "other";
const LOAN_KINDS: LoanKind[] = ["home", "property", "vehicle", "personal"];
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const box = "rounded-card border-[3px] border-ink p-4 shadow-hard";
const h3 = "font-display text-lg font-extrabold tracking-tight";
const select = "min-h-11 w-full rounded-field border-[2.5px] border-ink bg-white px-3 text-base font-semibold";

export function LoanKit({ locale, strings: t, today, initialBank, initialTab = "documents", initialLoanKind = "home" }: LoanKitProps) {
  const f = t.form;
  const fmt = (iso: string) => (locale === "hi" ? formatYMDHi : formatYMDEn)(ymdFromISODate(iso));
  const now = new Date(`${today}T12:00:00+05:30`);

  const [tab, setTab] = useState<LoanTab>(initialTab);
  const [bank, setBank] = useState(initialBank && BANKS.some((b) => b.slug === initialBank) ? initialBank : "");
  const [loanKind, setLoanKind] = useState<LoanKind>(initialLoanKind);
  const [closedOn, setClosedOn] = useState("");
  const [returned, setReturned] = useState<"no" | "yes">("no");
  const [returnedOn, setReturnedOn] = useState("");
  const [lost, setLost] = useState<"no" | "yes">("no");
  const [complained, setComplained] = useState<"no" | "yes">("no");
  const [complainedOn, setComplainedOn] = useState("");
  const [resolved, setResolved] = useState<"no" | "yes">("no");
  const [resolvedOn, setResolvedOn] = useState("");
  const [errorText, setErrorText] = useState("");
  const [name, setName] = useState("");
  const [account, setAccount] = useState("");
  const [vehicle, setVehicle] = useState("");

  const chosen = BANKS.find((b) => b.slug === bank);
  const lenderKind = chosen?.kind === "commercial" ? "commercial" : "other";
  const lenderName = chosen?.name ?? (locale === "hi" ? "बैंक" : "Bank");
  const details = {
    lenderName,
    customerName: name.trim() || (locale === "hi" ? "(आपका नाम)" : "(your name)"),
    loanAccount: account.trim() || undefined,
    vehicleNumber: vehicle.trim() || undefined,
  };

  const doc = useMemo(() => {
    if (tab !== "documents" || !ISO.test(closedOn)) return null;
    const facts = {
      lenderKind,
      loanKind,
      closedOn,
      returnedOn: returned === "yes" && ISO.test(returnedOn) ? returnedOn : undefined,
      lost: lost === "yes",
      complainedOn: complained === "yes" && ISO.test(complainedOn) ? complainedOn : undefined,
    } as const;
    return { facts, a: assessDocuments(facts, now) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, closedOn, lenderKind, loanKind, returned, returnedOn, lost, complained, complainedOn, today]);

  const credit = useMemo(() => {
    if (tab !== "credit" || !ISO.test(complainedOn)) return null;
    const facts = { lenderKind, complainedOn, resolvedOn: resolved === "yes" && ISO.test(resolvedOn) ? resolvedOn : undefined } as const;
    return { facts, a: assessCreditDispute(facts, now) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, complainedOn, lenderKind, resolved, resolvedOn, today]);

  const daysLate = doc?.a.daysLate ?? credit?.a.daysLate;
  useEffect(() => {
    if (daysLate !== undefined) track("loan_assessed", { tab, late: daysLate > 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, daysLate !== undefined && daysLate > 0]);

  const letter: Letter | null = doc
    ? buildDocumentLetter(doc.facts, doc.a, details)
    : credit
      ? buildCreditLetter(credit.facts, credit.a, { ...details, errorDescription: errorText.trim() || (locale === "hi" ? "(ग़लती का ब्योरा)" : "(describe the error)") })
      : null;

  const yesNo = (value: "yes" | "no", set: (v: "yes" | "no") => void, nameAttr: string, legend: string, yes = f.yesOn, no = f.notYet) => (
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

  const date = (label: string, value: string, set: (v: string) => void, min?: string) => (
    <DateField aria-label={label} className="mt-2" min={min || undefined} max={today} value={value} onChange={(e) => set(e.target.value)} />
  );

  const result = doc ?? credit;

  return (
    <div className="flex flex-col gap-6">
      <div role="tablist" aria-label={t.kicker} className="flex flex-wrap gap-3">
        {(["documents", "credit"] as LoanTab[]).map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`min-h-11 rounded-xl border-[2.5px] border-ink px-4 font-display font-extrabold ${tab === id ? "bg-ink text-cream" : "bg-white hover:bg-turmeric"}`}
          >
            {t.tabs[id]}
          </button>
        ))}
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="flex flex-col gap-5" aria-label={t.tabs[tab]}>
          <p className="rounded-field border-2 border-ink bg-mint p-3 text-sm font-extrabold">{t.privacy}</p>
          <Field id="lk-bank" label={f.lender} hint={bank === OTHER || (chosen && chosen.kind !== "commercial") ? f.lenderOtherHint : undefined}>
            {(c) => (
              <select {...c} value={bank} onChange={(e) => setBank(e.target.value)} className={select}>
                <option value="">—</option>
                {BANKS.map((b) => (
                  <option key={b.slug} value={b.slug}>
                    {b.name}
                  </option>
                ))}
                <option value={OTHER}>{f.lenderOther}</option>
              </select>
            )}
          </Field>

          {tab === "documents" ? (
            <>
              <Field id="lk-kind" label={f.loanKind}>
                {(c) => (
                  <select {...c} value={loanKind} onChange={(e) => setLoanKind(e.target.value as LoanKind)} className={select}>
                    {LOAN_KINDS.map((k) => (
                      <option key={k} value={k}>
                        {f.loanKinds[k]}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
              <Field id="lk-closed" label={f.closedOn}>
                {(c) => <DateField {...c} max={today} value={closedOn} onChange={(e) => setClosedOn(e.target.value)} />}
              </Field>
              <FieldGroup id="lk-returned" label={f.returned}>
                {yesNo(returned, setReturned, "returned", f.returned)}
                {returned === "yes" ? date(f.returned, returnedOn, setReturnedOn, closedOn) : null}
              </FieldGroup>
              <FieldGroup id="lk-lost" label={f.lost}>
                {yesNo(lost, setLost, "lost", f.lost, f.yes, f.no)}
              </FieldGroup>
              <FieldGroup id="lk-complained" label={f.complained}>
                {yesNo(complained, setComplained, "complained", f.complained)}
                {complained === "yes" ? date(f.complained, complainedOn, setComplainedOn, closedOn) : null}
              </FieldGroup>
            </>
          ) : (
            <>
              <Field id="lk-complained-on" label={f.complainedOn}>
                {(c) => <DateField {...c} max={today} value={complainedOn} onChange={(e) => setComplainedOn(e.target.value)} />}
              </Field>
              <FieldGroup id="lk-resolved" label={f.resolved}>
                {yesNo(resolved, setResolved, "resolved", f.resolved)}
                {resolved === "yes" ? date(f.resolved, resolvedOn, setResolvedOn, complainedOn) : null}
              </FieldGroup>
              <Field id="lk-error" label={f.errorDescription} hint={f.errorHint}>
                {(c) => <Textarea {...c} rows={3} maxLength={300} value={errorText} onChange={(e) => setErrorText(e.target.value)} />}
              </Field>
            </>
          )}
        </section>

        <section aria-live="polite" className="flex flex-col gap-5" aria-label={t.result.title}>
          <h2 className="font-display text-2xl font-extrabold tracking-tight">{t.result.title}</h2>
          {!result ? (
            <p className="text-base font-medium">{t.result.empty}</p>
          ) : (
            <>
              {doc && !doc.a.ruleApplies ? (
                <div className={`${box} bg-butter`}>
                  <p className="text-base font-semibold">{t.result.oldRule}</p>
                </div>
              ) : (
                <div className={`${box} ${result.a.daysLate > 0 ? "bg-turmeric" : "bg-mint"}`}>
                  <p className="text-sm font-bold">{fill(t.result.dueBy, { date: fmt(doc ? doc.a.returnBy : credit!.a.resolveBy) })}</p>
                  {result.a.daysLate > 0 ? (
                    <>
                      <p className="mt-1 font-mono text-3xl font-bold">
                        {fill(result.a.stillWaiting ? t.result.owedSoFar : t.result.owed, { amount: formatInr(result.a.compensationInr) })}
                      </p>
                      <p className="mt-1 text-base font-semibold">{fill(t.result.late, { days: result.a.daysLate })}</p>
                      {result.a.stillWaiting ? (
                        <p className="mt-1 text-sm font-medium">
                          {fill(t.result.perDay, { amount: formatInr(doc ? DOCUMENT_PENALTY_PER_DAY : CREDIT_PENALTY_PER_DAY) })}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <p className="mt-1 text-base font-semibold">{t.result.onTime}</p>
                  )}
                  {doc ? <p className="mt-2 text-sm font-medium">{t.result.faultNote}</p> : null}
                  {credit ? (
                    <>
                      <p className="mt-2 text-sm font-medium">{fill(t.result.lenderBy, { date: fmt(credit.a.lenderBy) })}</p>
                      <p className="mt-1 text-sm font-medium">{t.result.paidHow}</p>
                    </>
                  ) : null}
                  {result.a.coverage === "not_checked" ? <p className="mt-2 text-sm font-medium">{t.result.notChecked}</p> : null}
                </div>
              )}

              <div className={`${box} bg-white`}>
                <h3 className={h3}>{t.result.ombudsmanTitle}</h3>
                <p className="mt-1 text-base font-medium">
                  {result.a.ombudsman
                    ? fill(t.result.ombudsman, { from: fmt(result.a.ombudsman.canFileFrom), by: fmt(result.a.ombudsman.fileBy) })
                    : t.result.ombudsmanLater}
                </p>
              </div>

              {letter ? (
                <LetterBox
                  t={t}
                  locale={locale}
                  letter={letter}
                  showVehicle={tab === "documents" && loanKind === "vehicle"}
                  fields={{ name, account, vehicle }}
                  set={{ name: setName, account: setAccount, vehicle: setVehicle }}
                />
              ) : null}
              <p className="text-sm font-medium">{t.result.source}</p>
            </>
          )}
          <p className="text-sm font-medium">{t.disclaimer}</p>
        </section>
      </div>
    </div>
  );
}

interface LetterFields {
  name: string;
  account: string;
  vehicle: string;
}

function LetterBox({
  t,
  locale,
  letter,
  showVehicle,
  fields,
  set,
}: {
  t: LoanStrings;
  locale: UiLocale;
  letter: Letter;
  showVehicle: boolean;
  fields: LetterFields;
  set: Record<keyof LetterFields, (v: string) => void>;
}) {
  const l = t.letter;
  const full = [letter.subject[locale], letter.body[locale]].join("\n\n");
  const links = buildEmailLinks({ subject: letter.subject[locale], body: letter.body[locale], fallbackBody: l.mailNote });
  const inputs: { key: keyof LetterFields; label: string; optional: boolean }[] = [
    { key: "name", label: l.name, optional: false },
    { key: "account", label: l.loanAccount, optional: true },
    ...(showVehicle ? [{ key: "vehicle" as const, label: l.vehicleNumber, optional: true }] : []),
  ];
  return (
    <div className={`${box} flex flex-col gap-4 bg-cream`}>
      <h3 className={h3}>{l.title}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {inputs.map((i) => (
          <Field key={i.key} id={`lk-l-${i.key}`} label={i.label} optionalLabel={i.optional ? l.optional : undefined}>
            {(c) => <Input {...c} maxLength={80} value={fields[i.key]} onChange={(e) => set[i.key](e.target.value)} />}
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
        <CopyButton text={full} idleLabel={l.copy} doneLabel={l.copied} onCopied={() => track("loan_letter_copied", {})} />
        <EmailButtons
          links={links}
          labels={{ app: l.openEmail, gmail: l.openGmail, outlook: l.openOutlook }}
          onOpen={(target) => {
            navigator.clipboard?.writeText(full).catch(() => {});
            track("loan_email_opened", { target });
          }}
        />
      </div>
    </div>
  );
}
