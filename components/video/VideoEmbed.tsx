"use client";

import Image from "next/image";
import { useState } from "react";
import { Play } from "lucide-react";
import { track } from "@/lib/analytics/events";

/**
 * Click-to-play YouTube facade: nothing from YouTube loads until the visitor
 * presses play, and then only from youtube-nocookie.com.
 */
export function VideoEmbed({ youtubeId, title, startS, playLabel, note }: { youtubeId: string; title: string; startS?: number | null; playLabel: string; note: string }) {
  const [playing, setPlaying] = useState(false);
  const start = startS ? `&start=${startS}` : "";
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-[2rem] bg-navy shadow-[var(--shadow-lift)] ring-4 ring-white">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0${start}`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setPlaying(true);
              track({ event: "video_play", video_id: youtubeId });
            }}
            className="group absolute inset-0 h-full w-full"
            aria-label={`${playLabel}: ${title}`}
          >
            <Image src={`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`} alt="" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover opacity-90 transition group-hover:opacity-100" />
            <span className="absolute left-1/2 top-1/2 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-coral shadow-[var(--shadow-lift)] transition group-hover:scale-110">
              <Play className="h-9 w-9 translate-x-0.5 fill-navy" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      {!playing && <figcaption className="mt-3 text-xs text-navy-300">{note}</figcaption>}
    </figure>
  );
}
