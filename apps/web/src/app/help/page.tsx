import type { Metadata } from "next";
import { Kicker } from "@/components/kicker";
import { JsonLd } from "@/components/json-ld";
import { SituationLink } from "@/components/situation-link";
import { getLocale } from "@/lib/i18n/get-locale";
import { pickerMessages } from "@/lib/i18n/messages/picker";
import { seoMessages } from "@/lib/i18n/messages/seo";
import { PLATFORM_NAMES } from "@/lib/intake/platforms";
import { seoPages, type NamedPlatform } from "@/lib/seo-pages";
import { SITE, siteUrl } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const t = seoMessages[await getLocale()].hub;
  return { title: t.title, description: t.description, alternates: { canonical: "/help" } };
}

export default async function HelpHubPage() {
  const locale = await getLocale();
  const t = seoMessages[locale].hub;
  const labels = pickerMessages[locale].templates;
  const pages = seoPages();
  const platforms = [...new Set(pages.map((p) => p.platform))] as NamedPlatform[];
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: SITE.name,
          url: siteUrl(),
          applicationCategory: "UtilitiesApplication",
          description: seoMessages.en.hub.description,
          inLanguage: ["en", "hi"],
          offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
          areaServed: "IN",
        }}
      />
      <header>
        <Kicker className="mb-1">{t.kicker}</Kicker>
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tighter sm:text-5xl">{t.title}</h1>
        <p className="mt-3 max-w-2xl text-lg font-medium">{t.intro}</p>
      </header>
      {platforms.map((platform) => (
        <section key={platform} aria-labelledby={`h-${platform}`}>
          <h2 id={`h-${platform}`} className="mb-3 font-display text-2xl font-extrabold tracking-tight">
            {PLATFORM_NAMES[platform]}
          </h2>
          <ul role="list" className="grid gap-3 sm:grid-cols-2">
            {pages
              .filter((p) => p.platform === platform)
              .map((p) => (
                <li key={p.path}>
                  <SituationLink href={p.path} label={labels[p.templateId]} />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
