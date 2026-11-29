import { addDaysToYMD, ymdFromISODate, ymdToIsoDate } from "./dates";

/**
 * DGCA passenger rules, read from the DGCA's own published text:
 *  - CAR Section 3, Series M, Part II, Rev. 3 dated 24 Feb 2026, effective 26 Mar 2026 (refund of airline tickets), para 3.
 *    Read from a copy of the DGCA document that carries the DGCA header; the copy on dgca.gov.in is still the older text
 *    (21 working days), so confirm this on dgca.gov.in when you can.
 *  - CAR Section 3, Series M, Part IV, Rev. 4 dated 25 Jan 2023, effective 15 Feb 2023 (denied boarding, cancellation)
 * Dates are ISO strings (YYYY-MM-DD) and amounts are whole rupees.
 */
export const REFUND_CARD_DAYS = 7;
export const REFUND_AGENT_WORKING_DAYS = 14;
const TWO_WEEKS_HOURS = 14 * 24;

export type AirlineFacts =
  | { kind: "refund"; paidBy: "card" | "cash" | "agent"; cancelledOn: string; today: string }
  | {
      kind: "denied_boarding";
      basicFareInr: number;
      fuelChargeInr: number;
      alternate: "within_1h" | "within_24h" | "after_24h" | "declined";
    }
  | {
      kind: "cancellation";
      basicFareInr: number;
      fuelChargeInr: number;
      blockMinutes: number;
      /** How long before departure the airline told the passenger. */
      informedHoursBefore: number;
      extraordinary?: boolean;
      /** False when the passenger gave no phone or email at booking. Defaults to true. */
      contactGiven?: boolean;
      alternateAccepted?: boolean;
    };

export type NoCompensationReason = "informed_in_time" | "extraordinary" | "no_contact" | "alternate_accepted" | "alternate_within_1h";

export type AirlineAssessment =
  | { kind: "refund"; dueOn: string; overdueDays: number; airlineOwes: boolean }
  | { kind: "denied_boarding"; compensationInr: number; refundTicket: boolean; reason?: NoCompensationReason }
  | { kind: "cancellation"; compensationInr: number; refundTicket: boolean; reason?: NoCompensationReason };

function isWeekend(iso: string): boolean {
  const { y, m, d } = ymdFromISODate(iso);
  const day = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return day === 0 || day === 6;
}

function addWorkingDays(iso: string, count: number): string {
  let current = ymdFromISODate(iso);
  let left = count;
  while (left > 0) {
    current = addDaysToYMD(current, 1);
    if (!isWeekend(ymdToIsoDate(current))) left -= 1;
  }
  return ymdToIsoDate(current);
}

function daysBetween(fromIso: string, toIso: string): number {
  const a = ymdFromISODate(fromIso);
  const b = ymdFromISODate(toIso);
  return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 86_400_000);
}

export function assessAirline(facts: AirlineFacts): AirlineAssessment {
  if (facts.kind === "refund") {
    const dueOn =
      facts.paidBy === "card"
        ? ymdToIsoDate(addDaysToYMD(ymdFromISODate(facts.cancelledOn), REFUND_CARD_DAYS))
        : facts.paidBy === "cash"
          ? facts.cancelledOn
          : addWorkingDays(facts.cancelledOn, REFUND_AGENT_WORKING_DAYS);
    // A travel agent or portal is the airline's appointed representative, so the airline owes the refund either way.
    return { kind: "refund", dueOn, overdueDays: Math.max(0, daysBetween(dueOn, facts.today)), airlineOwes: true };
  }

  const fareAndFuel = facts.basicFareInr + facts.fuelChargeInr;

  if (facts.kind === "denied_boarding") {
    if (facts.alternate === "within_1h") return { kind: "denied_boarding", compensationInr: 0, refundTicket: false, reason: "alternate_within_1h" };
    if (facts.alternate === "within_24h") return { kind: "denied_boarding", compensationInr: Math.min(fareAndFuel * 2, 10_000), refundTicket: false };
    return {
      kind: "denied_boarding",
      compensationInr: Math.min(fareAndFuel * 4, 20_000),
      refundTicket: facts.alternate === "declined",
    };
  }

  const tier = facts.blockMinutes <= 60 ? 5_000 : facts.blockMinutes <= 120 ? 7_500 : 10_000;
  const none = (reason: NoCompensationReason): AirlineAssessment => ({ kind: "cancellation", compensationInr: 0, refundTicket: true, reason });
  if (facts.informedHoursBefore >= TWO_WEEKS_HOURS) return none("informed_in_time");
  if (facts.extraordinary) return none("extraordinary");
  if (facts.contactGiven === false) return none("no_contact");
  if (facts.alternateAccepted) return none("alternate_accepted");
  return { kind: "cancellation", compensationInr: Math.min(tier, fareAndFuel), refundTicket: true };
}
