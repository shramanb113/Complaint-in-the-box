import { addDaysToYMD, formatYMDEn, formatYMDHi, ymdFromISODate, ymdToIsoDate } from "./dates";
import { formatInr } from "./money";

/**
 * RBI circular RBI/2019-20/67 (DPSS.CO.PD No.629/02.01.014/2019-20), 20 Sep 2019, effective 15 Oct 2019:
 * "Harmonisation of Turn Around Time (TAT) and customer compensation for failed transactions".
 * T is the transaction day as a calendar date (circular, Annex note 4), so T+N counts calendar days.
 * Compensation is Rs 100 for each day of delay beyond the limit and is due without the customer asking (para 5).
 */
export type FailedChannel = "upi_not_credited" | "upi_merchant" | "imps" | "card_to_card" | "card_pos" | "card_online" | "atm";

export const COMPENSATION_PER_DAY_INR = 100;
export const FAILED_TAT_DAYS: Record<FailedChannel, number> = {
  upi_not_credited: 1,
  imps: 1,
  card_to_card: 1,
  upi_merchant: 5,
  card_pos: 5,
  card_online: 5,
  atm: 5,
};

export interface FailedFacts {
  channel: FailedChannel;
  transactionOn: string;
  today: string;
  /** The day the money came back, if it has. Counting stops there. */
  reversedOn?: string;
}

export interface FailedAssessment {
  dueOn: string;
  delayDays: number;
  compensationInr: number;
}

function daysBetween(fromIso: string, toIso: string): number {
  const a = ymdFromISODate(fromIso);
  const b = ymdFromISODate(toIso);
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86_400_000);
}

export function assessFailedTransaction(facts: FailedFacts): FailedAssessment {
  const dueOn = ymdToIsoDate(addDaysToYMD(ymdFromISODate(facts.transactionOn), FAILED_TAT_DAYS[facts.channel]));
  const until = facts.reversedOn ?? facts.today;
  const delayDays = Math.max(0, daysBetween(dueOn, until));
  return { dueOn, delayDays, compensationInr: delayDays * COMPENSATION_PER_DAY_INR };
}

export interface FailedParties {
  bank: string;
  amountInr: number;
  /** UTR, card or ATM reference. Optional: it is typed in the browser and never sent anywhere. */
  reference?: string;
  name?: string;
}

const CIRCULAR = "RBI circular RBI/2019-20/67 dated 20 September 2019 on turn-around time and compensation for failed transactions";

export function buildFailedTransactionLetter(
  facts: FailedFacts,
  result: FailedAssessment,
  who: FailedParties
): { en: string; hi: string } {
  const txnEn = formatYMDEn(ymdFromISODate(facts.transactionOn));
  const txnHi = formatYMDHi(ymdFromISODate(facts.transactionOn));
  const dueEn = formatYMDEn(ymdFromISODate(result.dueOn));
  const dueHi = formatYMDHi(ymdFromISODate(result.dueOn));
  const amount = formatInr(who.amountInr);
  const refEn = who.reference ? `Reference: ${who.reference}` : "Reference (UTR / card / ATM): [add yours]";
  const refHi = who.reference ? `संदर्भ: ${who.reference}` : "संदर्भ (UTR / कार्ड / ATM): [अपना जोड़ें]";
  const nameEn = who.name ?? "[Your name]";
  const nameHi = who.name ?? "[आपका नाम]";
  const late = result.compensationInr > 0;
  const comp = formatInr(result.compensationInr);

  const en = [
    "To,",
    `The Nodal Officer, ${who.bank}`,
    "",
    refEn,
    `Amount: ${amount}. Date of transaction: ${txnEn}.`,
    "",
    `The transaction failed and my account was debited, but the money has not been returned. Under the ${CIRCULAR}, it had to be reversed by ${dueEn}.`,
    "",
    late
      ? `It is now ${result.delayDays} days late. The circular requires compensation of ₹100 for each day of delay, credited to my account without my having to ask: ${comp} so far, and ₹100 for each further day. Please reverse ${amount} and credit the compensation.`
      : `Please reverse ${amount} to my account now. If it is not reversed by ${dueEn}, the circular requires compensation of ₹100 for each day of delay, credited without my having to ask.`,
    "",
    "Please reply with a complaint reference number. If this is not resolved, I will complain under the RBI Integrated Ombudsman Scheme.",
    "",
    nameEn,
  ].join("\n");

  const hi = [
    "सेवा में,",
    `नोडल अधिकारी, ${who.bank}`,
    "",
    refHi,
    `राशि: ${amount}। लेन-देन की तारीख़: ${txnHi}।`,
    "",
    `लेन-देन विफल हुआ और मेरे खाते से पैसा कट गया, पर लौटाया नहीं गया। विफल लेन-देन पर टर्न-अराउंड टाइम और मुआवज़े के बारे में RBI के परिपत्र RBI/2019-20/67 (20 सितंबर 2019) के अनुसार इसे ${dueHi} तक लौटाना था।`,
    "",
    late
      ? `अब ${result.delayDays} दिन की देर हो चुकी है। परिपत्र के अनुसार हर दिन की देरी पर ₹100 का मुआवज़ा मेरे खाते में बिना मेरे माँगे जमा होना चाहिए: अब तक ${comp}, और आगे हर दिन के ₹100। कृपया ${amount} लौटाएँ और मुआवज़ा जमा करें।`
      : `कृपया ${amount} अभी मेरे खाते में लौटाएँ। ${dueHi} तक न लौटे तो परिपत्र के अनुसार हर दिन की देरी पर ₹100 का मुआवज़ा बिना मेरे माँगे जमा होना चाहिए।`,
    "",
    "कृपया शिकायत संदर्भ संख्या के साथ जवाब दें। समाधान न हुआ तो मैं RBI एकीकृत लोकपाल योजना के तहत शिकायत करूँगा/करूँगी।",
    "",
    nameHi,
  ].join("\n");

  return { en, hi };
}
