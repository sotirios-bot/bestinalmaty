import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cacheLife } from "next/cache";
import { ConsentBanner } from "@/components/consent/ConsentBanner";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CITY } from "@/config/cities";
import { gtmBootstrapScript } from "@/lib/analytics/gtm-snippet";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { LANGUAGE_TAG } from "@/lib/i18n/locales";
import "../globals.css";

// Variable font: one file covers every weight we use (400–800).
// Only Latin is preloaded. Cyrillic (Russian pages) loads on demand through the
// font's unicode-range; Chinese uses the system's own fonts (see globals.css).
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

/** Every city × locale this deployment serves is prerendered. */
export async function generateStaticParams() {
  return CITY.locales.map((locale) => ({ locale }));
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

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const [city, locale, t, href, year] = await Promise.all([getCity(), getLocale(), getT(), getHref(), currentYear()]);

  return (
    <html lang={LANGUAGE_TAG[locale]} className={inter.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: gtmBootstrapScript(city.gtmId) }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter year={year} />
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
