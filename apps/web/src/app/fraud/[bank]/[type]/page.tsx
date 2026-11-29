import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, textLinkVariants } from "@nyaypatra/ui";
import { BankNodal } from "@/components/bank-nodal";
import { FirstHour } from "@/components/fraud/first-hour";
import { JsonLd } from "@/components/json-ld";
import { Kicker } from "@/components/kicker";
import { BANKS, clockHref, fraudPages, parseFraudRoute, TYPE_SLUG } from "@/lib/fraud/banks";
import { fill } from "@/lib/i18n/define";
import { getLocale } from "@/lib/i18n/get-locale";
import { fraudMessages } from "@/lib/i18n/messages/fraud";
import { siteUrl } from "@/lib/site";

interface Props {
  params: Promise<{ bank: string; type: string }>;
}

export function generateStaticParams() {
  return fraudPages().map((p) => ({ bank: p.bank.slug, type: TYPE_SLUG[p.instrument] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { bank, type } = await params;
  const page = parseFraudRoute(bank, type);
  if (!page) return {};
  const t = fraudMessages[await getLocale()];
  const values = { bank: page.bank.name, type: t.types[page.instrument] };
  return {
    title: fill(t.page.metaTitle, values),
    description: fill(t.page.metaDescription, values),
    alternates: { canonical: page.path },
  };
}

export default async function FraudBankPage({ params }: Props) {
  const { bank, type } = await params;
  const page = parseFraudRoute(bank, type);
  if (!page) notFound();

  const t = fraudMessages[await getLocale()];
  const values = { bank: page.bank.name, type: t.types[page.instrument] };
  const heading = `${page.bank.name}: ${t.types[page.instrument]}`;
  const base = siteUrl();
  const otherTypes = (Object.keys(TYPE_SLUG) as (keyof typeof TYPE_SLUG)[]).filter((i) => i !== page.instrument);
  const otherBanks = BANKS.filter((b) => b.slug !== page.bank.slug);

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Nyay Patra", item: base },
            { "@type": "ListItem", position: 2, name: fraudMessages.en.kicker, item: `${base}/fraud` },
            { "@type": "ListItem", position: 3, name: heading, item: `${base}${page.path}` },
          ],
        }}
      />
      <header>
        <Kicker className="mb-1">{t.page.kicker}</Kicker>
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tighter sm:text-5xl">{heading}</h1>
        <p className="mt-3 text-lg font-medium">{fill(t.page.intro, values)}</p>
        <Button asChild size="lg" className="mt-5">
          <Link href={clockHref(page)}>{t.page.cta}</Link>
        </Button>
      </header>

      <FirstHour strings={t.firstHour} url={`${base}${page.path}`} />

      <section>
        <h2 className="mb-3 font-display text-2xl font-extrabold tracking-tight">{t.page.rulesTitle}</h2>
        <ul className="list-disc space-y-2 pl-5 text-base font-medium">
          {t.page.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
        <p className="mt-3 text-sm font-medium">{t.result.source}</p>
      </section>

      <BankNodal bank={page.bank} title={fill(t.page.nodalTitle, values)} body={t.page.nodalBody} />

      <nav aria-label={t.page.allBanks} className="flex flex-col gap-6">
        <div>
          <h2 className="mb-2 font-display text-lg font-extrabold tracking-tight">{fill(t.page.otherTypes, values)}</h2>
          <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
            {otherTypes.map((i) => (
              <li key={i}>
                <Link href={`/fraud/${page.bank.slug}/${TYPE_SLUG[i]}`} className={textLinkVariants({ size: "sm" })}>
                  {t.types[i]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-display text-lg font-extrabold tracking-tight">{fill(t.page.otherBanks, values)}</h2>
          <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
            {otherBanks.map((b) => (
              <li key={b.slug}>
                <Link href={`/fraud/${b.slug}/${TYPE_SLUG[page.instrument]}`} className={textLinkVariants({ size: "sm" })}>
                  {b.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <Link href="/fraud" className={textLinkVariants({ size: "sm" })}>
          {t.page.allBanks}
        </Link>
      </nav>
      <p className="text-sm font-medium">{t.disclaimer}</p>
    </article>
  );
}
