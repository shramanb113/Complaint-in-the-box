import { describe, expect, it } from "vitest";
import { checkEvidence, evidenceChecklist, MISSING_EVIDENCE_COST } from "../src";

const requiredKeys = (id: Parameters<typeof evidenceChecklist>[0]) =>
  evidenceChecklist(id).filter((i) => i.required).map((i) => i.key);

describe("evidenceChecklist", () => {
  it("always needs the order, the payment and the chat trail for a delivery problem", () => {
    expect(requiredKeys("ecom_not_delivered")).toEqual(["order_confirmation", "payment_proof", "chat_email_trail"]);
  });

  it("also needs a photo when the problem is the state of what arrived", () => {
    expect(requiredKeys("ecom_damaged")).toContain("photos_video");
    expect(requiredKeys("ecom_wrong_item")).toContain("photos_video");
  });

  it("needs the bank's payment record, not an order, for a UPI problem", () => {
    const keys = requiredKeys("upi_double_debit");
    expect(keys).toContain("payment_proof");
    expect(keys).not.toContain("order_confirmation");
  });
});

describe("checkEvidence", () => {
  it("blocks the complaint while a required item is neither provided nor marked missing", () => {
    const result = checkEvidence("ecom_not_delivered", ["order_confirmation"], []);
    expect(result.blocked).toEqual(["payment_proof", "chat_email_trail"]);
  });

  it("lets the person go on once they say they do not have an item, and warns what that costs", () => {
    const result = checkEvidence("ecom_not_delivered", ["order_confirmation", "payment_proof"], ["chat_email_trail"]);
    expect(result.blocked).toEqual([]);
    expect(result.warnings).toEqual(["chat_email_trail"]);
    expect(MISSING_EVIDENCE_COST.chat_email_trail.en).toMatch(/never complained/i);
  });

  it("does not warn about an optional item that is absent", () => {
    const result = checkEvidence("ecom_not_delivered", ["order_confirmation", "payment_proof", "chat_email_trail"], []);
    expect(result).toEqual({ blocked: [], warnings: [] });
  });
});
