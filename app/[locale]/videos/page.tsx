import type { Metadata } from "next";
import { container } from "@/components/ui/styles";
import { VideoCardGrid } from "@/components/video/VideoCard";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { latestVideos } from "@/lib/data/videos";
import { pageAlternates } from "@/lib/seo/alternates";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return { title: t("videos.title"), description: t("videos.metaDescription"), alternates: await pageAlternates("/videos") };
}

export default async function VideosPage() {
  const [city, locale, t, href] = await Promise.all([getCity(), getLocale(), getT(), getHref()]);
  const videos = await latestVideos(city.slug, { limit: 96 });
  return (
    <>
      <section className="border-b-2 border-navy bg-yellow">
        <div className={`${container} py-10 sm:py-14`}>
          <h1 className="text-5xl sm:text-6xl">{t("videos.title")}</h1>
          <p className="mt-4 max-w-2xl text-lg font-medium">{t("videos.lead")}</p>
          {city.social.youtube && (
            <a href={city.social.youtube} target="_blank" rel="noopener" className="mt-6 inline-flex rounded-full bg-navy px-5 py-2.5 font-bold text-white">
              {t("videos.subscribe")}
            </a>
          )}
        </div>
      </section>
      <div className={`${container} py-10`}>
        {videos.length ? <VideoCardGrid videos={videos} href={href} t={t} locale={locale} /> : <p className="text-lg">{t("videos.empty")}</p>}
      </div>
    </>
  );
}
