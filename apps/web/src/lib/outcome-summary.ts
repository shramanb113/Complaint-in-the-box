/** A company's numbers appear only once this many people have reported, so a handful of answers never reads as a verdict. */
export const SUMMARY_THRESHOLD = 30;

export interface OutcomeSummary {
  total: number;
  /** People who got all or part of their money back. */
  gotMoney: number;
  /** The step where most of those who got money ended up, or null when nobody did. */
  topStep: string | null;
}

export function outcomeSummary(
  rows: { result: string; step: string }[],
  threshold: number = SUMMARY_THRESHOLD
): OutcomeSummary | null {
  if (rows.length < threshold) return null;
  const paid = rows.filter((r) => r.result === "yes" || r.result === "partly");
  const counts = new Map<string, number>();
  for (const r of paid) counts.set(r.step, (counts.get(r.step) ?? 0) + 1);
  let topStep: string | null = null;
  let best = 0;
  for (const [step, n] of counts) {
    if (n > best) {
      best = n;
      topStep = step;
    }
  }
  return { total: rows.length, gotMoney: paid.length, topStep };
}
