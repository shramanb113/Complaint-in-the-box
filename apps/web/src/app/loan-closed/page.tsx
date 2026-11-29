import type { Metadata } from "next";
import Link from "next/link";
import { textLinkVariants } from "@nyaypatra/ui";
import type { LoanKind } from "@nyaypatra/core";
import { JsonLd } from "@/components/json-ld";
import { Kicker } from "@/components/kicker";
import { LoanKit, type LoanTab } from "@/components/loans/loan-kit";
import { getLocale } from "@/lib/i18n/get-locale";
import { loanMessages } from "@/lib/i18n/messages/loans";
import { todayIstIso } from "@/lib/intake/dates";
import { BANKS, ISSUE_SLUG } from "@/lib/loans/pages";
import { SITE, siteUrl } from "@/lib/site";

interface Props {
  searchParams: Promise<{ bank?: string | string[]; tab?: string | string[]; loan?: string | string[] }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = loanMessages[await getLocale()].meta;
  return { title: t.title, description: t.description, alternates: { canonical: "/loan-closed" } };
}

const LOAN_KINDS: readonly string[] = ["home", "property", "vehicle", "personal"];

export default async function LoanClosedPage({ searchParams }: Props) {
  const { bank, tab, loan } = await searchParams;
  const locale = await getLocale();
  const t = loanMessages[locale];

  return (
    <div className="flex flex-col gap-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${SITE.name}: ${loanMessages.en.kicker}`,
          url: `${siteUrl()}/loan-closed`,
          applicationCategory: "FinanceApplication",
          description: loanMessages.en.meta.description,
          inLanguage: ["en", "hi"],
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          areaServed: "IN",
        }}
      />
      <header className="flex max-w-3xl flex-col gap-3">
        <Kicker>{t.kicker}</Kicker>
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tighter sm:text-5xl">{t.title}</h1>
        <p className="text-lg font-medium">{t.lead}</p>
      </header>

      <LoanKit
        locale={locale}
        strings={t}
        today={todayIstIso()}
        initialBank={typeof bank === "string" ? bank : undefined}
        initialTab={tab === "credit" ? "credit" : ("documents" as LoanTab)}
        initialLoanKind={typeof loan === "string" && LOAN_KINDS.includes(loan) ? (loan as LoanKind) : undefined}
      />

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">{t.page.all}</h2>
        <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
          {BANKS.map((b) => (
            <li key={b.slug}>
              <Link href={`/loan-closed/${b.slug}/${ISSUE_SLUG.documents}`} className={textLinkVariants({ size: "sm" })}>
                {b.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
