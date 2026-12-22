import type { Source } from "@/content/types";
import { withColon } from "@/lib/i18n/locales";
import type { Translator } from "@/lib/i18n/messages";

/** Sources grouped by publisher, in first-seen order, without repeated pages. */
export function groupSources(sources: Source[]): { label: string; urls: string[] }[] {
  const groups = new Map<string, string[]>();
  for (const s of sources) {
    const urls = groups.get(s.label) ?? [];
    if (!urls.includes(s.url)) urls.push(s.url);
    groups.set(s.label, urls);
  }
  return [...groups].map(([label, urls]) => ({ label, urls }));
}

/**
 * Small print: where the facts above come from. Labels are publisher names;
 * a publisher with several pages gets numbered links: "gov.kz (1, 2)".
 */
export function Sources({ sources, t, className = "" }: { sources: Source[]; t: Translator; className?: string }) {
  if (!sources.length) return null;
  const a = "underline";
  return (
    <p className={`text-xs text-navy-300 ${className}`}>
      {withColon(t("guide.sources"), t.locale)}
      {groupSources(sources).map((g, i) => (
        <span key={g.label}>
          {i > 0 && ", "}
          {g.urls.length === 1 ? (
            <a href={g.urls[0]} target="_blank" rel="noopener" className={a}>{g.label}</a>
          ) : (
            <>
              {g.label} (
              {g.urls.map((url, n) => (
                <span key={url}>
                  {n > 0 && ", "}
                  <a href={url} target="_blank" rel="noopener" className={a} aria-label={`${g.label} ${n + 1}`}>{n + 1}</a>
                </span>
              ))}
              )
            </>
          )}
        </span>
      ))}
    </p>
  );
}
