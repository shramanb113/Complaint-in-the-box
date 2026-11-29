import { ulid } from "ulid";
import type { Intake, Packet, CompanyCatalog } from "./types";
import {
  type YMD,
  computeDeadlineYMD,
  ymdFromISODate,
  formatYMDEn,
  formatYMDHi,
} from "./dates";
import { formatInr, formatInrNumber } from "./money";
import { REMEDY_TEXT } from "./remedyText";
import { loadTemplateFile, fillSlots } from "./templateLoader";
import { utrLine, UTR_BANK_MISSING, UTR_TOKEN } from "./utr";
import { truncateGraphemes } from "./text";
import { buildGrievanceLetter, hasGrievanceOfficerStep } from "./escalation";

const WHATSAPP_MAX_CHARS = 700;
const TRUNCATION_ELLIPSIS = "…";

/**
 * Slots shrunk, in this order, when the WhatsApp text is over budget. The
 * secondary "already tried" line goes first; the user's own narrative is
 * shrunk last so the closing demand/deadline/escalation language and the core
 * facts are never cut off.
 */
const SHRINKABLE_SLOTS = ["alreadyDidLine", "whatHappened"] as const;

/**
 * The browser swaps UTR_TOKEN for a real UTR (up to 35 chars) or the "not
 * available" wording, which can be longer than the token line. Reserve the
 * worst case so the text is still <= WHATSAPP_MAX_CHARS after substitution.
 */
const UTR_MAX_LENGTH = 35;
const UTR_WORST_CASE_GROWTH =
  Math.max(
    utrLine(undefined, "en").length,
    utrLine(undefined, "hi").length,
    utrLine("x".repeat(UTR_MAX_LENGTH), "en").length
  ) - utrLine(UTR_TOKEN, "en").length;

const occurrences = (text: string): number => text.split(UTR_TOKEN).length - 1;

/**
 * Fills the WhatsApp template and enforces the PRD's <=700-char cap by
 * shrinking the slot *values* (not the assembled string) and re-filling.
 * applyUtr replaces every UTR_TOKEN, including any the user typed into free
 * text, so the cap applies to the text *after* the worst-case substitution of
 * each occurrence still present.
 */
function fillWhatsappWithinBudget(template: string, slots: Record<string, string>): string {
  let adjusted = slots;
  let filled = fillSlots(template, adjusted);
  for (const key of SHRINKABLE_SLOTS) {
    const budget = WHATSAPP_MAX_CHARS - occurrences(filled) * UTR_WORST_CASE_GROWTH;
    const overBudget = filled.length - budget;
    if (overBudget <= 0) break;
    const original = adjusted[key] ?? "";
    if (original.length === 0) continue;
    const targetLength = Math.max(0, original.length - overBudget - TRUNCATION_ELLIPSIS.length);
    // Whole characters only: a plain slice can split emoji pairs and Devanagari conjuncts.
    const cut = truncateGraphemes(original, targetLength);
    adjusted = {
      ...adjusted,
      [key]: cut.trimEnd() + TRUNCATION_ELLIPSIS,
    };
    filled = fillSlots(template, adjusted);
  }
  return filled;
}

const PORTAL_LINKS_ECOM = [
  {
    label: "National Consumer Helpline (NCH)",
    href: "https://consumerhelpline.gov.in/",
    help: "File a formal consumer complaint online.",
  },
  {
    label: "e-Jagriti (Consumer Commission)",
    href: "https://e-jagriti.gov.in/",
    help: "File a case with the Consumer Commission.",
  },
];

const PORTAL_LINKS_UPI = [
  {
    label: "RBI Complaint Management System (CMS)",
    href: "https://cms.rbi.org.in/",
    help: "Escalate to the RBI Banking Ombudsman.",
  },
  {
    label: "NPCI UPI Help",
    href: "https://www.npci.org.in/what-we-do/upi/faqs",
    help: "UPI-specific dispute guidance.",
  },
];

/** The payment app or platform itself: "Google Pay", "Flipkart Internet Private Limited", or "my UPI app" for an app we do not list. */
function appLabel(intake: Intake, catalog: CompanyCatalog, locale: "en" | "hi"): string {
  if (intake.category === "upi") {
    return catalog[intake.platform]?.legalName ?? (locale === "en" ? "my UPI app" : "मेरे UPI ऐप");
  }
  return catalog[intake.platform]?.legalName ?? intake.companyName ?? intake.platform;
}

