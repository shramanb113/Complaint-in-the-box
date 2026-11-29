import { describe, expect, it } from "vitest";
import { findMismatches } from "../src";

const receipt = `
Order #OD 1234  Placed on 10 Sep 2026
Hair trimmer            Rs. 2,499.00
Delivery                 Rs. 0.00
Total paid               Rs. 2,499.00
`;

describe("findMismatches", () => {
  it("finds nothing wrong when the typed amount, order id and date all appear in the proof", () => {
    const result = findMismatches({ amountInr: 2499, orderId: "OD1234", date: "2026-09-10" }, receipt);
    expect(result).toEqual({ readable: true, missing: [] });
  });

  it("flags an amount that is not on the proof, even one a digit away", () => {
    expect(findMismatches({ amountInr: 2249 }, receipt).missing).toEqual(["amount"]);
  });

  it("reads an amount printed right after \"Rs.\" or \"INR\", the way Indian receipts print it", () => {
    for (const text of ["Total paid Rs.2,499.00 on order OD1234", "Total INR2499 on order OD1234", "Amount:₹2,499 paid by card"]) {
      expect(findMismatches({ amountInr: 2499 }, text).missing, text).toEqual([]);
    }
  });

  it("does not mistake part of a bigger number for the amount", () => {
    expect(findMismatches({ amountInr: 499 }, receipt).missing).toEqual(["amount"]);
  });

  it("reads the same date written the way Indian receipts write it", () => {
    for (const text of ["Paid on 10/09/2026", "Paid on 10-09-2026", "Paid on 10 September 2026", "Paid 10.09.2026"]) {
      expect(findMismatches({ date: "2026-09-10" }, text).missing, text).toEqual([]);
    }
    expect(findMismatches({ date: "2026-09-10" }, "Paid on 11 Sep 2026").missing).toEqual(["date"]);
  });

  it("ignores spacing and case in an order id", () => {
    expect(findMismatches({ orderId: "od-1234" }, receipt).missing).toEqual([]);
    expect(findMismatches({ orderId: "OD9999" }, receipt).missing).toEqual(["orderId"]);
  });

  it("says the proof was unreadable instead of flagging everything, when almost no text came out", () => {
    expect(findMismatches({ amountInr: 2499, orderId: "OD1234" }, "  ~ \n")).toEqual({ readable: false, missing: [] });
  });

  it("only checks what the person actually typed", () => {
    expect(findMismatches({}, receipt)).toEqual({ readable: true, missing: [] });
  });
});
