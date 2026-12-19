import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AtSign, BadgeCheck, Camera, Clock, Globe, MapPin, MessageCircle, Navigation, Phone, PlayCircle, Users } from "lucide-react";
import { ContactLink, ViewBeacon } from "@/components/listing/ContactLink";
import { ListingCard, ListingList } from "@/components/listing/ListingCard";
import { OpenNow } from "@/components/listing/OpenNow";
import { ScoreBadge } from "@/components/listing/ScoreBadge";
import { CityMap } from "@/components/map/CityMap";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CategoryIcon } from "@/components/ui/category-icons";
import { btn, card, container } from "@/components/ui/styles";
import { VideoEmbed } from "@/components/video/VideoEmbed";
import { VoteButtons } from "@/components/vote/VoteButtons";
import { getHref } from "@/lib/city/links";
import { getCity, getLocale, getT } from "@/lib/city/server";
import { formatKzPhone, whatsappUrl } from "@/lib/content/phone";
import { listingBySlug, nearbyListings, publicListingSlugs } from "@/lib/data/listings";
import type { MessageKey } from "@/lib/i18n/messages";
import { breadcrumbs, faqJsonLd, listingJsonLd } from "@/lib/seo/jsonld";
import { hhmm, WEEKDAY_KEYS } from "@/lib/time";
import { mapConfig } from "@/lib/ui/map-config";
import { mapLabels, voteLabels } from "@/lib/ui/labels";
import { orPlaceholder } from "@/lib/ui/static-params";

export async function generateStaticParams({ params }: { params: { city: string } }) {
  const slugs = await publicListingSlugs(params.city);
  return orPlaceholder(slugs.slice(0, 500).map((s) => ({ slug: s.slug })), "slug");
}

async function load(params: Promise<{ slug: string }>) {
  const [{ slug }, city, locale] = await Promise.all([params, getCity(), getLocale()]);
  const listing = await listingBySlug(city.slug, locale, slug);
  return { city, locale, listing };
}

export async function generateMetadata({ params }: PageProps<"/[city]/[locale]/p/[slug]">): Promise<Metadata> {
  const [{ city, listing }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!listing) return {};
  const category = t(`categories.${listing.categoryKey}` as MessageKey);
  const title = listing.neighbourhoodName
    ? t("listing.metaTitle", { name: listing.name, category, neighbourhood: listing.neighbourhoodName })
    : t("listing.metaTitleNoArea", { name: listing.name, category });
  const description = listing.shortDescription ?? t("listing.metaDescription", { name: listing.name, category: category.toLowerCase(), area: listing.neighbourhoodName ?? city.name });
  return {
    title,
    description,
    alternates: { canonical: href(`/p/${listing.slug}`) },
    openGraph: { title, description, url: href(`/p/${listing.slug}`), ...(listing.photos[0] ? { images: [listing.photos[0].url] } : {}) },
  };
}

