import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, textLinkVariants } from "@nyaypatra/ui";
import { BankNodal } from "@/components/bank-nodal";
import { JsonLd } from "@/components/json-ld";
import { Kicker } from "@/components/kicker";
import { fill } from "@/lib/i18n/define";
import { getLocale } from "@/lib/i18n/get-locale";
import { loanMessages, type LoanIssue } from "@/lib/i18n/messages/loans";
import { BANKS, ISSUE_SLUG, kitHref, loanPages, parseLoanRoute } from "@/lib/loans/pages";
import { siteUrl } from "@/lib/site";

interface Props {
  params: Promise<{ bank: string; issue: string }>;
}

export function generateStaticParams() {
  return loanPages().map((p) => ({ bank: p.bank.slug, issue: ISSUE_SLUG[p.issue] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bank, issue } = await params;
  const page = parseLoanRoute(bank, issue);
  if (!page) return {};
  const t = loanMessages[await getLocale()];
  const values = { bank: page.bank.name, issue: t.issues[page.issue] };
  return {
    title: fill(t.page.metaTitle, values),
    description: fill(t.page.metaDescription, values),
    alternates: { canonical: page.path },
  };
}

export default async function LoanBankPage({ params }: Props) {
  const { bank, issue } = await params;
  const page = parseLoanRoute(bank, issue);
  if (!page) notFound();

  const t = loanMessages[await getLocale()];
  const values = { bank: page.bank.name, issue: t.issues[page.issue] };
  const heading = `${page.bank.name}: ${t.issues[page.issue]}`;
  const base = siteUrl();
  const others = (Object.keys(ISSUE_SLUG) as LoanIssue[]).filter((i) => i !== page.issue);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Nyay Patra", item: base },
            { "@type": "ListItem", position: 2, name: loanMessages.en.kicker, item: `${base}/loan-closed` },
            { "@type": "ListItem", position: 3, name: heading, item: `${base}${page.path}` },
          ],
        }}
      />
      <header>
        <Kicker className="mb-1">{t.page.kicker}</Kicker>
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tighter first-letter:uppercase sm:text-5xl">{heading}</h1>
        <p className="mt-3 text-lg font-medium">{fill(t.page.intro[page.issue], values)}</p>
        <Button asChild size="lg" className="mt-5">
          <Link href={kitHref(page)}>{t.page.cta}</Link>
        </Button>
      </header>

      <section>
        <h2 className="mb-3 font-display text-2xl font-extrabold tracking-tight">{t.page.rulesTitle}</h2>
        <ul className="list-disc space-y-2 pl-5 text-base font-medium">
          {t.page.rules[page.issue].map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        {page.bank.kind !== "commercial" ? <p className="mt-3 text-sm font-medium">{t.result.notChecked}</p> : null}
        <p className="mt-3 text-sm font-medium">{t.result.source}</p>
      </section>

      <BankNodal bank={page.bank} title={fill(t.page.nodalTitle, values)} body={t.page.nodalBody} />

      <nav aria-label={t.page.all} className="flex flex-col gap-6">
        <div>
          <h2 className="mb-2 font-display text-lg font-extrabold tracking-tight">{fill(t.page.otherIssues, values)}</h2>
          <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
            {others.map((i) => (
              <li key={i}>
                <Link href={`/loan-closed/${page.bank.slug}/${ISSUE_SLUG[i]}`} className={textLinkVariants({ size: "sm" })}>
                  {t.issues[i]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-display text-lg font-extrabold tracking-tight">{t.page.otherBanks}</h2>
          <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
            {BANKS.filter((b) => b.slug !== page.bank.slug).map((b) => (
              <li key={b.slug}>
                <Link href={`/loan-closed/${b.slug}/${ISSUE_SLUG[page.issue]}`} className={textLinkVariants({ size: "sm" })}>
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link href="/loan-closed" className={textLinkVariants({ size: "sm" })}>
          {t.page.all}
        </Link>
      </nav>
      <p className="text-sm font-medium">{t.disclaimer}</p>
    </article>
  );
}
