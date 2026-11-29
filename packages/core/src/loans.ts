import { addDaysToYMD, formatYMDEn, formatYMDHi, nowToIstYMD, ymdFromISODate, ymdToIsoDate } from "./dates";
import { formatInr } from "./money";

/*
 * Two RBI rules for people who have closed a loan, as consolidated on 28 Nov 2025:
 *
 *  Documents: Commercial Banks - Responsible Business Conduct Directions, 2025 (RBI/2025-26/170), Chapter VIII
 *  Section F, paras 354-360. Original movable / immovable property documents released and charges removed
 *  within 30 days of full repayment or settlement; Rs 5,000 for each day of delay attributable to the bank;
 *  if documents are lost or damaged, 30 more days (penalty after 60 in all) and the bank bears the cost of
 *  duplicates. Applies where release fell due on or after 1 Dec 2023. Section F covers "personal loans".
 *
 *  Credit report: Commercial Banks - Credit Information Reporting Directions, 2025 (RBI/DOR/2025-26/156),
 *  para 35. Rs 100 per calendar day if a complaint is not resolved within 30 calendar days of first filing
 *  with the lender or the credit bureau (lender 21 days, bureau 9); credited within 5 working days of
 *  resolution. Wrongful denial of compensation can go to the RBI Ombudsman.
 *
 * Read on 29 Nov 2026 for commercial banks only. NBFCs, housing finance companies, small finance and
 * co-operative banks have their own directions, not read.
 */

export const DOCUMENT_RULES_FROM = "2023-12-01";
export const DOCUMENT_DAYS = 30;
export const DOCUMENT_DAYS_IF_LOST = 60;
export const DOCUMENT_PENALTY_PER_DAY = 5_000;
export const CREDIT_DAYS = 30;
export const CREDIT_LENDER_DAYS = 21;
export const CREDIT_PENALTY_PER_DAY = 100;

export type LenderKind = "commercial" | "other";
export type LoanKind = "home" | "property" | "vehicle" | "personal";

const plusDays = (iso: string, days: number) => ymdToIsoDate(addDaysToYMD(ymdFromISODate(iso), days));
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
const todayIso = (now: Date) => ymdToIsoDate(nowToIstYMD(now));

/** Whether the rule text we read applies to this lender. */
export type LoanCoverage = "checked" | "not_checked";

export interface Ombudsman {
  canFileFrom: string;
  fileBy: string;
}

/** RB-IOS 2026: 30 days after the lender received the complaint, then 90 days to file. */
function ombudsmanFrom(complainedOn: string | undefined): Ombudsman | undefined {
  if (!complainedOn) return undefined;
  const canFileFrom = plusDays(complainedOn, 30);
  return { canFileFrom, fileBy: plusDays(canFileFrom, 90) };
}

/* ------------------------------------------------------------- documents ------------------------------------------------------------- */

export interface DocumentFacts {
  lenderKind: LenderKind;
  loanKind: LoanKind;
  /** The day the loan was fully repaid or settled (ISO). */
  closedOn: string;
  /** The day the documents were handed back. Leave out if they have not been. */
  returnedOn?: string;
  /** The bank says the documents are lost or damaged. */
  lost: boolean;
  /** When the person first asked the bank in writing. */
  complainedOn?: string;
}

export interface DocumentAssessment {
  coverage: LoanCoverage;
  /** False when the release fell due before 1 Dec 2023, when the rule did not yet exist. */
  ruleApplies: boolean;
  returnBy: string;
  /** Days late so far (or in total, once returned). 0 when not late. */
  daysLate: number;
  /** Rs 5,000 x days late. Owed only when the delay is the bank's fault. */
  compensationInr: number;
  stillWaiting: boolean;
  ombudsman?: Ombudsman;
}

export function assessDocuments(facts: DocumentFacts, now: Date = new Date()): DocumentAssessment {
  const returnBy = plusDays(facts.closedOn, facts.lost ? DOCUMENT_DAYS_IF_LOST : DOCUMENT_DAYS);
  const end = facts.returnedOn ?? todayIso(now);
  const ruleApplies = returnBy >= DOCUMENT_RULES_FROM;
  const daysLate = ruleApplies ? Math.max(0, daysBetween(returnBy, end)) : 0;
  return {
    coverage: facts.lenderKind === "commercial" ? "checked" : "not_checked",
    ruleApplies,
    returnBy,
    daysLate,
    compensationInr: daysLate * DOCUMENT_PENALTY_PER_DAY,
    stillWaiting: !facts.returnedOn,
    ombudsman: ombudsmanFrom(facts.complainedOn),
  };
}

