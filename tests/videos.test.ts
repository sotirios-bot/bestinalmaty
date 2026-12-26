import { describe, expect, it } from "vitest";
import { parseChannelFeed, shortsFeedUrl } from "@/lib/data/videos";

describe("YouTube Shorts feed", () => {
  it("reads the channel's Shorts list, never the full uploads list", () => {
    expect(shortsFeedUrl("UCK4EnudP5S-q_ckj2OJONHQ")).toBe("https://www.youtube.com/feeds/videos.xml?playlist_id=UUSHK4EnudP5S-q_ckj2OJONHQ");
  });

  it("parses entries newest first, with titles decoded", () => {
    const xml = `<feed><title>Short videos</title>
      <entry>
        <id>yt:video:AAAAAAAAAAA</id>
        <yt:videoId>AAAAAAAAAAA</yt:videoId>
        <title>Snow &amp; sun! ❄️</title>
        <link rel="alternate" href="https://www.youtube.com/shorts/AAAAAAAAAAA"/>
        <published>2026-12-26T09:00:00+00:00</published>
        <media:group><media:title>Snow &amp; sun! ❄️</media:title></media:group>
      </entry>
      <entry>
        <yt:videoId>BBBBBBBBBBB</yt:videoId>
        <title>Autumn walk</title>
        <published>2026-12-20T09:00:00+00:00</published>
      </entry>
    </feed>`;
    expect(parseChannelFeed(xml)).toEqual([
      { youtubeId: "AAAAAAAAAAA", title: "Snow & sun! ❄️", publishedAt: "2026-12-26T09:00:00+00:00" },
      { youtubeId: "BBBBBBBBBBB", title: "Autumn walk", publishedAt: "2026-12-20T09:00:00+00:00" },
    ]);
  });
});
