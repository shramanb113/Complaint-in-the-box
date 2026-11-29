import { EVIDENCE_KEYS, type EvidenceKey } from "./filing";
import type { TemplateId } from "./types";

export interface EvidenceItem {
  key: EvidenceKey;
  required: boolean;
}

/** Photos matter most when the complaint is about the state of what arrived. */
const PHOTO_REQUIRED: TemplateId[] = ["ecom_damaged", "ecom_wrong_item"];

/**
 * What each kind of problem needs to be taken seriously. A UPI problem is proved by the bank's own
 * record of the payment and the complaint to the bank, not by an order page.
 */
export function evidenceChecklist(templateId: TemplateId): EvidenceItem[] {
  const isUpi = templateId.startsWith("upi_");
  return EVIDENCE_KEYS.map((key) => {
    if (key === "photos_video") return { key, required: PHOTO_REQUIRED.includes(templateId) };
    if (key === "order_confirmation") return { key, required: !isUpi };
    return { key, required: true };
  });
}

export interface EvidenceCheck {
  /** Required items the person has neither provided nor said they do not have. These stop the complaint. */
  blocked: EvidenceKey[];
  /** Required items the person said they do not have. The complaint can go on, but they should know the cost. */
  warnings: EvidenceKey[];
}

export function checkEvidence(templateId: TemplateId, have: EvidenceKey[], markedMissing: EvidenceKey[]): EvidenceCheck {
  const blocked: EvidenceKey[] = [];
  const warnings: EvidenceKey[] = [];
  for (const item of evidenceChecklist(templateId)) {
    if (!item.required || have.includes(item.key)) continue;
    (markedMissing.includes(item.key) ? warnings : blocked).push(item.key);
  }
  return { blocked, warnings };
}

/** What losing each item costs the person, shown when they say they do not have it. */
export const MISSING_EVIDENCE_COST: Record<EvidenceKey, { en: string; hi: string }> = {
  order_confirmation: {
    en: "Without the order confirmation, the company can say it has no record of this order.",
    hi: "ऑर्डर कन्फ़र्मेशन के बिना कंपनी कह सकती है कि उसके पास इस ऑर्डर का कोई रिकॉर्ड नहीं है।",
  },
  payment_proof: {
    en: "Without proof of payment, you cannot show what you paid or that you paid at all.",
    hi: "भुगतान के सबूत के बिना आप यह नहीं दिखा सकते कि कितना और कब चुकाया।",
  },
  photos_video: {
    en: "Without a photo or video, the company can dispute what arrived or what state it was in.",
    hi: "फ़ोटो या वीडियो के बिना कंपनी इस पर सवाल उठा सकती है कि क्या आया और किस हालत में।",
  },
  chat_email_trail: {
    en: "Without the chat or email trail, the company can say you never complained to it first.",
    hi: "चैट या ईमेल के बिना कंपनी कह सकती है कि आपने पहले उससे शिकायत की ही नहीं।",
  },
};