/* ------------------------------------------------------------- credit report ------------------------------------------------------------- */

export interface CreditFacts {
  lenderKind: LenderKind;
  /** The day the complaint was first filed with the lender or the credit bureau (ISO). */
  complainedOn: string;
  /** The day the corrected report was sent. Leave out if not yet. */
  resolvedOn?: string;
}

export interface CreditAssessment {
  coverage: LoanCoverage;
  /** The lender's share of the 30 days ends here. */
  lenderBy: string;
  resolveBy: string;
  daysLate: number;
  /** Rs 100 x days late, split between lender and bureau by who caused the delay. */
  compensationInr: number;
  stillWaiting: boolean;
  /** Credited within 5 working days of resolution. */
  ombudsman: Ombudsman;
}

export function assessCreditDispute(facts: CreditFacts, now: Date = new Date()): CreditAssessment {
  const resolveBy = plusDays(facts.complainedOn, CREDIT_DAYS);
  const end = facts.resolvedOn ?? todayIso(now);
  const daysLate = Math.max(0, daysBetween(resolveBy, end));
  return {
    coverage: facts.lenderKind === "commercial" ? "checked" : "not_checked",
    lenderBy: plusDays(facts.complainedOn, CREDIT_LENDER_DAYS),
    resolveBy,
    daysLate,
    compensationInr: daysLate * CREDIT_PENALTY_PER_DAY,
    stillWaiting: !facts.resolvedOn,
    ombudsman: ombudsmanFrom(facts.complainedOn)!,
  };
}

/* ------------------------------------------------------------- letters ------------------------------------------------------------- */

export interface LoanLetterDetails {
  lenderName: string;
  customerName: string;
  /** Loan account number. People share these freely with their lender; it stays in the browser. */
  loanAccount?: string;
  /** For a vehicle loan: the registration number. */
  vehicleNumber?: string;
}

export interface Letter {
  subject: { en: string; hi: string };
  body: { en: string; hi: string };
}

