import { addDaysToYMD, formatYMDEn, formatYMDHi, nowToIstYMD, ymdFromISODate, ymdToIsoDate, type YMD } from "./dates";
import { formatInr } from "./money";

/*
 * RBI rules on a customer's liability for a fraudulent electronic banking transaction.
 *
 * Two regimes, chosen by the date of the transaction:
 *  - "2017": circular RBI/2017-18/15 of 6 July 2017 (paras 6-10, Table 1). Transactions before 1 Jan 2027.
 *  - "2027": Commercial Banks - Responsible Business Conduct Third Amendment Directions, 2026
 *    (RBI/2026-27/167, 24 June 2026), section DA, paras 76A-76V. Transactions on or after 1 Jan 2027.
 * Escalation: Reserve Bank - Integrated Ombudsman Scheme, 2026, as described in RBI's FAQ of 1 July 2026.
 *
 * Checked against the RBI texts on 29 Nov 2026. The 2026 directions were read for commercial banks only;
 * RBI issued matching directions for small finance, payments, local area, regional rural and co-operative
 * banks, which were not read. No direction for NBFCs or wallet (PPI) issuers was listed.
 */

export const NEW_RULES_FROM = "2027-01-01";
/** The small-value compensation scheme covers frauds up to one year from the effective date (para 76U). */
export const SMALL_VALUE_SCHEME_UNTIL = "2027-12-31";
export const SMALL_VALUE_MAX_LOSS = 50_000;
export const SMALL_VALUE_MAX_PAYOUT = 25_000;

export type FraudRegime = "2017" | "2027";
export type FraudInstrument = "upi" | "debit_card" | "credit_card" | "netbanking" | "wallet";
/** "shared" covers giving an OTP, PIN or password to anyone, or installing an app someone asked for. */
export type FraudCause = "shared" | "not_shared";
export type BankKind = "commercial" | "small_or_payments" | "rrb_or_cooperative" | "nbfc_or_wallet";
/** Table 1 of the 2017 circular. Only used for 2017 transactions reported 4 to 7 working days late. */
export type AccountKind = "basic_savings" | "savings" | "credit_card_up_to_5_lakh" | "credit_card_above_5_lakh" | "current_up_to_25_lakh" | "current_above_25_lakh";

export const TABLE_1_CAP: Record<AccountKind, number> = {
  basic_savings: 5_000,
  savings: 10_000,
  credit_card_up_to_5_lakh: 10_000,
  current_up_to_25_lakh: 10_000,
  credit_card_above_5_lakh: 25_000,
  current_above_25_lakh: 25_000,
};

export interface FraudFacts {
  /** The date the money left (ISO). For 2017 transactions this is also taken as the day the alert arrived. */
  occurredOn: string;
  /** When the person told their bank. Leave out if they have not yet. */
  reportedToBankOn?: string;
  /** When they reported on 1930 or cybercrime.gov.in. Leave out if they have not yet. */
  reportedToCybercrimeOn?: string;
  instrument: FraudInstrument;
  cause: FraudCause;
  bankKind: BankKind;
  accountKind: AccountKind;
  grossLossInr: number;
  recoveredInr: number;
  /** The small-value scheme pays once in a lifetime. */
  claimedSmallValueBefore: boolean;
}

export type Outcome =
  /** The bank must put the money back; the customer owes nothing. */
  | { kind: "zero_liability" }
  /** 2017 only: the customer's share is at most this much. */
  | { kind: "capped"; capInr: number }
  /** Reported too late for the fixed rules: the bank's own board-approved policy decides. */
  | { kind: "bank_policy" }
  /** The customer shared credentials: they carry the loss up to the moment they reported, the bank after. */
  | { kind: "customer_until_reported" };

export type SmallValueBlock = "not_new_rules" | "scheme_ended" | "loss_too_big" | "not_reported_in_time" | "claimed_before" | "not_shared";

export interface SmallValue {
  eligible: boolean;
  /** What the scheme would pay: 85% of the loss after recoveries, at most Rs 25,000. */
  amountInr: number;
  blocks: SmallValueBlock[];
}

export type Coverage = "checked" | "similar_rules_not_checked" | "not_covered";

export interface FraudAssessment {
  regime: FraudRegime;
  coverage: Coverage;
  /** The last day to report for full protection. */
  reportBy: string;
  /** null when not yet reported. */
  reportedInTime: boolean | null;
  outcome: Outcome;
  smallValue: SmallValue;
  /** Only once the bank has been told. */
  bank?: {
    /** Credit cards (2027) or every instrument (2017): the disputed amount is credited back provisionally by this date. */
    shadowCreditBy?: string;
    /** The bank must resolve the complaint by this date. */
    resolveBy: string;
  };
  /** RBI Ombudsman, once the bank has been told: earliest filing date without a reply, and the last date. */
  ombudsman?: { canFileFrom: string; fileBy: string };
}

