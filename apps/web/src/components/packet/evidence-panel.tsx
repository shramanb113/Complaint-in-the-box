"use client";

import { useRef, useState } from "react";
import { Button } from "@nyaypatra/ui";
import {
  EVIDENCE_TITLE,
  evidenceChecklist,
  findMismatches,
  MISSING_EVIDENCE_COST,
  type EvidenceKey,
  type Packet,
} from "@nyaypatra/core";
import { fill } from "@/lib/i18n/define";
import type { UiLocale } from "@/lib/i18n/locale";
import type { FilingStrings } from "@/lib/i18n/messages/filing";
import { buildEvidencePack } from "@/lib/evidence/build-pack";
import { readProofText } from "@/lib/evidence/read-proof";

/** Only these hold the order or payment details we can match against what the person typed. */
const MATCHED: EvidenceKey[] = ["order_confirmation", "payment_proof"];

interface Props {
  packet: Packet;
  locale: UiLocale;
  strings: FilingStrings;
  have: EvidenceKey[];
  missing: EvidenceKey[];
  onHave: (have: EvidenceKey[]) => void;
  onMissing: (missing: EvidenceKey[]) => void;
  /** Required items still unanswered; shown so the person knows what stops them. */
  blocked: EvidenceKey[];
}

type Notes = Partial<Record<EvidenceKey, string[]>>;

const toggle = (list: EvidenceKey[], key: EvidenceKey, on: boolean) =>
  on ? (list.includes(key) ? list : [...list, key]) : list.filter((k) => k !== key);

export function EvidencePanel({ packet, locale, strings, have, missing, onHave, onMissing, blocked }: Props) {
  const t = strings.proof;
  const files = useRef<Partial<Record<EvidenceKey, File>>>({});
  const [, bump] = useState(0);
  const [notes, setNotes] = useState<Notes>({});
  const [checking, setChecking] = useState<EvidenceKey | null>(null);
  const [building, setBuilding] = useState(false);
  const [packError, setPackError] = useState(false);
  const { intake } = packet;

  async function onFile(key: EvidenceKey, file: File | undefined) {
    if (!file) return;
    files.current[key] = file;
    onHave(toggle(have, key, true));
    onMissing(toggle(missing, key, false));
    bump((n) => n + 1);
    if (!MATCHED.includes(key) || !file.type.startsWith("image/")) {
      setNotes((n) => ({ ...n, [key]: [] }));
      return;
    }
    setChecking(key);
    try {
      const text = await readProofText(file);
      const result = findMismatches({ amountInr: intake.amountInr, orderId: intake.orderId, date: intake.paidOn }, text);
      const lines = result.readable
        ? result.missing.map((m) =>
            fill(t.mismatch[m], { value: m === "amount" ? `₹${intake.amountInr}` : m === "orderId" ? (intake.orderId ?? "") : intake.paidOn })
          )
        : [t.unreadable];
      setNotes((n) => ({ ...n, [key]: lines }));
    } catch {
      // The engine could not start (old browser, blocked worker). The check is a courtesy, so say so and go on.
      setNotes((n) => ({ ...n, [key]: [t.unreadable] }));
    } finally {
      setChecking(null);
    }
  }

  async function buildPack() {
    setBuilding(true);
    setPackError(false);
    try {
      const items = have
        .filter((k) => files.current[k])
        .map((k, i) => ({ label: `A-${i + 1}`, title: EVIDENCE_TITLE[k], file: files.current[k]! }));
      const bytes = await buildEvidencePack(items, "Evidence pack");
      const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type: "application/pdf" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `nyaypatra-evidence-${packet.createdAt.slice(0, 10)}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch {
      setPackError(true);
    } finally {
      setBuilding(false);
    }
  }

  const attached = have.filter((k) => files.current[k]).length;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium">{t.privacy}</p>
      {evidenceChecklist(intake.templateId).map(({ key, required }) => {
        const isMissing = missing.includes(key);
        const isHave = have.includes(key);
        const file = files.current[key];
        return (
          <div key={key} className="flex flex-col gap-2 rounded-card border-2 border-ink bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold">{strings.evidence[key]}</span>
              <span className="text-sm font-bold">{required ? t.needed : t.optional}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex min-h-11 cursor-pointer items-center rounded-field border-2 border-ink bg-turmeric px-3 font-extrabold">
                {file ? t.replace : t.choose}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="sr-only"
                  onChange={(e) => void onFile(key, e.target.files?.[0])}
                />
              </label>
              {file ? <span className="break-all text-sm font-medium">{file.name}</span> : null}
              {isHave && !file ? <span className="text-sm font-bold">{t.added}</span> : null}
            </div>
            {!isHave && !isMissing ? (
              <div className="flex flex-wrap gap-4">
                <button type="button" className="min-h-11 text-left text-sm font-bold underline" onClick={() => onHave(toggle(have, key, true))}>
                  {t.haveNoFile}
                </button>
                <button type="button" className="min-h-11 text-left text-sm font-bold underline" onClick={() => onMissing(toggle(missing, key, true))}>
                  {t.dontHave}
                </button>
              </div>
            ) : null}
            {isMissing ? (
              <div className="flex flex-col gap-1 rounded-field bg-peach p-2">
                <p className="text-sm font-bold">{required ? MISSING_EVIDENCE_COST[key][locale] : t.dontHave}</p>
                <button type="button" className="min-h-11 self-start text-sm font-bold underline" onClick={() => onMissing(toggle(missing, key, false))}>
                  {t.undo}
                </button>
              </div>
            ) : null}
            {checking === key ? <p className="text-sm font-medium">{t.checking}</p> : null}
            {(notes[key] ?? []).map((line) => (
              <p key={line} role="status" className="rounded-field bg-butter p-2 text-sm font-bold">
                {line}
              </p>
            ))}
          </div>
        );
      })}
      {blocked.length > 0 ? (
        <p role="status" className="rounded-field border-2 border-ink bg-peach p-3 text-sm font-extrabold">
          {fill(t.blocked, { items: blocked.map((k) => strings.evidence[k]).join(", ") })}
        </p>
      ) : null}
      {attached > 0 ? (
        <div className="flex flex-col items-start gap-1">
          <h4 className="font-extrabold">{t.packTitle}</h4>
          <p className="text-sm font-medium">{t.packBody}</p>
          <Button variant="secondary" onClick={() => void buildPack()} disabled={building}>
            {building ? t.packBuilding : t.packButton}
          </Button>
          {packError ? <p role="alert" className="text-sm font-bold">{t.packError}</p> : null}
        </div>
      ) : null}
    </div>
  );
}
