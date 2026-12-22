import { CITY } from "@/config/cities";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { container } from "@/components/ui/styles";
import { VideoEmbed } from "@/components/video/VideoEmbed";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { videoBySlug, videoSlugs } from "@/lib/data/videos";
import { breadcrumbs, videoJsonLd } from "@/lib/seo/jsonld";
import { slugParams } from "@/lib/ui/static-params";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateStaticParams() {
  return slugParams(() => videoSlugs(CITY.slug));
}

async function load(params: Promise<{ slug: string }>) {
  const [{ slug }, city, locale] = await Promise.all([params, getCity(), getLocale()]);
  return { city, locale, v: await videoBySlug(city.slug, slug) };
}

export async function generateMetadata({ params }: PageProps<"/[locale]/videos/[slug]">): Promise<Metadata> {
  const { v } = await load(params);
  if (!v) return {};
  return {
    title: v.title,
    description: v.description.slice(0, 160) || v.title,
    alternates: await pageAlternates(`/videos/${v.slug}`),
    openGraph: { type: "video.other", images: [v.thumbnailUrl ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`] },
  };
}

export default async function VideoPage({ params }: PageProps<"/[locale]/videos/[slug]">) {
  const [{ city, locale, v }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!v) notFound();
  const path = href(`/videos/${v.slug}`);
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(new Date(v.publishedAt));
  const crumbs = [
    { name: t("common.breadcrumbHome"), path: href("/") },
    { name: t("videos.title"), path: href("/videos") },
    { name: v.title, path },
  ];
  return (
    <>
      <JsonLd data={videoJsonLd(city, v, path)} />
      <JsonLd data={breadcrumbs(city, crumbs)} />
      <div className={`${container} py-8`}>
        <Breadcrumbs items={[{ name: crumbs[0].name, href: crumbs[0].path }, { name: crumbs[1].name, href: crumbs[1].path }, { name: v.title }]} />
        <div className="mt-6 max-w-4xl">
          <div>
            <VideoEmbed youtubeId={v.youtubeId} title={v.title} playLabel={t("videos.playConsent")} note={t("videos.playNote")} />
            <h1 className="mt-6 text-3xl sm:text-4xl">{v.title}</h1>
            <p className="mt-2 text-navy-300">
              {t("videos.published", { date })} · {t("videos.duration", { min: Math.round(v.durationS / 60) })} ·{" "}
              <a href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noopener" className="font-semibold underline">{t("videos.watchOnYoutube")}</a>
            </p>
            {v.description && <p className="prose-bia mt-6 whitespace-pre-line">{v.description}</p>}
          </div>
        </div>
      </div>
    </>
  );
}