const iso = (ymd: YMD) => ymdToIsoDate(ymd);
const plusDays = (isoDate: string, days: number) => iso(addDaysToYMD(ymdFromISODate(isoDate), days));

function weekday(ymd: YMD): number {
  return new Date(Date.UTC(ymd.y, ymd.m - 1, ymd.d)).getUTCDay();
}

/** Banks close on Sundays and on the 2nd and 4th Saturday. Public holidays vary by state and are not counted here. */
function isBankWorkingDay(ymd: YMD): boolean {
  const day = weekday(ymd);
  if (day === 0) return false;
  if (day === 6) {
    const nth = Math.ceil(ymd.d / 7);
    if (nth === 2 || nth === 4) return false;
  }
  return true;
}

/** The date that is `n` bank working days after `isoDate`, not counting `isoDate` itself (2017 circular, para 8). */
export function addBankWorkingDays(isoDate: string, n: number): string {
  let ymd = ymdFromISODate(isoDate);
  let left = n;
  while (left > 0) {
    ymd = addDaysToYMD(ymd, 1);
    if (isBankWorkingDay(ymd)) left--;
  }
  return iso(ymd);
}

export function regimeFor(occurredOn: string): FraudRegime {
  return occurredOn >= NEW_RULES_FROM ? "2027" : "2017";
}

function coverageFor(regime: FraudRegime, bank: BankKind): Coverage {
  if (bank === "commercial") return "checked";
  if (bank === "nbfc_or_wallet") return "not_covered";
  // The 2017 circular names small finance and payments banks; co-operative banks are not on it.
  if (regime === "2017" && bank === "small_or_payments") return "checked";
  return "similar_rules_not_checked";
}

export function smallValueCompensation(facts: FraudFacts): SmallValue {
  const net = Math.max(0, facts.grossLossInr - facts.recoveredInr);
  const amountInr = Math.min(Math.floor(net * 0.85), SMALL_VALUE_MAX_PAYOUT);
  const blocks: SmallValueBlock[] = [];
  if (regimeFor(facts.occurredOn) !== "2027") blocks.push("not_new_rules");
  else if (facts.occurredOn > SMALL_VALUE_SCHEME_UNTIL) blocks.push("scheme_ended");
  if (facts.cause !== "shared") blocks.push("not_shared");
  if (facts.grossLossInr > SMALL_VALUE_MAX_LOSS) blocks.push("loss_too_big");
  const limit = plusDays(facts.occurredOn, 5);
  const bankOk = !!facts.reportedToBankOn && facts.reportedToBankOn <= limit;
  const cyberOk = !!facts.reportedToCybercrimeOn && facts.reportedToCybercrimeOn <= limit;
  if (!bankOk || !cyberOk) blocks.push("not_reported_in_time");
  if (facts.claimedSmallValueBefore) blocks.push("claimed_before");
  return { eligible: blocks.length === 0, amountInr, blocks };
}

export function assessFraud(facts: FraudFacts, now: Date = new Date()): FraudAssessment {
  const regime = regimeFor(facts.occurredOn);
  const reported = facts.reportedToBankOn;
  // Not yet reported: judge it as if reported today, so a missed deadline shows as missed.
  const asOf = reported ?? iso(nowToIstYMD(now));

  let reportBy: string;
  let outcome: Outcome;
  if (regime === "2027") {
    // Para 76M: third-party breach reported within five calendar days of occurrence.
    reportBy = plusDays(facts.occurredOn, 5);
    if (facts.cause === "shared") outcome = { kind: "customer_until_reported" };
    else if (asOf <= reportBy) outcome = { kind: "zero_liability" };
    else outcome = { kind: "bank_policy" };
  } else {
    // Paras 6-7: three working days for zero liability; four to seven capped by Table 1; later, bank policy.
    reportBy = addBankWorkingDays(facts.occurredOn, 3);
    const capEnd = addBankWorkingDays(facts.occurredOn, 7);
    if (facts.cause === "shared") outcome = { kind: "customer_until_reported" };
    else if (asOf <= reportBy) outcome = { kind: "zero_liability" };
    else if (asOf <= capEnd) outcome = { kind: "capped", capInr: Math.min(facts.grossLossInr, TABLE_1_CAP[facts.accountKind]) };
    else outcome = { kind: "bank_policy" };
  }

  const assessment: FraudAssessment = {
    regime,
    coverage: coverageFor(regime, facts.bankKind),
    reportBy,
    reportedInTime: reported ? reported <= reportBy : null,
    outcome,
    smallValue: smallValueCompensation(facts),
  };

  if (reported) {
    assessment.bank =
      regime === "2027"
        ? {
            ...(facts.instrument === "credit_card" ? { shadowCreditBy: plusDays(reported, 5) } : {}),
            resolveBy: plusDays(reported, 45),
          }
        : { shadowCreditBy: addBankWorkingDays(reported, 10), resolveBy: plusDays(reported, 90) };
    // RB-IOS 2026 (RBI FAQ 17): 30 days after the bank received the complaint, then 90 days to file.
    const canFileFrom = plusDays(reported, 30);
    assessment.ombudsman = { canFileFrom, fileBy: plusDays(canFileFrom, 90) };
  }
  return assessment;
}

