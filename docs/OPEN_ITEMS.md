# Open items

Each item names the env var or config value that holds its placeholder.

| Item | Placeholder | Status |
|---|---|---|
| Our WhatsApp number (Contact, Advertise and the brief form) | `whatsapp` in `config/cities/almaty.ts` | Set: +7 775 422 76 19 |
| YouTube channel for the latest videos | `youtubeChannelId` in `config/cities/almaty.ts` | Set: `UCK4EnudP5S-q_ckj2OJONHQ` (@bestinkz). Only Shorts show: new ones appear on the site within about 15 minutes. |
| YouTube and TikTok links | `social.*` | Set: @bestinkz |
| Partner link in the footer (Mytheon Technologies) | `partner.url` in `config/cities/almaty.ts` | Set: https://www.mytheon.co/ |
| Instagram and newsletter links | `social.*` | TBD |
| Google Tag Manager and GA4 | `gtmId`, `ga4Id` | GTM set: `GTM-5FFWMCJL`. It loads on every page. There is no cookie banner: visitors can turn analytics off on the Privacy page. GA4 ID TBD: add GA4 as a tag inside the container |
| Google Maps JavaScript API key (+ optional map ID) | `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`, `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` | TBD. Maps work without a key, but Google dims them and adds a watermark |
| IndexNow key (tells Bing, Yandex and others about new pages at once) | `INDEXNOW_KEY` | TBD: any 32 letters and digits. Then add the site to Bing Webmaster Tools |
| Photos | `content/almaty/photos.ts`, `public/photos/` | Free-licence photos from Wikimedia Commons, credited on each photo. Swap in the channel's own photos any time |
| Legal pages review: XYZ Lab Pte. Ltd. (Singapore) runs the site, Singapore law, the PDPA. Does Kazakh law apply too? | `content/legal/en/` (`legalDraft: true`), company details in `legalEntity` | Lawyer |
| Analytics without a cookie banner (opt-out on the Privacy page): enough for the PDPA? What about visitors from the EU or UK? | `content/legal/en/privacy.md` | Lawyer |
| YouTube embeds: cookie consent before playback? | `content/legal/en/privacy.md` | Lawyer |
| Russian and Chinese text | `messages/{ru,zh}.json`, `content/almaty/{ru,zh}/` | Translated. Native speakers to review before launch |
| Kazakh version (/kk) | add `"kk"` to `locales` in `config/cities/almaty.ts`, plus `messages/kk.json` and `content/almaty/kk/` | Later |
| Airport buses 92 and 3 (night) | `BUSES` in `content/almaty/transit.ts` (`check: true`) | Shown with "check the route in 2GIS". Confirm before launch |
| Medeu ice rink (closed for rebuilding, due to reopen for the 2027–28 winter) | `medeu` in `guides-text.ts` and the winter season | Update the text when it reopens |
| Guide facts (sights, day trips, transport, weather) | `content/almaty/guides.ts`, `guides-text.ts` | Checked December 2026 against gov.kz, visitalmaty.kz and Qazinform. Re-check once a year |
| Almaty Museum of Arts on the Things to do map | `almaty-museum-of-arts` in `content/almaty/guides.ts` (no `lat`/`lng`) | No official coordinates yet, so it has no pin or number. Add them once a source gives them |
| Booking links on Day trips | `BOOKING_PLATFORMS` in `content/almaty/guides.ts` | Plain links, no commission. Owner to decide on affiliate programmes |
| Brand asset files | `/public/brand/` and `components/brand/BrandMark.tsx` | Owner to supply |
| Launch date | | TBD |
