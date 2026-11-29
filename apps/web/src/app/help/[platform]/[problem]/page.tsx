import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadCompanyCatalog } from "@nyaypatra/core";
import { Button, textLinkVariants } from "@nyaypatra/ui";
import { JsonLd } from "@/components/json-ld";
import { Kicker } from "@/components/kicker";
import { getLocale } from "@/lib/i18n/get-locale";
import { fill } from "@/lib/i18n/define";
import { pickerMessages } from "@/lib/i18n/messages/picker";
import { seoMessages } from "@/lib/i18n/messages/seo";
import { PLATFORM_NAMES } from "@/lib/intake/platforms";
import { parseSeoRoute, relatedPages, seoPages, startHref } from "@/lib/seo-pages";
import { siteUrl } from "@/lib/site";

interface Props {
  params: Promise<{ platform: string; problem: string }>;
}

export function generateStaticParams() {
  return seoPages().map((p) => ({ platform: p.platform, problem: p.path.split("/")[3] }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { platform, problem } = await params;
  const found = parseSeoRoute(platform, problem);
  if (!found) return {};
  const locale = await getLocale();
  const t = seoMessages[locale].page;
  const values = { platform: PLATFORM_NAMES[found.platform], problem: pickerMessages[locale].templates[found.templateId] };
  return {
    title: fill(t.metaTitle, values),
    description: fill(t.metaDescription, values),
    alternates: { canonical: found.path },
  };
}

const sectionTitle = "mb-3 font-display text-2xl font-extrabold tracking-tight";

export default async function HelpPage({ params }: Props) {
  const { platform, problem } = await params;
  const found = parseSeoRoute(platform, problem);
  if (!found) notFound();

  const locale = await getLocale();
  const t = seoMessages[locale];
  const labels = pickerMessages[locale].templates;
  const name = PLATFORM_NAMES[found.platform];
  const values = { platform: name, problem: labels[found.templateId] };
  const heading = `${values.platform}: ${values.problem}`;
  const copy = t.problems[found.templateId];
  const company = loadCompanyCatalog()[found.platform];
  const related = relatedPages(found);
  const faq = t.page.faq.map((item) => {
    const filled = { q: fill(item.q, values), a: fill(item.a, values) };
    // The third answer is the "no reply" one: the place to name who receives the escalation.
    return item === t.page.faq[2] && company?.grievanceEmail
      ? { ...filled, a: `${filled.a} ${fill(t.page.company.faqEmail, { email: company.grievanceEmail })}` }
      : filled;
  });
  const base = siteUrl();

  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "FAQPage",
              mainEntity: faq.map((item) => ({
                "@type": "Question",
                name: item.q,
                acceptedAnswer: { "@type": "Answer", text: item.a },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Nyay Patra", item: base },
                { "@type": "ListItem", position: 2, name: t.hub.kicker, item: `${base}/help` },
                { "@type": "ListItem", position: 3, name: heading, item: `${base}${found.path}` },
              ],
            },
          ],
        }}
      />
      <header>
        <Kicker className="mb-1">{t.page.kicker}</Kicker>
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tighter sm:text-5xl">
          {heading}
        </h1>
        <p className="mt-3 max-w-2xl text-lg font-medium">{fill(copy.intro, values)}</p>
        <div className="mt-5 flex flex-col items-start gap-2">
          <Button asChild size="lg">
            <Link href={startHref(found)}>{t.page.cta}</Link>
          </Button>
          <p className="text-sm font-medium">{t.page.ctaNote}</p>
        </div>
      </header>

      <section className="rounded-card border-[3px] border-ink bg-mint p-5 shadow-hard">
        <h2 className={sectionTitle}>{t.page.readyTitle}</h2>
        <ul className="list-disc space-y-1 pl-5 text-base font-medium">
          {copy.ready.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className={sectionTitle}>{t.page.stepsTitle}</h2>
        <ol role="list" className="flex flex-col gap-4">
          {t.page.steps.map((step, index) => (
            <li key={step.title} className="flex gap-4">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full border-[3px] border-ink bg-turmeric font-display text-xl font-extrabold shadow-hard-sm"
              >
                {index + 1}
              </span>
              <div>
                <h3 className="font-display text-lg font-extrabold tracking-tight">{step.title}</h3>
                <p className="text-base font-medium">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {company ? (
        <section className="rounded-card border-[3px] border-ink p-5 shadow-hard">
          <h2 className={sectionTitle}>{fill(t.page.company.title, values)}</h2>
          <dl className="grid gap-2 text-base font-medium">
            <div>
              <dt className="font-extrabold">{t.page.company.legalName}</dt>
              <dd>{company.legalName}</dd>
            </div>
            <div>
              <dt className="font-extrabold">{t.page.company.startHere}</dt>
              <dd>{company.chatHint}</dd>
            </div>
            {company.grievanceEmail ? (
              <div>
                <dt className="font-extrabold">{t.page.company.grievanceOfficer}</dt>
                <dd>{company.grievanceEmail}</dd>
              </div>
            ) : null}
            <div>
              <dt className="font-extrabold">{t.page.company.grievancePage}</dt>
              <dd className="break-all">
                <a href={company.grievanceUrl} rel="nofollow noopener" className={textLinkVariants({ size: "sm" })}>
                  {company.grievanceUrl}
                </a>
              </dd>
            </div>
            <div>
              <dt className="font-extrabold">{t.page.company.nch}</dt>
              <dd>{company.nchCompanyHint}</dd>
            </div>
          </dl>
        </section>
      ) : null}

      <section>
        <h2 className={sectionTitle}>{t.page.faqTitle}</h2>
        <dl className="flex flex-col gap-4">
          {faq.map((item) => (
            <div key={item.q}>
              <dt className="font-display text-lg font-extrabold tracking-tight">{item.q}</dt>
              <dd className="text-base font-medium">{item.a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <nav aria-label={t.hub.kicker} className="flex flex-col gap-6">
        {related.sameCompany.length > 0 ? (
          <div>
            <h2 className="mb-2 font-display text-lg font-extrabold tracking-tight">{fill(t.page.moreCompany, values)}</h2>
            <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
              {related.sameCompany.map((p) => (
                <li key={p.path}>
                  <Link href={p.path} className={textLinkVariants({ size: "sm" })}>
                    {labels[p.templateId]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {related.sameProblem.length > 0 ? (
          <div>
            <h2 className="mb-2 font-display text-lg font-extrabold tracking-tight">{fill(t.page.moreProblem, values)}</h2>
            <ul role="list" className="flex flex-wrap gap-x-5 gap-y-1">
              {related.sameProblem.map((p) => (
                <li key={p.path}>
                  <Link href={p.path} className={textLinkVariants({ size: "sm" })}>
                    {PLATFORM_NAMES[p.platform]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        <Link href="/help" className={textLinkVariants({ size: "sm" })}>
          {t.page.hubLink}
        </Link>
      </nav>
    </article>
  );
}