const en = (iso: string) => formatYMDEn(ymdFromISODate(iso));
const hi = (iso: string) => formatYMDHi(ymdFromISODate(iso));
const join = (parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n\n");

const LOAN_EN: Record<LoanKind, string> = { home: "home loan", property: "loan against property", vehicle: "vehicle loan", personal: "loan" };
const LOAN_HI: Record<LoanKind, string> = { home: "होम लोन", property: "प्रॉपर्टी पर लोन", vehicle: "वाहन लोन", personal: "लोन" };
const DOCS_EN: Record<LoanKind, string> = {
  home: "all original property documents, and remove the charge registered on the property",
  property: "all original property documents, and remove the charge registered on the property",
  vehicle: "the No Objection Certificate and Form 35 for removing the hypothecation, and any original documents you hold",
  personal: "all original documents you hold as security, and remove any charge registered against them",
};
const DOCS_HI: Record<LoanKind, string> = {
  home: "प्रॉपर्टी के सभी मूल दस्तावेज़ लौटाएँ, और प्रॉपर्टी पर दर्ज चार्ज हटाएँ",
  property: "प्रॉपर्टी के सभी मूल दस्तावेज़ लौटाएँ, और प्रॉपर्टी पर दर्ज चार्ज हटाएँ",
  vehicle: "हाइपोथिकेशन हटाने के लिए NOC और फ़ॉर्म 35, और आपके पास रखे सभी मूल दस्तावेज़ लौटाएँ",
  personal: "ज़मानत के रूप में रखे सभी मूल दस्तावेज़ लौटाएँ, और उन पर दर्ज चार्ज हटाएँ",
};

export function buildDocumentLetter(facts: DocumentFacts, a: DocumentAssessment, d: LoanLetterDetails): Letter {
  const acct = d.loanAccount ? ` (loan account ${d.loanAccount})` : "";
  const acctHi = d.loanAccount ? ` (लोन खाता ${d.loanAccount})` : "";
  const veh = facts.loanKind === "vehicle" && d.vehicleNumber ? ` for vehicle ${d.vehicleNumber}` : "";
  const vehHi = facts.loanKind === "vehicle" && d.vehicleNumber ? ` (वाहन ${d.vehicleNumber})` : "";
  const late = a.daysLate > 0;
  const bodyEn = join([
    `Dear ${d.lenderName} Grievance Team,`,
    `I fully repaid my ${LOAN_EN[facts.loanKind]}${veh}${acct} on ${en(facts.closedOn)}.`,
    `Under the Reserve Bank of India (Commercial Banks - Responsible Business Conduct) Directions, 2025 (paragraphs 354 to 360), the bank must release all original property documents and remove registered charges within 30 days of full repayment${facts.lost ? ", or within 60 days where the documents are lost or damaged, bearing the cost of duplicates" : ""}, and must pay ₹5,000 for each day of delay attributable to the bank.`,
    late
      ? `The documents were due by ${en(a.returnBy)} and ${a.stillWaiting ? `have still not been returned, ${a.daysLate} days late as of today` : `were returned only on ${en(facts.returnedOn!)}, ${a.daysLate} days late`}. The compensation due so far is ${formatInr(a.compensationInr)}.`
      : `The documents are due by ${en(a.returnBy)}.`,
    a.stillWaiting
      ? `I request that you ${DOCS_EN[facts.loanKind]}, tell me where I can collect them, and${late ? ` credit the compensation of ${formatInr(a.compensationInr)} and ₹5,000 for every further day of delay` : " confirm the date"}.`
      : `I request that you credit the compensation of ${formatInr(a.compensationInr)} to my account.`,
    `Please acknowledge this letter with a complaint number. If it is not resolved within 30 days, I will file a complaint under the Reserve Bank - Integrated Ombudsman Scheme, 2026.`,
    `Regards,\n${d.customerName}`,
  ]);
  const bodyHi = join([
    `प्रिय ${d.lenderName} शिकायत टीम,`,
    `मैंने अपना ${LOAN_HI[facts.loanKind]}${vehHi}${acctHi} ${hi(facts.closedOn)} को पूरा चुका दिया।`,
    `भारतीय रिज़र्व बैंक (वाणिज्यिक बैंक - ज़िम्मेदार व्यावसायिक आचरण) निर्देश, 2025 (अनुच्छेद 354 से 360) के अनुसार, बैंक को पूरा भुगतान होने के 30 दिनों में सभी मूल प्रॉपर्टी दस्तावेज़ लौटाने और दर्ज चार्ज हटाने होंगे${facts.lost ? ", और दस्तावेज़ खो जाने या ख़राब होने पर 60 दिनों में, डुप्लिकेट का ख़र्च उठाते हुए" : ""}, और बैंक की वजह से हुई देरी के हर दिन के लिए ₹5,000 देने होंगे।`,
    late
      ? `दस्तावेज़ ${hi(a.returnBy)} तक मिलने थे और ${a.stillWaiting ? `आज तक नहीं मिले, ${a.daysLate} दिन की देरी` : `${hi(facts.returnedOn!)} को मिले, ${a.daysLate} दिन की देरी से`}। अब तक का बकाया मुआवज़ा ${formatInr(a.compensationInr)} है।`
      : `दस्तावेज़ ${hi(a.returnBy)} तक मिलने हैं।`,
    a.stillWaiting
      ? `कृपया ${DOCS_HI[facts.loanKind]}, बताएँ कि मैं उन्हें कहाँ से ले सकता/सकती हूँ, और ${late ? `${formatInr(a.compensationInr)} का मुआवज़ा और आगे की हर दिन की देरी के लिए ₹5,000 जमा करें` : "तारीख़ की पुष्टि करें"}।`
      : `कृपया ${formatInr(a.compensationInr)} का मुआवज़ा मेरे खाते में जमा करें।`,
    `कृपया शिकायत संख्या के साथ इस पत्र की पावती दें। 30 दिनों में हल न होने पर मैं रिज़र्व बैंक - एकीकृत लोकपाल योजना, 2026 के तहत शिकायत दर्ज करूँगा/करूँगी।`,
    `सादर,\n${d.customerName}`,
  ]);
  return {
    subject: {
      en: late
        ? `Loan documents ${a.daysLate} days past the 30-day RBI deadline${acct}: ${formatInr(a.compensationInr)} compensation due`
        : `Release of loan documents after closure on ${en(facts.closedOn)}${acct}`,
      hi: late
        ? `लोन दस्तावेज़ RBI की 30 दिन की समय-सीमा से ${a.daysLate} दिन लेट${acctHi}: ${formatInr(a.compensationInr)} मुआवज़ा बकाया`
        : `${hi(facts.closedOn)} को बंद लोन के दस्तावेज़ लौटाने का अनुरोध${acctHi}`,
    },
    body: { en: bodyEn, hi: bodyHi },
  };
}

export function buildCreditLetter(facts: CreditFacts, a: CreditAssessment, d: LoanLetterDetails & { errorDescription: string }): Letter {
  const acct = d.loanAccount ? ` (account ${d.loanAccount})` : "";
  const acctHi = d.loanAccount ? ` (खाता ${d.loanAccount})` : "";
  const late = a.daysLate > 0;
  const bodyEn = join([
    `Dear ${d.lenderName} Grievance Team,`,
    `On ${en(facts.complainedOn)} I complained that my credit report shows wrong information about my account${acct}: ${d.errorDescription}`,
    `Under the Reserve Bank of India (Commercial Banks - Credit Information Reporting) Directions, 2025 (paragraph 35), a complaint must be resolved within 30 calendar days of filing, the bank must send the correction to the credit bureaus within 21 days, and I am entitled to ₹100 for each calendar day of delay, credited to my bank account within five working days of resolution.`,
    late
      ? `The complaint was due to be resolved by ${en(a.resolveBy)}. ${a.stillWaiting ? `It is ${a.daysLate} days late as of today` : `It was resolved on ${en(facts.resolvedOn!)}, ${a.daysLate} days late`}, so ${formatInr(a.compensationInr)} is due.`
      : `The complaint must be resolved by ${en(a.resolveBy)}, and the correction sent to the bureaus by ${en(a.lenderBy)}.`,
    a.stillWaiting
      ? `I request that you correct the information with every credit bureau, send me the corrected report, and${late ? ` credit the compensation of ${formatInr(a.compensationInr)} and ₹100 for every further day` : " confirm the dates"}.`
      : `I request that you credit the compensation of ${formatInr(a.compensationInr)} to my account.`,
    `If this is not resolved, I will file a complaint under the Reserve Bank - Integrated Ombudsman Scheme, 2026.`,
    `Regards,\n${d.customerName}`,
  ]);
  const bodyHi = join([
    `प्रिय ${d.lenderName} शिकायत टीम,`,
    `मैंने ${hi(facts.complainedOn)} को शिकायत की थी कि मेरी क्रेडिट रिपोर्ट में मेरे खाते${acctHi} की ग़लत जानकारी है: ${d.errorDescription}`,
    `भारतीय रिज़र्व बैंक (वाणिज्यिक बैंक - क्रेडिट सूचना रिपोर्टिंग) निर्देश, 2025 (अनुच्छेद 35) के अनुसार, शिकायत दर्ज होने के 30 कैलेंडर दिनों में सुलझानी होगी, बैंक को 21 दिनों में क्रेडिट ब्यूरो को सुधार भेजना होगा, और देरी के हर कैलेंडर दिन के लिए मुझे ₹100 मिलेंगे, जो हल होने के पाँच कार्य-दिवसों में मेरे बैंक खाते में जमा होंगे।`,
    late
      ? `शिकायत ${hi(a.resolveBy)} तक सुलझनी थी। ${a.stillWaiting ? `आज तक ${a.daysLate} दिन की देरी है` : `यह ${hi(facts.resolvedOn!)} को, ${a.daysLate} दिन की देरी से सुलझी`}, इसलिए ${formatInr(a.compensationInr)} बकाया है।`
      : `शिकायत ${hi(a.resolveBy)} तक सुलझनी है, और सुधार ${hi(a.lenderBy)} तक ब्यूरो को भेजा जाना है।`,
    a.stillWaiting
      ? `कृपया हर क्रेडिट ब्यूरो में जानकारी सुधारें, मुझे सुधरी हुई रिपोर्ट भेजें, और ${late ? `${formatInr(a.compensationInr)} का मुआवज़ा और आगे के हर दिन के लिए ₹100 जमा करें` : "तारीख़ों की पुष्टि करें"}।`
      : `कृपया ${formatInr(a.compensationInr)} का मुआवज़ा मेरे खाते में जमा करें।`,
    `हल न होने पर मैं रिज़र्व बैंक - एकीकृत लोकपाल योजना, 2026 के तहत शिकायत दर्ज करूँगा/करूँगी।`,
    `सादर,\n${d.customerName}`,
  ]);
  return {
    subject: {
      en: late
        ? `Credit report error not corrected in 30 days${acct}: ${formatInr(a.compensationInr)} compensation due`
        : `Correction of credit report error${acct}`,
      hi: late
        ? `क्रेडिट रिपोर्ट की ग़लती 30 दिन में नहीं सुधरी${acctHi}: ${formatInr(a.compensationInr)} मुआवज़ा बकाया`
        : `क्रेडिट रिपोर्ट की ग़लती सुधारने का अनुरोध${acctHi}`,
    },
    body: { en: bodyEn, hi: bodyHi },
  };
}
