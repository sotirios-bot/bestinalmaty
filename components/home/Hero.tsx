import Link from "next/link";
import { SocialIcon } from "@/components/brand/SocialIcon";
import { btn, container } from "@/components/ui/styles";
import { VideoEmbed } from "@/components/video/VideoEmbed";
import type { VideoCard } from "@/lib/data/videos";
import type { Translator } from "@/lib/i18n/messages";

/** Homepage top: who we are, two buttons, and the channel's latest video (or the channel itself). */
export function Hero({ t, href, latest, youtube, subscribe, channelName, channelHandle }: {
  t: Translator;
  href: (p: string) => string;
  latest: VideoCard | null;
  youtube: string | null;
  subscribe: string | null;
  channelName: string;
  channelHandle: string;
}) {
  // "Latest video from @Bestinkz": the handle links to the channel, wherever the language puts it.
  const [before, after = ""] = t("home.latest", { channel: "\u0000" }).split("\u0000");
  return (
    <section className="relative overflow-hidden bg-yellow">
      <div aria-hidden="true" className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-coral/45 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-white/45 blur-3xl" />
      <div className={`${container} relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:py-20`}>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-1.5 text-sm font-extrabold uppercase tracking-widest">
            <span aria-hidden="true">📍</span> {t("home.eyebrow")}
          </p>
          <h1 className="mt-6 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">{t("home.title")}</h1>
          <p className="mt-6 max-w-xl text-lg font-medium sm:text-xl">{t("home.lead")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href("/first-time")} className={`${btn.primary} px-6 py-3 text-lg`}>
              <span aria-hidden="true">🧭</span> {t("home.ctaPlan")}
            </Link>
            {youtube && (
              <a href={youtube} target="_blank" rel="noopener" className={`${btn.ghost} px-6 py-3 text-lg`}>
                <SocialIcon network="youtube" className="h-6 w-6 text-coral-700" /> {t("home.ctaWatch")}
              </a>
            )}
          </div>
        </div>

        {latest ? (
          <div>
            <p className="mb-3 text-sm font-extrabold uppercase tracking-widest">
              <span className="mr-2 inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-coral-700 align-middle" aria-hidden="true" />
              {before}
              {youtube ? (
                <a href={youtube} target="_blank" rel="noopener" className="normal-case underline decoration-2 underline-offset-4 hover:text-coral-700">{channelHandle}</a>
              ) : (
                <span className="normal-case">{channelHandle}</span>
              )}
              {after}
            </p>
            <VideoEmbed youtubeId={latest.youtubeId} title={latest.title} playLabel={t("videos.playConsent")} />
          </div>
        ) : (
          <div className="on-navy relative rounded-[2rem] bg-navy p-8 text-white shadow-[var(--shadow-lift)] ring-4 ring-white sm:p-10 lg:rotate-1">
            <SocialIcon network="youtube" className="h-14 w-14 text-coral" />
            <p className="mt-5 text-3xl font-extrabold">{channelName}</p>
            <p className="mt-2 text-lg text-white/80">{t("home.channelLead")}</p>
            {subscribe && (
              <a href={subscribe} target="_blank" rel="noopener" className={`${btn.coral} mt-6 px-6 py-3 text-lg`}>
                {t("videos.subscribe")}
              </a>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