/* ---------------------------------------------------------------- letter ---------------------------------------------------------------- */

export interface FraudLetterDetails {
  bankName: string;
  customerName: string;
  /** Last 4 digits only. The full number never goes in the letter. */
  accountLast4?: string;
  /** UPI reference, card transaction ID or similar. */
  transactionRef?: string;
  /** The 1930 / cybercrime.gov.in acknowledgement number. */
  cybercrimeRef?: string;
  /** The bank's own complaint number, if they gave one. */
  bankComplaintRef?: string;
}

export interface FraudLetter {
  subject: { en: string; hi: string };
  body: { en: string; hi: string };
}

const INSTRUMENT_EN: Record<FraudInstrument, string> = {
  upi: "UPI",
  debit_card: "debit card",
  credit_card: "credit card",
  netbanking: "net banking",
  wallet: "wallet",
};
const INSTRUMENT_HI: Record<FraudInstrument, string> = {
  upi: "UPI",
  debit_card: "डेबिट कार्ड",
  credit_card: "क्रेडिट कार्ड",
  netbanking: "नेट बैंकिंग",
  wallet: "वॉलेट",
};

const en = (isoDate: string) => formatYMDEn(ymdFromISODate(isoDate));
const hi = (isoDate: string) => formatYMDHi(ymdFromISODate(isoDate));

