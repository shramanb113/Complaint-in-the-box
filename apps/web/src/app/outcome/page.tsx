import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@nyaypatra/ui";
import { PLATFORM_NAMES } from "@/lib/intake/platforms";
import { getLocale } from "@/lib/i18n/get-locale";
import { outcomeMessages } from "@/lib/i18n/messages/outcome";
import { AMOUNT_BANDS, RESULTS, STEPS } from "@/server/outcomes";
import { reportOutcome } from "./actions";

interface Props {
  searchParams: Promise<{ c?: string; s?: string; done?: string; error?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return { title: outcomeMessages[await getLocale()].title, robots: { index: false, follow: false } };
}

const fieldset = "flex flex-col gap-2 rounded-card border-[3px] border-ink bg-white p-4 shadow-hard";
const option = "flex min-h-11 cursor-pointer items-center gap-3 text-base font-medium";

export default async function OutcomePage({ searchParams }: Props) {
  const { c, s, done, error } = await searchParams;
  const t = outcomeMessages[await getLocale()];

  if (done) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-start gap-4">
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tighter">{t.thanksTitle}</h1>
        <p className="text-lg font-medium">{t.thanksBody}</p>
        <Button asChild>
          <Link href="/">{t.home}</Link>
        </Button>
      </div>
    );
  }

  const company = c && Object.hasOwn(PLATFORM_NAMES, c) ? c : "";
  const situation = s ?? "";
  const message = error === "limit" ? t.errors.limit : error === "save" ? t.errors.save : error === "missing" ? t.errors.missing : error ? t.errors.invalid : null;

  return (
    <form action={reportOutcome} className="mx-auto flex max-w-xl flex-col gap-6">
      <header>
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tighter">{t.title}</h1>
        <p className="mt-2 text-lg font-medium">{t.intro}</p>
      </header>
      {message ? (
        <p role="alert" className="rounded-field border-2 border-ink bg-butter p-3 font-extrabold">
          {message}
        </p>
      ) : null}

      <input type="hidden" name="company" value={company} />
      <input type="hidden" name="situation" value={situation} />

      <fieldset className={fieldset}>
        <legend className="px-1 font-display text-lg font-extrabold">{t.resultLegend}</legend>
        {RESULTS.map((value) => (
          <label key={value} className={option}>
            <input type="radio" name="result" value={value} required className="size-5 accent-ink" />
            {t.results[value]}
          </label>
        ))}
      </fieldset>

      <fieldset className={fieldset}>
        <legend className="px-1 font-display text-lg font-extrabold">{t.stepLegend}</legend>
        {STEPS.map((value) => (
          <label key={value} className={option}>
            <input type="radio" name="step" value={value} required className="size-5 accent-ink" />
            {t.steps[value]}
          </label>
        ))}
      </fieldset>

      <fieldset className={fieldset}>
        <legend className="px-1 font-display text-lg font-extrabold">{t.amountLegend}</legend>
        <label className={option}>
          <input type="radio" name="amountBand" value="" defaultChecked className="size-5 accent-ink" />
          {t.amountNone}
        </label>
        {AMOUNT_BANDS.map((value) => (
          <label key={value} className={option}>
            <input type="radio" name="amountBand" value={value} className="size-5 accent-ink" />
            {t.amounts[value]}
          </label>
        ))}
      </fieldset>

      <div className="flex flex-col items-start gap-2">
        <Button type="submit" size="lg">
          {t.submit}
        </Button>
        <p className="text-sm font-medium">{t.privacy}</p>
      </div>
    </form>
  );
}
