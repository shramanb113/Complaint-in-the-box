import type { AirlineAssessment, AirlineFacts } from "./airline";
import { formatYMDEn, formatYMDHi, ymdFromISODate } from "./dates";
import { formatInr } from "./money";

export interface AirlineParties {
  airline: string;
  pnr?: string;
  name?: string;
}

const PART_IV = "CAR Section 3, Series M, Part IV";
const PART_II = "CAR Section 3, Series M, Part II";

/**
 * The letter to the airline's Nodal Officer. It asks only for what the DGCA text gives the passenger, and
 * names the paragraph so the airline cannot answer with "policy".
 */
export function buildAirlineLetter(
  facts: AirlineFacts,
  result: AirlineAssessment,
  who: AirlineParties
): { en: string; hi: string } {
  const pnrEn = who.pnr ? `Booking reference (PNR): ${who.pnr}` : "Booking reference (PNR): [add yours]";
  const pnrHi = who.pnr ? `बुकिंग संदर्भ (PNR): ${who.pnr}` : "बुकिंग संदर्भ (PNR): [अपना जोड़ें]";
  const nameEn = who.name ?? "[Your name]";
  const nameHi = who.name ?? "[आपका नाम]";
  const headEn = ["To,", `The Nodal Officer, ${who.airline}`, "", pnrEn, ""];
  const headHi = ["सेवा में,", `नोडल अधिकारी, ${who.airline}`, "", pnrHi, ""];
  const tailEn = [
    "",
    "Please reply within 7 days with a complaint reference number. If this is not resolved, I will complain on AirSewa and, if needed, to the Consumer Commission under the Consumer Protection Act, 2019.",
    "",
    nameEn,
  ];
  const tailHi = [
    "",
    "कृपया 7 दिन में शिकायत संदर्भ संख्या के साथ जवाब दें। समाधान न हुआ तो मैं AirSewa पर और ज़रूरत पड़ने पर उपभोक्ता संरक्षण अधिनियम, 2019 के तहत उपभोक्ता आयोग में शिकायत करूँगा/करूँगी।",
    "",
    nameHi,
  ];

  if (result.kind === "refund" && facts.kind === "refund") {
    const dueEn = formatYMDEn(ymdFromISODate(result.dueOn));
    const dueHi = formatYMDHi(ymdFromISODate(result.dueOn));
    const timing =
      facts.paidBy === "card"
        ? ["credit or debit card payments must be refunded within 7 days of cancellation"]
        : facts.paidBy === "agent"
          ? ["tickets bought through a travel agent or portal must be refunded within 14 working days, and the airline is responsible because the agent is its appointed representative"]
          : ["cash payments must be refunded immediately"];
    return {
      en: [
        ...headEn,
        `Under ${PART_II}, para 3, ${timing[0]}. My ticket was cancelled on ${formatYMDEn(ymdFromISODate(facts.cancelledOn))}, so the refund was due on or about ${dueEn}. It has not reached me.`,
        "",
        "I ask for the full refund to my original mode of payment, with all taxes and fees. A refund held as a credit shell is the passenger's choice under para 3(f), and I do not accept one.",
        ...tailEn,
      ].join("\n"),
      hi: [
        ...headHi,
        `${PART_II}, पैरा 3 के अनुसार ${facts.paidBy === "card" ? "कार्ड से भुगतान का रिफंड रद्द होने के 7 दिन के भीतर" : facts.paidBy === "agent" ? "ट्रैवल एजेंट या पोर्टल से ख़रीदे टिकट का रिफंड 14 कार्य-दिवस के भीतर, और इसकी ज़िम्मेदारी एयरलाइन की है" : "नकद भुगतान का रिफंड तुरंत"} होना चाहिए। मेरा टिकट ${formatYMDHi(ymdFromISODate(facts.cancelledOn))} को रद्द हुआ था, इसलिए रिफंड ${dueHi} के आसपास देय था। वह मुझे नहीं मिला।`,
        "",
        "मैं सभी कर और शुल्क सहित पूरा रिफंड अपने भुगतान के मूल तरीक़े में माँगता/माँगती हूँ। पैरा 3(f) के अनुसार क्रेडिट शेल रखना यात्री की पसंद है, और मैं उसे स्वीकार नहीं करता/करती।",
        ...tailHi,
      ].join("\n"),
    };
  }

  if (result.kind === "denied_boarding") {
    const amount = formatInr(result.compensationInr);
    const alt = facts.kind === "denied_boarding" ? facts.alternate : "within_24h";
    const whyEn =
      alt === "declined"
        ? "I did not take the alternate flight."
        : alt === "after_24h"
          ? "The alternate flight left more than 24 hours after my booked departure."
          : "The alternate flight left within 24 hours of my booked departure.";
    const whyHi =
      alt === "declined"
        ? "मैंने वैकल्पिक उड़ान नहीं ली।"
        : alt === "after_24h"
          ? "वैकल्पिक उड़ान मेरी बुक की उड़ान के 24 घंटे से ज़्यादा बाद की थी।"
          : "वैकल्पिक उड़ान मेरी बुक की उड़ान के 24 घंटे के भीतर की थी।";
    if (result.compensationInr === 0) {
      return {
        en: [...headEn, "I was denied boarding on a confirmed ticket. I note the alternate flight left within an hour, but I ask for the meals and facilities required by para 3.8.1 for my wait.", ...tailEn].join("\n"),
        hi: [...headHi, "कन्फ़र्म टिकट के बावजूद मुझे बोर्डिंग से मना किया गया। मैं मानता/मानती हूँ कि वैकल्पिक उड़ान एक घंटे के भीतर थी, पर प्रतीक्षा के लिए पैरा 3.8.1 के अनुसार भोजन और सुविधाएँ माँगता/माँगती हूँ।", ...tailHi].join("\n"),
      };
    }
    return {
      en: [
        ...headEn,
        `I held a confirmed ticket and was denied boarding against my will. ${whyEn}`,
        "",
        `Under ${PART_IV}, para 3.2.2, I am owed compensation of ${amount}${result.refundTicket ? ", together with a refund of the full value of my ticket" : ""}. Please pay it in cash or by bank transfer, as para 3.7.1 provides.`,
        ...tailEn,
      ].join("\n"),
      hi: [
        ...headHi,
        `मेरे पास कन्फ़र्म टिकट था और मुझे मेरी इच्छा के विरुद्ध बोर्डिंग से मना किया गया। ${whyHi}`,
        "",
        `${PART_IV}, पैरा 3.2.2 के अनुसार मुझे ${amount} का मुआवज़ा${result.refundTicket ? " और टिकट की पूरी क़ीमत का रिफंड" : ""} मिलना चाहिए। कृपया पैरा 3.7.1 के अनुसार इसे नकद या बैंक ट्रांसफ़र से दें।`,
        ...tailHi,
      ].join("\n"),
    };
  }

  // Cancellation.
  const due = result.kind === "cancellation" && result.compensationInr > 0;
  const amount = formatInr(result.kind === "cancellation" ? result.compensationInr : 0);
  return {
    en: [
      ...headEn,
      "My flight was cancelled by the airline.",
      "",
      due
        ? `Under ${PART_IV}, para 3.3.2, I was not informed two weeks ahead, so I am owed compensation of ${amount} in addition to a full refund of my ticket (para 3.3.5 and ${PART_II}).`
        : `I ask for a full refund of my ticket under ${PART_IV}, para 3.3.5 and ${PART_II}.`,
      ...tailEn,
    ].join("\n"),
    hi: [
      ...headHi,
      "एयरलाइन ने मेरी उड़ान रद्द कर दी।",
      "",
      due
        ? `${PART_IV}, पैरा 3.3.2 के अनुसार मुझे दो हफ़्ते पहले सूचना नहीं दी गई, इसलिए टिकट के पूरे रिफंड के साथ ${amount} का मुआवज़ा भी देय है (पैरा 3.3.5 और ${PART_II})।`
        : `मैं ${PART_IV}, पैरा 3.3.5 और ${PART_II} के अनुसार टिकट का पूरा रिफंड माँगता/माँगती हूँ।`,
      ...tailHi,
    ].join("\n"),
  };
}
