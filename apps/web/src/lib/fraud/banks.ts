import type { BankKind, FraudInstrument } from "@nyaypatra/core";

export interface Bank {
  slug: string;
  name: string;
  kind: BankKind;
}

/** Names only: no contact details, which change and are not ours to vouch for. Slugs are URLs, so treat them as permanent. */
export const BANKS: readonly Bank[] = [
  { slug: "sbi", name: "State Bank of India", kind: "commercial" },
  { slug: "hdfc-bank", name: "HDFC Bank", kind: "commercial" },
  { slug: "icici-bank", name: "ICICI Bank", kind: "commercial" },
  { slug: "axis-bank", name: "Axis Bank", kind: "commercial" },
  { slug: "kotak-mahindra-bank", name: "Kotak Mahindra Bank", kind: "commercial" },
  { slug: "punjab-national-bank", name: "Punjab National Bank", kind: "commercial" },
  { slug: "bank-of-baroda", name: "Bank of Baroda", kind: "commercial" },
  { slug: "canara-bank", name: "Canara Bank", kind: "commercial" },
  { slug: "union-bank-of-india", name: "Union Bank of India", kind: "commercial" },
  { slug: "indian-bank", name: "Indian Bank", kind: "commercial" },
  { slug: "bank-of-india", name: "Bank of India", kind: "commercial" },
  { slug: "central-bank-of-india", name: "Central Bank of India", kind: "commercial" },
  { slug: "indian-overseas-bank", name: "Indian Overseas Bank", kind: "commercial" },
  { slug: "uco-bank", name: "UCO Bank", kind: "commercial" },
  { slug: "bank-of-maharashtra", name: "Bank of Maharashtra", kind: "commercial" },
  { slug: "punjab-and-sind-bank", name: "Punjab & Sind Bank", kind: "commercial" },
  { slug: "idbi-bank", name: "IDBI Bank", kind: "commercial" },
  { slug: "yes-bank", name: "Yes Bank", kind: "commercial" },
  { slug: "indusind-bank", name: "IndusInd Bank", kind: "commercial" },
  { slug: "idfc-first-bank", name: "IDFC FIRST Bank", kind: "commercial" },
  { slug: "federal-bank", name: "Federal Bank", kind: "commercial" },
  { slug: "rbl-bank", name: "RBL Bank", kind: "commercial" },
  { slug: "south-indian-bank", name: "South Indian Bank", kind: "commercial" },
  { slug: "bandhan-bank", name: "Bandhan Bank", kind: "commercial" },
  { slug: "au-small-finance-bank", name: "AU Small Finance Bank", kind: "small_or_payments" },
  { slug: "airtel-payments-bank", name: "Airtel Payments Bank", kind: "small_or_payments" },
  { slug: "india-post-payments-bank", name: "India Post Payments Bank", kind: "small_or_payments" },
];

/** The URL word for each kind of fraud. Treat as permanent. */
export const FRAUD_TYPES: Record<string, FraudInstrument> = {
  "upi-fraud": "upi",
  "debit-card-fraud": "debit_card",
  "credit-card-fraud": "credit_card",
  "net-banking-fraud": "netbanking",
};

export const TYPE_SLUG: Record<Exclude<FraudInstrument, "wallet">, string> = {
  upi: "upi-fraud",
  debit_card: "debit-card-fraud",
  credit_card: "credit-card-fraud",
  netbanking: "net-banking-fraud",
};

export function bankBySlug(slug: string): Bank | undefined {
  return BANKS.find((b) => b.slug === slug);
}

export interface FraudPage {
  bank: Bank;
  instrument: Exclude<FraudInstrument, "wallet">;
  path: string;
}

export function fraudPages(): FraudPage[] {
  const out: FraudPage[] = [];
  for (const bank of BANKS) {
    for (const [instrument, slug] of Object.entries(TYPE_SLUG) as [Exclude<FraudInstrument, "wallet">, string][]) {
      out.push({ bank, instrument, path: `/fraud/${bank.slug}/${slug}` });
    }
  }
  return out;
}

export function parseFraudRoute(bankSlug: string, typeSlug: string): FraudPage | null {
  const bank = bankBySlug(bankSlug);
  const instrument = FRAUD_TYPES[typeSlug];
  if (!bank || !instrument || instrument === "wallet") return null;
  return { bank, instrument, path: `/fraud/${bank.slug}/${typeSlug}` };
}

/** Link into the clock with the bank and type already chosen. */
export function clockHref(page: FraudPage): string {
  return `/fraud?bank=${page.bank.slug}&type=${page.instrument}`;
}