/** The written complaint to the bank. Plain facts, the rule that applies, and dates the bank must meet. */
export function buildFraudLetter(facts: FraudFacts, a: FraudAssessment, d: FraudLetterDetails): FraudLetter {
  const amount = formatInr(facts.grossLossInr);
  const acct = d.accountLast4 ? ` ending ${d.accountLast4}` : "";
  const acctHi = d.accountLast4 ? ` (अंतिम अंक ${d.accountLast4})` : "";
  const ref = d.transactionRef ? ` (reference ${d.transactionRef})` : "";
  const refHi = d.transactionRef ? ` (संदर्भ ${d.transactionRef})` : "";
  const reportedOn = facts.reportedToBankOn;

  const ruleEn =
    a.regime === "2027"
      ? "Under the Reserve Bank of India's directions on limiting customer liability in fraudulent electronic banking transactions (RBI/2026-27/167, paragraphs 76K to 76R), the burden of proving customer liability lies on the bank, a third-party breach reported within five calendar days carries zero customer liability, and the complaint must be resolved within 45 calendar days."
      : "Under the Reserve Bank of India's circular on limiting customer liability in unauthorised electronic banking transactions (RBI/2017-18/15, 6 July 2017), the burden of proving customer liability lies on the bank, the amount must be credited to my account within 10 working days of my notification, and the complaint must be resolved within 90 days.";
  const ruleHi =
    a.regime === "2027"
      ? "भारतीय रिज़र्व बैंक के धोखाधड़ी वाले इलेक्ट्रॉनिक बैंकिंग लेन-देन में ग्राहक की देनदारी सीमित करने वाले निर्देशों (RBI/2026-27/167, अनुच्छेद 76K से 76R) के अनुसार, ग्राहक की देनदारी साबित करने का भार बैंक पर है, पाँच कैलेंडर दिनों के भीतर बताए गए थर्ड-पार्टी उल्लंघन में ग्राहक की कोई देनदारी नहीं है, और शिकायत 45 कैलेंडर दिनों में सुलझानी होगी।"
      : "भारतीय रिज़र्व बैंक के 6 जुलाई 2017 के परिपत्र (RBI/2017-18/15) के अनुसार, ग्राहक की देनदारी साबित करने का भार बैंक पर है, मेरी सूचना के 10 कार्य-दिवसों में राशि मेरे खाते में जमा होनी चाहिए, और शिकायत 90 दिनों में सुलझानी होगी।";

  const askEn =
    a.outcome.kind === "zero_liability"
      ? `I did not share my OTP, PIN or password with anyone and did not authorise this transaction. I request that you reverse ${amount} to my account in full.`
      : a.outcome.kind === "customer_until_reported"
        ? `I request that you block further transactions, investigate this fraud, attempt recovery from the receiving account, and tell me in writing the amount you will reverse and whether I am eligible for compensation under paragraph 76T.`
        : `I request that you reverse ${amount} to my account, or tell me in writing the amount you hold me liable for and the reason.`;
  const askHi =
    a.outcome.kind === "zero_liability"
      ? `मैंने अपना OTP, PIN या पासवर्ड किसी को नहीं बताया और यह लेन-देन मेरी अनुमति से नहीं हुआ। कृपया ${amount} की पूरी राशि मेरे खाते में वापस करें।`
      : a.outcome.kind === "customer_until_reported"
        ? "कृपया आगे के लेन-देन रोकें, इस धोखाधड़ी की जाँच करें, पैसा पाने वाले खाते से वसूली की कोशिश करें, और लिखित में बताएँ कि आप कितनी राशि लौटाएँगे और क्या मैं अनुच्छेद 76T के तहत मुआवज़े के योग्य हूँ।"
        : `कृपया ${amount} मेरे खाते में वापस करें, या लिखित में बताएँ कि आप मुझे कितनी राशि के लिए ज़िम्मेदार मानते हैं और क्यों।`;

  const lines = (parts: (string | false | undefined)[]) => parts.filter(Boolean).join("\n\n");

  const bodyEn = lines([
    `Dear ${d.bankName} Grievance Team,`,
    `I am reporting a fraudulent ${INSTRUMENT_EN[facts.instrument]} transaction of ${amount} from my account${acct} on ${en(facts.occurredOn)}${ref}. I did not make or authorise it.`,
    reportedOn && `I first reported it to the bank on ${en(reportedOn)}${d.bankComplaintRef ? ` (complaint ${d.bankComplaintRef})` : ""}.`,
    facts.reportedToCybercrimeOn &&
      `I reported it on the National Cybercrime Reporting Portal / 1930 on ${en(facts.reportedToCybercrimeOn)}${d.cybercrimeRef ? ` (acknowledgement ${d.cybercrimeRef})` : ""}.`,
    ruleEn,
    askEn,
    a.bank &&
      `Please send me a complaint number and acknowledgement now, and resolve this by ${en(a.bank.resolveBy)}${a.bank.shadowCreditBy ? `, crediting the disputed amount provisionally by ${en(a.bank.shadowCreditBy)}` : ""}. If it is not resolved by then, I will file a complaint under the Reserve Bank - Integrated Ombudsman Scheme, 2026.`,
    `Regards,\n${d.customerName}`,
  ]);

  const bodyHi = lines([
    `प्रिय ${d.bankName} शिकायत टीम,`,
    `मैं ${hi(facts.occurredOn)} को मेरे खाते${acctHi} से हुए ${amount} के धोखाधड़ी वाले ${INSTRUMENT_HI[facts.instrument]} लेन-देन${refHi} की सूचना दे रहा/रही हूँ। यह लेन-देन मैंने नहीं किया और न ही इसकी अनुमति दी।`,
    reportedOn && `मैंने बैंक को पहली बार ${hi(reportedOn)} को सूचना दी${d.bankComplaintRef ? ` (शिकायत ${d.bankComplaintRef})` : ""}।`,
    facts.reportedToCybercrimeOn &&
      `मैंने ${hi(facts.reportedToCybercrimeOn)} को राष्ट्रीय साइबर अपराध रिपोर्टिंग पोर्टल / 1930 पर शिकायत की${d.cybercrimeRef ? ` (पावती ${d.cybercrimeRef})` : ""}।`,
    ruleHi,
    askHi,
    a.bank &&
      `कृपया अभी शिकायत संख्या और पावती भेजें, और ${hi(a.bank.resolveBy)} तक इसे सुलझाएँ${a.bank.shadowCreditBy ? `, और विवादित राशि ${hi(a.bank.shadowCreditBy)} तक अस्थायी रूप से जमा करें` : ""}। तब तक हल न होने पर मैं रिज़र्व बैंक - एकीकृत लोकपाल योजना, 2026 के तहत शिकायत दर्ज करूँगा/करूँगी।`,
    `सादर,\n${d.customerName}`,
  ]);

  return {
    subject: {
      en: `Fraudulent ${INSTRUMENT_EN[facts.instrument]} transaction of ${amount} on ${en(facts.occurredOn)}: reversal requested`,
      hi: `${hi(facts.occurredOn)} को ${amount} का धोखाधड़ी वाला ${INSTRUMENT_HI[facts.instrument]} लेन-देन: राशि वापसी का अनुरोध`,
    },
    body: { en: bodyEn, hi: bodyHi },
  };
}
