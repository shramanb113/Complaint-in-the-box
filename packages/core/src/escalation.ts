import { addDaysToYMD, formatYMDEn, formatYMDHi, nowToIstYMD, ymdFromISODate, type YMD } from "./dates";
import { formatInr } from "./money";
import { packetDeadline } from "./packetDeadline";
import { REMEDY_TEXT } from "./remedyText";
import type { CompanyCatalog, Intake, Packet } from "./types";

/** Platforms that must name a Grievance Officer under the Consumer Protection (E-Commerce) Rules, 2020. UPI disputes go to the bank instead. */
export function hasGrievanceOfficerStep(category: Intake["category"]): boolean {
  return category !== "upi";
}

/** Rule 4(5): acknowledge within 48 hours, resolve within one month. */
export const GRIEVANCE_ACK_DAYS = 2;
export const GRIEVANCE_RESOLVE_DAYS = 30;

export type EscalationStepId = "company_reply" | "grievance_officer" | "no_acknowledgement" | "not_resolved";

export interface EscalationStep {
  id: EscalationStepId;
  date: YMD;
}

/**
 * The dated path after the chat message: the reply-by date, the day the Grievance Officer letter goes,
 * and the two dates on which the person may move on to the National Consumer Helpline. Empty for UPI.
 */
export function escalationSteps(packet: Packet): EscalationStep[] {
  if (!hasGrievanceOfficerStep(packet.intake.category)) return [];
  const replyBy = packetDeadline(packet);
  return [
    { id: "company_reply", date: replyBy },
    { id: "grievance_officer", date: replyBy },
    { id: "no_acknowledgement", date: addDaysToYMD(replyBy, GRIEVANCE_ACK_DAYS) },
    { id: "not_resolved", date: addDaysToYMD(replyBy, GRIEVANCE_RESOLVE_DAYS) },
  ];
}

export interface GrievanceLetter {
  subject: { en: string; hi: string };
  body: { en: string; hi: string };
}

/** The second letter: to the platform's Grievance Officer, to be sent on the reply-by date if the chat got nowhere. */
export function buildGrievanceLetter(
  intake: Intake,
  catalog: CompanyCatalog,
  replyBy: YMD,
  now: Date = new Date(),
): GrievanceLetter {
  const company = catalog[intake.platform]?.legalName ?? intake.companyName ?? intake.platform;
  const orderEn = intake.orderId ?? "[order ID: attach the screenshot]";
  const orderHi = intake.orderId ?? "[ऑर्डर ID: स्क्रीनशॉट संलग्न करें]";
  const wroteOn = nowToIstYMD(now);
  const paid = ymdFromISODate(intake.paidOn);
  const remedy = REMEDY_TEXT[intake.desiredRemedy];
  const amount = formatInr(intake.amountInr);

  const en = [
    "To,",
    `The Grievance Officer, ${company}`,
    "",
    "I am writing to you under Rule 4(5) of the Consumer Protection (E-Commerce) Rules, 2020.",
    "",
    `Order ID: ${orderEn}`,
    `Amount: ${amount}, paid on ${formatYMDEn(paid)}`,
    "",
    `On ${formatYMDEn(wroteOn)} I complained to you through the app and gave you until ${formatYMDEn(replyBy)} to fix this. It is still not fixed.`,
    "",
    `What happened: ${intake.whatHappened}`,
    "",
    `What I ask: ${remedy.en}`,
    "",
    "The Rules require you to acknowledge this complaint within 48 hours and resolve it within one month. Please reply with a complaint reference number.",
    "",
    "If it is not resolved, I will take it to the National Consumer Helpline (1915) and, if needed, to the Consumer Commission under the Consumer Protection Act, 2019.",
    "",
    intake.userDisplayName ?? "[Your name]",
  ].join("\n");

  const hi = [
    "सेवा में,",
    `शिकायत अधिकारी, ${company}`,
    "",
    "मैं उपभोक्ता संरक्षण (ई-कॉमर्स) नियम, 2020 के नियम 4(5) के तहत आपको यह पत्र लिख रहा/रही हूँ।",
    "",
    `ऑर्डर ID: ${orderHi}`,
    `राशि: ${amount}, भुगतान की तारीख़: ${formatYMDHi(paid)}`,
    "",
    `${formatYMDHi(wroteOn)} को मैंने ऐप के ज़रिए आपसे शिकायत की थी और ${formatYMDHi(replyBy)} तक समाधान का समय दिया था। समस्या अब भी हल नहीं हुई है।`,
    "",
    `क्या हुआ: ${intake.whatHappened}`,
    "",
    `मेरी माँग: ${remedy.hi}`,
    "",
    "नियमों के अनुसार आपको 48 घंटे में शिकायत की पावती देनी है और एक महीने में उसका समाधान करना है। कृपया शिकायत संदर्भ संख्या के साथ जवाब दें।",
    "",
    "समाधान न हुआ तो मैं राष्ट्रीय उपभोक्ता हेल्पलाइन (1915) और ज़रूरत पड़ने पर उपभोक्ता संरक्षण अधिनियम, 2019 के तहत उपभोक्ता आयोग जाऊँगा/जाऊँगी।",
    "",
    intake.userDisplayName ?? "[आपका नाम]",
  ].join("\n");

  return {
    subject: {
      en: `Grievance under E-Commerce Rules 2020: order ${orderEn}, ${amount}`,
      hi: `ई-कॉमर्स नियम 2020 के तहत शिकायत: ऑर्डर ${orderHi}, ${amount}`,
    },
    body: { en, hi },
  };
}
