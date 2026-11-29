import type { Metadata } from "next";
import { AirlineKit } from "@/components/airline/airline-kit";
import { JsonLd } from "@/components/json-ld";
import { Kicker } from "@/components/kicker";
import { getLocale } from "@/lib/i18n/get-locale";
import { airlineMessages } from "@/lib/i18n/messages/airline";
import { todayIstIso } from "@/lib/intake/dates";
import { SITE, siteUrl } from "@/lib/site";

interface Props {
  searchParams: Promise<{ tab?: string | string[] }>;
}

export async function generateMetadata(): Promise<Metadata> {
  const t = airlineMessages[await getLocale()].meta;
  return { title: t.title, description: t.description, alternates: { canonical: "/airline" } };
}

export default async function AirlinePage({ searchParams }: Props) {
  const { tab } = await searchParams;
  const locale = await getLocale();
  const t = airlineMessages[locale];
  const initial = tab === "denied_boarding" || tab === "cancellation" ? tab : "refund";

  return (
    <div className="flex flex-col gap-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${SITE.name}: ${airlineMessages.en.kicker}`,
          url: `${siteUrl()}/airline`,
          applicationCategory: "FinanceApplication",
          description: airlineMessages.en.meta.description,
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
      <AirlineKit locale={locale} strings={t} today={todayIstIso()} initialSituation={initial} />
    </div>
  );
}
