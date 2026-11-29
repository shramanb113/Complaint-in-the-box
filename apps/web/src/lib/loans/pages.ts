import type { LoanKind } from "@nyaypatra/core";
import { BANKS, bankBySlug, type Bank } from "@/lib/fraud/banks";
import type { LoanIssue } from "@/lib/i18n/messages/loans";

/** URL words. Treat as permanent. */
export const ISSUE_SLUG: Record<LoanIssue, string> = {
  documents: "documents-not-returned",
  vehicle: "vehicle-noc-not-given",
  credit: "credit-report-error",
};

const ISSUE_BY_SLUG = new Map(Object.entries(ISSUE_SLUG).map(([issue, slug]) => [slug, issue as LoanIssue]));

export interface LoanPage {
  bank: Bank;
  issue: LoanIssue;
  path: string;
}

export function loanPages(): LoanPage[] {
  return BANKS.flatMap((bank) =>
    (Object.keys(ISSUE_SLUG) as LoanIssue[]).map((issue) => ({ bank, issue, path: `/loan-closed/${bank.slug}/${ISSUE_SLUG[issue]}` }))
  );
}

export function parseLoanRoute(bankSlug: string, issueSlug: string): LoanPage | null {
  const bank = bankBySlug(bankSlug);
  const issue = ISSUE_BY_SLUG.get(issueSlug);
  return bank && issue ? { bank, issue, path: `/loan-closed/${bank.slug}/${issueSlug}` } : null;
}

/** Which tab and loan kind the kit opens with for each issue. */
export function kitTarget(issue: LoanIssue): { tab: "documents" | "credit"; loanKind?: LoanKind } {
  if (issue === "credit") return { tab: "credit" };
  return { tab: "documents", loanKind: issue === "vehicle" ? "vehicle" : "home" };
}

export function kitHref(page: LoanPage): string {
  const target = kitTarget(page.issue);
  return `/loan-closed?bank=${page.bank.slug}&tab=${target.tab}${target.loanKind ? `&loan=${target.loanKind}` : ""}`;
}

export { BANKS };
