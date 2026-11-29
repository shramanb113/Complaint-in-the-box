import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { MotionLayer } from "@/components/motion/motion-layer";
import { AnalyticsScript } from "@/components/analytics-script";
import { SiteFooter } from "@/components/shell/site-footer";
import { SiteHeader } from "@/components/shell/site-header";
import { getLocale } from "@/lib/i18n/get-locale";
import { shellMessages } from "@/lib/i18n/messages/shell";
import { SITE, siteUrl } from "@/lib/site";
import "./fonts.css";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const meta = shellMessages[await getLocale()].meta;
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: meta.title, template: `%s | ${SITE.name}` },
    description: meta.description,
    // Public pages are indexable from Milestone 4. /packet/[id] and /design each set their own
    // noindex in their own generateMetadata and are unaffected by this.
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const nonce = (await headers()).get("x-nonce") ?? "";
  return (
    <html lang={locale}>
      <body className="flex min-h-dvh flex-col antialiased">
        <AnalyticsScript nonce={nonce} />
        <MotionLayer />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:border-[3px] focus:border-ink focus:bg-turmeric focus:px-4 focus:py-2 focus:font-display focus:font-extrabold"
        >
          {shellMessages[locale].skipToContent}
        </a>
        <SiteHeader locale={locale} />
        <main
          id="main"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1040px] flex-1 scroll-mt-20 px-4 py-10 outline-none sm:py-14"
        >
          {children}
        </main>
        <SiteFooter locale={locale} />
      </body>
    </html>
  );
}