/**
 * Who the letter is addressed to. For ecommerce/food, the platform IS the
 * company. For UPI, the platform is just the payment app — the actual
 * recipient (a merchant, a shop, a person) comes from companyName.
 */
function recipientLabel(intake: Intake, catalog: CompanyCatalog): string {
  if (intake.category === "upi") {
    return intake.companyName ?? "the recipient";
  }
  return catalog[intake.platform]?.legalName ?? intake.companyName ?? intake.platform;
}

function buildSlots(intake: Intake, catalog: CompanyCatalog, deadline: YMD) {
  if (
    intake.templateId === "fee_drip_pricing" &&
    (intake.listedPriceInr === undefined || intake.listedPriceInr >= intake.amountInr)
  ) {
    throw new Error("fee_drip_pricing requires listedPriceInr < amountInr");
  }
  const remedy = REMEDY_TEXT[intake.desiredRemedy];
  const platformNameEn = appLabel(intake, catalog, "en");
  const platformNameHi = appLabel(intake, catalog, "hi");
  const companyName = recipientLabel(intake, catalog);
  const alreadyDidEn = intake.alreadyDid
    ? `Already tried: ${intake.alreadyDid}. No resolution.`
    : "";
  const alreadyDidHi = intake.alreadyDid
    ? `पहले किया गया प्रयास: ${intake.alreadyDid}। अभी तक समाधान नहीं हुआ।`
    : "";
  const utrLineEn = utrLine(intake.utr, "en");
  const utrLineHi = utrLine(intake.utr, "hi");
  const paidOnYMD = ymdFromISODate(intake.paidOn);
  const deliveredOnYMD = intake.deliveredOn ? ymdFromISODate(intake.deliveredOn) : null;
  const listedPriceInrFormatted =
    intake.listedPriceInr !== undefined ? formatInrNumber(intake.listedPriceInr) : "";
  const priceDifferenceFormatted =
    intake.listedPriceInr !== undefined
      ? formatInrNumber(intake.amountInr - intake.listedPriceInr)
      : "";

  return {
    en: {
      orderId: intake.orderId ?? "[ORDER ID NOT PROVIDED — attach screenshot]",
      platformName: platformNameEn,
      companyName,
      amountInr: formatInrNumber(intake.amountInr),
      listedPriceInr: listedPriceInrFormatted,
      priceDifference: priceDifferenceFormatted,
      paidOnFormatted: formatYMDEn(paidOnYMD),
      deliveredOnFormatted: deliveredOnYMD
        ? formatYMDEn(deliveredOnYMD)
        : "[DELIVERY DATE NOT PROVIDED]",
      whatHappened: intake.whatHappened,
      alreadyDidLine: alreadyDidEn,
      remedyText: remedy.en,
      deadlineFormatted: formatYMDEn(deadline),
      utrLine: utrLineEn,
      userDisplayName: intake.userDisplayName ?? "[Your name]",
      city: intake.city ?? "",
    },
    hi: {
      orderId: intake.orderId ?? "[ऑर्डर आईडी उपलब्ध नहीं — स्क्रीनशॉट संलग्न करें]",
      platformName: platformNameHi,
      companyName,
      amountInr: formatInrNumber(intake.amountInr),
      listedPriceInr: listedPriceInrFormatted,
      priceDifference: priceDifferenceFormatted,
      paidOnFormatted: formatYMDHi(paidOnYMD),
      deliveredOnFormatted: deliveredOnYMD
        ? formatYMDHi(deliveredOnYMD)
        : "[डिलीवरी तिथि उपलब्ध नहीं]",
      whatHappened: intake.whatHappened,
      alreadyDidLine: alreadyDidHi,
      remedyText: remedy.hi,
      deadlineFormatted: formatYMDHi(deadline),
      utrLine: utrLineHi,
      userDisplayName: intake.userDisplayName ?? "[आपका नाम]",
      city: intake.city ?? "",
    },
  };
}

function nchFields(intake: Intake, catalog: CompanyCatalog, deadline: YMD): Record<string, string> {
  return {
    "Company / Platform Name": recipientLabel(intake, catalog),
    "Order / Transaction ID": intake.orderId ?? "Not available",
    "Amount (INR)": formatInr(intake.amountInr),
    "Date of Purchase / Payment": formatYMDEn(ymdFromISODate(intake.paidOn)),
    "Nature of Complaint": intake.whatHappened,
    "Remedy Sought": REMEDY_TEXT[intake.desiredRemedy].en,
    "Response Deadline Given to Company": formatYMDEn(deadline),
  };
}

