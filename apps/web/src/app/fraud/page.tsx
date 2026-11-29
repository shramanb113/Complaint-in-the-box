import type { Metadata } from "next";
import Link from "next/link";
import { textLinkVariants } from "@nyaypatra/ui";
import type { FraudInstrument } from "@nyaypatra/core";
import { FirstHour } from "@/components/fraud/first-hour";
import { FraudClock } from "@/components/fraud/fraud-clock";
import { JsonLd } from "@/components/json-ld";
import { Kicker } from "@/components/kicker";
import { BANKS, TYPE_SLUG } from "@/lib/fraud/banks";
import { getLocale } from "@/lib/i18n/get-locale";
import { fraudMessages } from "@/lib/i18n/messages/fraud";
import { todayIstIso } from "@/lib/intake/dates";
import { SITE, siteUrl } from "@/lib/site";

interface Props {
  searchParams: Promise<{ bank?: string | string[]; type?: string | string[] }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = fraudMessages[await getLocale()].meta;
  return { title: t.title, description: t.description, alternates: { canonical: "/fraud" } };
}

const INSTRUMENTS: readonly string[] = ["upi", "debit_card", "credit_card", "netbanking", "wallet"];

export default async function FraudPage({ searchParams }: Props) {
  const { bank, type } = await searchParams;
  const locale = await getLocale();
  const t = fraudMessages[locale];
  const instrument = typeof type === "string" && INSTRUMENTS.includes(type) ? (type as FraudInstrument) : undefined;

  return (
    <div className="flex flex-col gap-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${SITE.name}: ${fraudMessages.en.kicker}`,
          url: `${siteUrl()}/fraud`,
          applicationCategory: "FinanceApplication",
          description: fraudMessages.en.meta.description,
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

      <FirstHour strings={t.firstHour} url={`${siteUrl()}/fraud`} />

      <FraudClock
        locale={locale}
        strings={t}
        today={todayIstIso()}
        initialBank={typeof bank === "string" ? bank : undefined}
        initialInstrument={instrument}
      />

      <section aria-labelledby="fraud-banks" className="flex flex-col gap-3">
        <h2 id="fraud-banks" className="font-display text-2xl font-extrabold tracking-tight">
          {t.hub.title}
        </h2>
        <p className="text-base font-medium">{t.hub.intro}</p>
        <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
          {BANKS.map((b) => (
            <li key={b.slug}>
              <Link href={`/fraud/${b.slug}/${TYPE_SLUG.upi}`} className={textLinkVariants({ size: "sm" })}>
                {b.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
