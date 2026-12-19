import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import type { VideoCard as Card } from "@/lib/data/videos";
import type { Translator } from "@/lib/i18n/messages";

export function VideoCardGrid({ videos, href, t, locale }: { videos: Card[]; href: (p: string) => string; t: Translator; locale: string }) {
  const fmt = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {videos.map((v) => (
        <li key={v.id} className="group relative">
          <div className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] border-2 border-navy bg-navy">
            <Image src={v.thumbnailUrl ?? `https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition group-hover:scale-105" />
            <span className="absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full border-2 border-navy bg-yellow">
              <Play className="h-5 w-5 translate-x-0.5 fill-navy" aria-hidden="true" />
            </span>
            <span className="absolute bottom-3 left-3 rounded-md bg-navy/85 px-2 py-0.5 text-xs font-bold text-white">{t("videos.duration", { min: Math.round(v.durationS / 60) })}</span>
          </div>
          <h3 className="mt-3 text-lg leading-snug">
            <Link href={href(`/videos/${v.slug}`)} className="after:absolute after:inset-0 group-hover:underline">{v.title}</Link>
          </h3>
          <p className="mt-1 text-sm text-navy-300">
            {fmt.format(new Date(v.publishedAt))}
            {v.places.length > 0 && ` · ${v.places.slice(0, 3).map((p) => p.name).join(", ")}${v.places.length > 3 ? "…" : ""}`}
          </p>
        </li>
      ))}
    </ul>
  );
}