function bankFields(intake: Intake, deadline: YMD): Record<string, string> | undefined {
  if (intake.category !== "upi") return undefined;
  return {
    "UTR / Transaction Reference": intake.utr ?? UTR_BANK_MISSING,
    "Amount (INR)": formatInr(intake.amountInr),
    "Date of Transaction": formatYMDEn(ymdFromISODate(intake.paidOn)),
    "Remitting App": intake.platform === "other" ? "Other UPI app" : intake.platform,
    Issue: intake.whatHappened,
    "Deadline Given to Bank": formatYMDEn(deadline),
  };
}

function nextSteps(intake: Intake): { en: string[]; hi: string[] } {
  if (intake.category === "upi") {
    return {
      en: [
        "First, send this to your own bank's grievance cell or nodal officer, not only to the shop or app. Give them the UTR and ask for a complaint reference number.",
        "Give the bank time to reply. If it rejects your complaint, or you hear nothing for 30 days, file on the RBI Complaint Management System (CMS) for the RBI Ombudsman.",
        "If it is still not resolved after that, you can also file a case on e-Jagriti under the Consumer Protection Act, 2019.",
      ],
      hi: [
        "सबसे पहले यह अपने बैंक के शिकायत सेल या नोडल अधिकारी को भेजें, सिर्फ़ दुकान या ऐप को नहीं। उन्हें UTR दें और शिकायत संदर्भ संख्या माँगें।",
        "बैंक को जवाब देने का समय दें। अगर वह शिकायत ख़ारिज कर दे, या 30 दिन तक कोई जवाब न आए, तो RBI लोकपाल के लिए RBI शिकायत प्रबंधन प्रणाली (CMS) पर शिकायत दर्ज करें।",
        "उसके बाद भी समाधान न हो, तो उपभोक्ता संरक्षण अधिनियम, 2019 के तहत e-Jagriti पर मामला भी दर्ज कर सकते हैं।",
      ],
    };
  }
  return {
    en: [
      "Send this message/email to the platform's official grievance channel.",
      "If unresolved after the deadline, file a complaint on the National Consumer Helpline (1915) or consumerhelpline.gov.in.",
      "If still unresolved, file a case on e-Jagriti under the Consumer Protection Act, 2019.",
    ],
    hi: [
      "यह संदेश/ईमेल प्लेटफ़ॉर्म के आधिकारिक शिकायत चैनल पर भेजें।",
      "यदि डेडलाइन के बाद भी समाधान नहीं होता, तो नेशनल कंज्यूमर हेल्पलाइन (1915) या consumerhelpline.gov.in पर शिकायत दर्ज करें।",
      "यदि फिर भी समाधान नहीं होता, तो उपभोक्ता संरक्षण अधिनियम, 2019 के तहत e-Jagriti पर मामला दर्ज करें।",
    ],
  };
}

export function generatePacket(intake: Intake, catalog: CompanyCatalog, now: Date = new Date()): Packet {
  const deadline = computeDeadlineYMD(intake.deadlineDays, now);
  const slots = buildSlots(intake, catalog, deadline);
  const en = loadTemplateFile(intake.templateId, "en");
  const hi = loadTemplateFile(intake.templateId, "hi");
  const { utr: _utr, ...intakeWithoutUtr } = intake;

  return {
    id: ulid(),
    createdAt: now.toISOString(),
    intake: intakeWithoutUtr,
    artifacts: {
      whatsapp: {
        en: fillWhatsappWithinBudget(en.whatsapp, slots.en),
        hi: fillWhatsappWithinBudget(hi.whatsapp, slots.hi),
      },
      emailSubject: {
        en: fillSlots(en.email_subject, slots.en),
        hi: fillSlots(hi.email_subject, slots.hi),
      },
      emailBody: {
        en: fillSlots(en.email_body, slots.en),
        hi: fillSlots(hi.email_body, slots.hi),
      },
      nchFields: nchFields(intake, catalog, deadline),
      bankFields: bankFields(intake, deadline),
      portalLinks: intake.category === "upi" ? PORTAL_LINKS_UPI : PORTAL_LINKS_ECOM,
      nextSteps: nextSteps(intake),
      ...(hasGrievanceOfficerStep(intake.category)
        ? { grievanceLetter: buildGrievanceLetter(intake, catalog, deadline, now) }
        : {}),
    },
  };
}
