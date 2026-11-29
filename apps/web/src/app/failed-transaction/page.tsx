import type { Metadata } from "next";
import { FailedKit } from "@/components/failed/failed-kit";
import { JsonLd } from "@/components/json-ld";
import { Kicker } from "@/components/kicker";
import { getLocale } from "@/lib/i18n/get-locale";
import { failedMessages } from "@/lib/i18n/messages/failed-transaction";
import { todayIstIso } from "@/lib/intake/dates";
import { SITE, siteUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = failedMessages[await getLocale()].meta;
  return { title: t.title, description: t.description, alternates: { canonical: "/failed-transaction" } };
}

export default async function FailedTransactionPage() {
  const locale = await getLocale();
  const t = failedMessages[locale];

  return (
    <div className="flex flex-col gap-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: `${SITE.name}: ${failedMessages.en.kicker}`,
          url: `${siteUrl()}/failed-transaction`,
          applicationCategory: "FinanceApplication",
          description: failedMessages.en.meta.description,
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
      <FailedKit locale={locale} strings={t} today={todayIstIso()} />
    </div>
  );
}