function fmtTime(s: number) {
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default async function ListingPage({ params }: PageProps<"/[city]/[locale]/p/[slug]">) {
  const [{ city, locale, listing: l }, t, href] = await Promise.all([load(params), getT(), getHref()]);
  if (!l) notFound();
  const nearby = await nearbyListings(city.slug, locale, l.id);
  const category = t(`categories.${l.categoryKey}` as MessageKey);
  const path = href(`/p/${l.slug}`);
  const vl = voteLabels(t);
  const description = l.paidActive && l.longDescription ? (l.longDescription[locale] ?? l.longDescription.en ?? null) : null;
  const dateFmt = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: city.timezone });
  const byDay = WEEKDAY_KEYS.map((key, i) => ({ key, slots: l.hours.filter((h) => h.weekday === i) }));
  // Lucide ships no brand logos; generic icons + the network name for screen readers.
  const socialIcons = { instagram: Camera, facebook: Users, youtube: PlayCircle, tiktok: AtSign } as const;

  const crumbs = [
    { name: t("common.breadcrumbHome"), path: href("/") },
    { name: category, path: href(`/c/${l.categoryKey}`) },
    ...(l.neighbourhoodSlug ? [{ name: l.neighbourhoodName!, path: href(`/n/${l.neighbourhoodSlug}`) }] : []),
    { name: l.name, path },
  ];

  return (
    <>
      <JsonLd data={listingJsonLd(city, l, path, { categoryLabel: category, description: description ?? l.shortDescription })} />
      <JsonLd data={breadcrumbs(city, crumbs)} />
      <JsonLd data={faqJsonLd(l.faqs)} />
      <ViewBeacon listingId={l.id} category={l.categoryKey} />

      <section className={`border-b-2 border-navy ${l.verified ? "bg-yellow" : "bg-grey"}`}>
        <div className={`${container} py-8 sm:py-12`}>
          <Breadcrumbs items={crumbs.map((c, i) => ({ name: c.name, href: i < crumbs.length - 1 ? c.path : undefined }))} />
          <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-start">
            {l.logoUrl ? (
              <Image src={l.logoUrl} alt="" width={88} height={88} className="h-22 w-22 rounded-2xl border-2 border-navy bg-white object-contain" />
            ) : (
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-navy bg-white">
                <CategoryIcon categoryKey={l.categoryKey} className="h-10 w-10" />
              </span>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Link href={href(`/c/${l.categoryKey}`)} className="rounded-full border-2 border-navy bg-white px-3 py-0.5 text-sm font-bold hover:bg-yellow">
                  {category}
                </Link>
                {l.verified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-navy px-3 py-1 text-sm font-bold text-yellow" title={t("listing.verifiedBody")}>
                    <BadgeCheck className="h-4 w-4" aria-hidden="true" /> {t("listing.verifiedTitle")}
                  </span>
                )}
                <OpenNow hours={l.hours} timeZone={city.timezone} openLabel={t("common.openNow")} closedLabel={t("common.closedNow")} />
              </div>
              <h1 className="mt-3 text-4xl sm:text-5xl">{l.name}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-lg font-medium">
                <MapPin className="h-5 w-5 shrink-0" aria-hidden="true" />
                {l.address}
                {l.neighbourhoodName && (
                  <>
                    {" · "}
                    <Link href={href(`/n/${l.neighbourhoodSlug}`)} className="underline">{l.neighbourhoodName}</Link>
                  </>
                )}
              </p>
              {l.shortDescription && <p className="mt-4 max-w-2xl text-lg">{l.shortDescription}</p>}
            </div>
            <div className={`${card} flex shrink-0 items-center gap-4 p-4`}>
              <ScoreBadge score={l.score} newLabel={t("common.new")} scoreLabel={t("common.score")} size="lg" />
              <div>
                <VoteButtons targetType="listing" targetId={l.id} up={l.up} down={l.down} labels={vl} />
                <p className="mt-2 max-w-[14rem] text-xs text-navy-300">{t("common.scoreExplain")}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className={`${container} grid gap-10 py-10 lg:grid-cols-[1fr_22rem]`}>
        <div className="min-w-0 space-y-10">
          {description && (
            <section>
              <h2 className="text-2xl">{t("listing.about")}</h2>
              <div className="prose-bia mt-3 whitespace-pre-line">{description}</div>
            </section>
          )}

          {l.photos.length > 0 && (
            <section>
              <h2 className="text-2xl">{t("listing.photos")}</h2>
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {l.photos.map((p, i) => (
                  <li key={i} className="relative aspect-[4/3] overflow-hidden rounded-2xl border-2 border-navy">
                    <Image src={p.url} alt={p.alt} fill sizes="(min-width: 640px) 33vw, 50vw" className="object-cover" />
                  </li>
                ))}
              </ul>
            </section>
          )}

          {l.videos.length > 0 && (
            <section>
              <h2 className="text-2xl">{t("listing.videos")}</h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                {l.videos.map((v) => (
                  <div key={v.slug}>
                    <VideoEmbed youtubeId={v.youtubeId} title={v.title} startS={v.startS} playLabel={t("videos.playConsent")} note={t("videos.playNote")} />
                    <Link href={href(`/videos/${v.slug}`)} className="mt-2 block font-bold hover:underline">{v.title}</Link>
                    {v.startS != null && <p className="text-sm text-navy-300">{t("listing.watchAt", { time: fmtTime(v.startS) })}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {l.amenities && l.amenities.length > 0 && (
            <section>
              <h2 className="text-2xl">{t("listing.amenities")}</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {l.amenities.map((a) => (
                  <li key={a} className="rounded-full border-2 border-navy px-3 py-1 text-sm font-semibold">{a}</li>
                ))}
              </ul>
            </section>
          )}

          {l.faqs.length > 0 && (
            <section>
              <h2 className="text-2xl">{t("listing.faq")}</h2>
              <div className="mt-3 divide-y-2 divide-navy border-y-2 border-navy">
                {l.faqs.map((f, i) => (
                  <details key={i} className="group py-4">
                    <summary className="cursor-pointer list-none font-bold [&::-webkit-details-marker]:hidden">{f.question}</summary>
                    <p className="mt-2 whitespace-pre-line text-navy-300">{f.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section aria-labelledby="map-title">
            <h2 id="map-title" className="sr-only">{t("common.viewOnMap")}</h2>
            <div className="h-72 overflow-hidden rounded-[var(--radius-card)] border-2 border-navy">
              <CityMap
                config={mapConfig(city)}
                mode="mini"
                labels={mapLabels(t)}
                pins={[{ slug: l.slug, name: l.name, categoryKey: l.categoryKey, verified: l.verified, hasVideo: l.hasVideo, score: l.score, lng: l.lng, lat: l.lat }]}
                focus={{ point: [l.lng, l.lat] }}
                listingPrefix={href("/p/")}
                neighbourhoodPrefix={href("/n/")}
              />
            </div>
          </section>

          {nearby.length > 0 && (
            <section>
              <h2 className="text-2xl">{t("listing.nearby", { category: category.toLowerCase() })}</h2>
              <div className="mt-4">
                <ListingList>
                  {nearby.map((n) => (
                    <ListingCard key={n.id} card={n} t={t} href={href} voteLabels={vl} />
                  ))}
                </ListingList>
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6">
          <section className={`${card} p-5`}>
            <ul className="space-y-4">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold">{t("listing.address")}</p>
                  <p>{l.address}</p>
                  <a
                    href={`https://www.openstreetmap.org/directions?to=${l.lat}%2C${l.lng}`}
                    target="_blank"
                    rel="noopener nofollow"
                    className="mt-1 inline-flex items-center gap-1 text-sm font-semibold underline"
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" /> {t("listing.directions")}
                  </a>
                </div>
              </li>
              {l.phone && (
                <li className="flex gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold">{t("listing.phone")}</p>
                    <ContactLink listingId={l.id} kind="phone" href={`tel:${l.phone}`} className="font-semibold underline">
                      {formatKzPhone(l.phone)}
                    </ContactLink>
                  </div>
                </li>
              )}
              {l.website && (
                <li className="flex gap-3">
                  <Globe className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold">{t("listing.website")}</p>
                    <ContactLink listingId={l.id} kind="website" href={l.website} className="block truncate font-semibold underline">
                      {l.website.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
                    </ContactLink>
                  </div>
                </li>
              )}
              {l.whatsapp && (
                <li className="flex gap-3">
                  <MessageCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold">{t("listing.whatsapp")}</p>
                    <ContactLink listingId={l.id} kind="whatsapp" href={whatsappUrl(l.whatsapp)} className="font-semibold underline">
                      {formatKzPhone(l.whatsapp)}
                    </ContactLink>
                  </div>
                </li>
              )}
              {l.priceLevel && (
                <li className="flex gap-3">
                  <span className="mt-0.5 w-5 shrink-0 text-center font-bold" aria-hidden="true">₸</span>
                  <div>
                    <p className="text-sm font-bold">{t("listing.priceLevel")}</p>
                    <p aria-label={t("common.priceLevel", { n: l.priceLevel })}>{"₸".repeat(l.priceLevel)}<span className="text-navy/25">{"₸".repeat(4 - l.priceLevel)}</span></p>
                  </div>
                </li>
              )}
            </ul>
            {l.socials && Object.keys(l.socials).length > 0 && (
              <div className="mt-5 border-t border-line pt-4">
                <p className="text-sm font-bold">{t("listing.social")}</p>
                <ul className="mt-2 flex gap-2">
                  {Object.entries(l.socials).map(([k, url]) => {
                    const S = socialIcons[k as keyof typeof socialIcons] ?? Globe;
                    return (
                      <li key={k}>
                        <ContactLink listingId={l.id} kind="social" href={url} className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-navy hover:bg-yellow">
                          <S className="h-5 w-5" aria-hidden="true" />
                          <span className="sr-only">{k}</span>
                        </ContactLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          <section className={`${card} p-5`}>
            <h2 className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5" aria-hidden="true" /> {t("listing.hours")}
            </h2>
            {l.hours.length ? (
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                {byDay.map((d) => (
                  <div key={d.key} className="contents">
                    <dt className="font-semibold">{t(`listing.weekdays.${d.key}` as MessageKey)}</dt>
                    <dd className="text-right tabular-nums">
                      {d.slots.length ? d.slots.map((s) => `${hhmm(s.opens)}–${hhmm(s.closes)}`).join(", ") : t("listing.closed")}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p className="mt-2 text-sm text-navy-300">{t("listing.noHours")}</p>
            )}
          </section>

          {!l.claimed && (
            <section className="rounded-[var(--radius-card)] border-2 border-dashed border-navy p-5">
              <h2 className="text-lg">{t("listing.claimTitle")}</h2>
              <p className="mt-1 text-sm">{t("listing.claimBody")}</p>
              <Link href={href(`/claim/${l.slug}`)} className={`${btn.yellow} mt-4 w-full`} prefetch={false}>
                {t("listing.claimCta")}
              </Link>
              {l.status === "seeded" && <p className="mt-3 text-xs text-navy-300">{t("listing.seededNote")}</p>}
            </section>
          )}

          <Link href={href(`/compare/places?ids=${l.slug}`)} className={`${btn.ghost} w-full`} prefetch={false}>
            {t("listing.compareWith")}
          </Link>
          {l.lastVerifiedAt && <p className="text-xs text-navy-300">{t("listing.lastVerified", { date: dateFmt.format(new Date(l.lastVerifiedAt)) })}</p>}
        </aside>
      </div>
    </>
  );
}
