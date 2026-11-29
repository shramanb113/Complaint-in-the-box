export { generatePacket } from "./generatePacket";
export {
  createIntakeSchema,
  IntakeSchema,
  isNotFutureIsoDate,
  TemplateIdSchema,
  PlatformSchema,
  CategorySchema,
  DesiredRemedySchema,
  LocaleSchema,
  MAX_AMOUNT_INR,
  MIN_ISO_DATE,
  SCHEMA_ISSUES,
} from "./schema";
export { TEMPLATE_CATEGORY } from "./templateCategory";
export { loadCompanyCatalog } from "./companies";
export { REMEDY_TEXT } from "./remedyText";
export { UTR_TOKEN, normalizeUtr, applyUtr } from "./utr";
export {
  nowToIstYMD,
  computeDeadlineYMD,
  addDaysToYMD,
  ymdFromISODate,
  ymdToIsoDate,
  formatYMDEn,
  formatYMDHi,
  type YMD,
} from "./dates";
export { formatInr, formatInrNumber } from "./money";
export { packetDeadline } from "./packetDeadline";
export {
  assessAirline,
  REFUND_AGENT_WORKING_DAYS,
  REFUND_CARD_DAYS,
  type AirlineAssessment,
  type AirlineFacts,
  type NoCompensationReason,
} from "./airline";
export { buildAirlineLetter, type AirlineParties } from "./airlineLetter";
export {
  assessFailedTransaction,
  buildFailedTransactionLetter,
  COMPENSATION_PER_DAY_INR,
  FAILED_TAT_DAYS,
  type FailedAssessment,
  type FailedChannel,
  type FailedFacts,
  type FailedParties,
} from "./failedTransaction";
export { findMismatches, type Mismatch, type ProofCheck, type TypedFacts } from "./proofCheck";
export { checkEvidence, evidenceChecklist, MISSING_EVIDENCE_COST, type EvidenceCheck, type EvidenceItem } from "./evidence";
export {
  buildGrievanceLetter,
  escalationSteps,
  hasGrievanceOfficerStep,
  GRIEVANCE_ACK_DAYS,
  GRIEVANCE_RESOLVE_DAYS,
  type EscalationStep,
  type EscalationStepId,
  type GrievanceLetter,
} from "./escalation";
export type {
  Locale,
  Category,
  TemplateId,
  Platform,
  DesiredRemedy,
  Intake,
  CompanyInfo,
  CompanyCatalog,
  Packet,
} from "./types";
export {
  FilingFactsSchema,
  EVIDENCE_KEYS,
  EVIDENCE_TITLE,
  FORUM_NAME,
  READINESS_MESSAGES,
  suggestForum,
  checkFilingReadiness,
  buildNchBlock,
  buildFilingKit,
  type FilingFacts,
  type FilingKit,
  type EvidenceKey,
  type Forum,
  type Readiness,
  type ReadinessCode,
  type ReadinessIssue,
  type Row,
  type KitDocument,
} from "./filing";
export {
  assessFraud,
  buildFraudLetter,
  smallValueCompensation,
  addBankWorkingDays,
  regimeFor,
  NEW_RULES_FROM,
  SMALL_VALUE_MAX_LOSS,
  SMALL_VALUE_MAX_PAYOUT,
  TABLE_1_CAP,
} from "./fraud";
export type {
  FraudFacts,
  FraudAssessment,
  FraudInstrument,
  FraudCause,
  FraudRegime,
  BankKind,
  AccountKind,
  Outcome,
  SmallValue,
  SmallValueBlock,
  Coverage,
  FraudLetter,
  FraudLetterDetails,
} from "./fraud";
export {
  assessDocuments,
  assessCreditDispute,
  buildDocumentLetter,
  buildCreditLetter,
  DOCUMENT_PENALTY_PER_DAY,
  CREDIT_PENALTY_PER_DAY,
} from "./loans";
export type {
  DocumentFacts,
  DocumentAssessment,
  CreditFacts,
  CreditAssessment,
  LenderKind,
  LoanKind,
  LoanCoverage,
  LoanLetterDetails,
  Letter,
} from "./loans";
