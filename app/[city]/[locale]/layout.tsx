import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cacheLife } from "next/cache";
import { ConsentBanner } from "@/components/consent/ConsentBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { VoterProvider } from "@/components/vote/VoterProvider";
import { subscribeLabels } from "@/lib/ui/labels";
import { CITIES } from "@/config/cities";
import { gtmBootstrapScript } from "@/lib/analytics/gtm-snippet";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import "../../globals.css";

// Variable font: one file covers every weight we use (400–800).
// Only Latin is preloaded; add "cyrillic" here when Russian ships (or when
// Cyrillic place names appear), otherwise every page preloads an unused file.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Every city × locale this deployment serves is prerendered. */
export async function generateStaticParams() {
  return CITIES.flatMap((c) => c.locales.map((locale) => ({ city: c.slug, locale })));
}

export async function generateMetadata(): Promise<Metadata> {
  const [city, t] = await Promise.all([getCity(), getT()]);
  return {
    metadataBase: new URL(`https://${city.domain}`),
    title: { default: t("meta.defaultTitle"), template: t("meta.titleTemplate", { brandName: city.brandName }) },
    description: t("meta.description"),
    applicationName: city.brandName,
    icons: {
      icon: [
        { url: "/brand/favicon.ico", sizes: "32x32" },
        { url: "/brand/favicon.svg", type: "image/svg+xml" },
      ],
      apple: "/brand/apple-touch-icon.png",
    },
    openGraph: { siteName: city.brandName, type: "website", images: ["/brand/icon-512.png"] },
  };
}

export const viewport: Viewport = {
  themeColor: "#FEC50C",
};

/** The year for the footer, fixed at render time and refreshed daily. */
async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function RootLayout({ children }: LayoutProps<"/[city]/[locale]">) {
  const [city, locale, t, href, year] = await Promise.all([getCity(), getLocale(), getT(), getHref(), currentYear()]);

  return (
    <html lang={locale} className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: gtmBootstrapScript(city.gtmId) }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <VoterProvider labels={subscribeLabels(t)} privacyHref={href("/privacy")}>
          <SiteHeader />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SiteFooter year={year} />
        </VoterProvider>
        <ConsentBanner
          cookiesHref={href("/privacy#cookies")}
          labels={{
            title: t("consent.title"),
            body: t("consent.body"),
            accept: t("consent.accept"),
            reject: t("consent.reject"),
            learnMore: t("consent.learnMore"),
          }}
        />
      </body>
    </html>
  );
}
