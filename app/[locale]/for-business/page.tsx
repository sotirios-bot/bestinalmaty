import type { Metadata } from "next";
import { Check } from "lucide-react";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { BriefForm, ChoosePackage, type BriefLabels, type PackageKey } from "@/components/business/BriefForm";
import { JsonLd } from "@/components/seo/JsonLd";
import { PageHero } from "@/components/ui/PageHero";
import { EmojiBubble, Section } from "@/components/ui/Section";
import { btn } from "@/components/ui/styles";
import { getHref } from "@/lib/city/links";
import { getCity, getT } from "@/lib/city/server";
import { withColon } from "@/lib/i18n/locales";
import type { MessageKey, Translator } from "@/lib/i18n/messages";
import { pageAlternates } from "@/lib/seo/alternates";
import { breadcrumbs } from "@/lib/seo/jsonld";
import { whatsappUrl } from "@/lib/whatsapp";

const PATH = "/for-business";
const PACKAGES = [
  { key: "video", emoji: "🎬", tone: "coral", points: 4 },
  { key: "reels", emoji: "📱", tone: "yellow", points: 3 },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("business.metaTitle"), description: t("business.metaDescription"), alternates: await pageAlternates(PATH) };
}

/** "What happens next": the same four steps before and after sending. */
const briefSteps = (t: Translator) => ([1, 2, 3, 4] as const).map((n) => ({ title: t(`business.steps.s${n}Title`), body: t(`business.steps.s${n}Body`) }));

function briefLabels(t: Translator): BriefLabels {
  const f = (k: string) => t(`business.form.${k}` as MessageKey);
  const c = (k: string) => withColon(f(k), t.locale);
  const packages: Record<PackageKey, string> = { video: t("business.video.name"), reels: t("business.reels.name"), unsure: f("unsure") };
  return {
    package: f("package"),
    packages,
    name: f("name"),
    type: f("type"),
    typePlaceholder: f("typePlaceholder"),
    location: f("location"),
    locationHelp: f("locationHelp"),
    useLocation: f("useLocation"),
    locating: f("locating"),
    locationError: f("locationError"),
    locationInvalid: f("locationInvalid"),
    idea: f("idea"),
    ideaPlaceholder: f("ideaPlaceholder"),
    social: f("social"),
    contact: f("contact"),
    optional: f("optional"),
    required: f("required"),
    preview: f("preview"),
    send: f("send"),
    noNumber: f("noNumber"),
    copy: f("copy"),
    copied: f("copied"),
    sentTitle: f("sentTitle"),
    sentBody: f("sentBody"),
    sendAgain: f("sendAgain"),
    edit: f("edit"),
    // Each label carries the colon of its language ("Package: ", "套餐：").
    msg: { hello: f("msgHello"), package: c("package"), name: c("name"), type: c("msgType"), location: c("location"), idea: c("msgIdea"), social: c("msgSocial"), contact: c("msgContact") },
  };
}

export default async function ForBusinessPage() {
  const [city, t, href] = await Promise.all([getCity(), getT(), getHref()]);
  const steps = briefSteps(t);
  const chat = whatsappUrl(city.whatsapp);

  return (
    <>
      <JsonLd data={breadcrumbs(city, [{ name: t("nav.home"), path: href("/") }, { name: t("business.title"), path: href(PATH) }])} />
      <PageHero crumbs={[{ name: t("nav.home"), href: href("/") }, { name: t("business.title") }]} emoji="🎬" title={t("business.title")} lead={t("business.lead")}>
        <div className="flex flex-wrap gap-3">
          <a href="#brief" className={`${btn.primary} px-6 py-3 text-lg`}>{t("business.ctaBrief")}</a>
          <a href="#packages" className={`${btn.ghost} px-6 py-3 text-lg`}>{t("business.ctaPackages")}</a>
        </div>
      </PageHero>

      <Section id="packages" tone="cream" eyebrow={t("business.packagesEyebrow")} title={t("business.packagesTitle")} lead={t("business.packagesNote")}>
        <div className="grid gap-6 md:grid-cols-2">
          {PACKAGES.map((p) => (
            <article key={p.key} className="flex flex-col rounded-[2rem] border border-line bg-white p-6 shadow-[var(--shadow-soft)] sm:p-8">
              <EmojiBubble emoji={p.emoji} tone={p.tone} size="lg" />
              <h3 className="mt-5 text-3xl">{t(`business.${p.key}.name`)}</h3>
              <p className="mt-2 text-lg text-navy-300">{t(`business.${p.key}.lead`)}</p>
              <ul className="mt-5 space-y-3">
                {Array.from({ length: p.points }, (_, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="font-semibold">{t(`business.${p.key}.p${i + 1}` as MessageKey)}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <ChoosePackage pkg={p.key} label={t("business.choose")} className={`${p.key === "video" ? btn.primary : btn.yellow} w-full px-6 py-3 text-lg`} />
              </div>
            </article>
          ))}
        </div>
      </Section>

      <Section id="how" tone="sand" emoji="🗓️" eyebrow={t("business.howEyebrow")} title={t("business.howTitle")}>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="rounded-[var(--radius-card)] bg-white p-6 shadow-[var(--shadow-soft)]">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-coral text-xl font-extrabold">{i + 1}</span>
              <h3 className="mt-4 text-xl">{s.title}</h3>
              <p className="mt-2 text-navy-300">{s.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="brief" tone="coral" emoji="✍️" eyebrow={t("business.briefEyebrow")} title={t("business.briefTitle")} lead={t("business.briefLead")}>
        <BriefForm labels={briefLabels(t)} whatsapp={city.whatsapp} steps={steps} />
        {chat && (
          <p className="mt-10 flex flex-wrap items-center gap-3 text-lg font-semibold">
            {t("business.questions")}
            <a href={chat} target="_blank" rel="noopener" className={btn.ghost}>
              <SocialIcon network="whatsapp" className="h-5 w-5" /> {t("contact.whatsapp")}
            </a>
          </p>
        )}
      </Section>
    </>
  );
}
