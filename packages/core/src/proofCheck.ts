export interface TypedFacts {
  amountInr?: number;
  orderId?: string;
  /** YYYY-MM-DD */
  date?: string;
}

export type Mismatch = "amount" | "orderId" | "date";

export interface ProofCheck {
  /** False when the text read from the proof was too short to judge anything. */
  readable: boolean;
  /** Typed facts that could not be found in the proof. A warning for the person, never a block. */
  missing: Mismatch[];
}

const MIN_READABLE_CHARS = 12;

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_FULL = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Every way a rupee amount might be printed: 2499, 2,499, 2,499.00, 2499.50 is not our amount. */
function hasAmount(text: string, amount: number): boolean {
  const grouped = amount.toLocaleString("en-IN");
  const plain = String(amount);
  const forms = [plain, grouped, amount.toLocaleString("en-US")];
  return forms.some((form) => {
    const escaped = form.replace(/[.,]/g, (c) => `\\${c}`);
    // Not preceded by a digit (or a digit and a comma), so 499 does not match inside 2,499 or 12499. A '.' or
    // letters before it, as in "Rs.2,499", are fine.
    return new RegExp(`(?<!\\d|\\d,)${escaped}(?![\\d]|,\\d)(?:\\.0{1,2})?(?!\\d)`).test(text);
  });
}

function hasDate(text: string, iso: string): boolean {
  const [y, m, d] = iso.split("-").map(Number);
  const numeric = new RegExp(`(?<!\\d)0?${d}[/\\-. ]0?${m}[/\\-. ]${y}(?!\\d)`);
  if (numeric.test(text)) return true;
  const lower = text.toLowerCase();
  const words = [MONTHS[m - 1], MONTH_FULL[m - 1]];
  const named = new RegExp(`(?<!\\d)0?${d}(?:st|nd|rd|th)?[ ,\\-]*(?:${words.join("|")})[a-z]*[ ,\\-]*${y}`);
  return named.test(lower);
}

export function findMismatches(typed: TypedFacts, text: string): ProofCheck {
  if (text.replace(/[^A-Za-z0-9ऀ-ॿ]/g, "").length < MIN_READABLE_CHARS) {
    return { readable: false, missing: [] };
  }
  const missing: Mismatch[] = [];
  if (typed.amountInr !== undefined && !hasAmount(text, typed.amountInr)) missing.push("amount");
  if (typed.orderId && !squash(text).includes(squash(typed.orderId))) missing.push("orderId");
  if (typed.date && !hasDate(text, typed.date)) missing.push("date");
  return { readable: true, missing };
}
