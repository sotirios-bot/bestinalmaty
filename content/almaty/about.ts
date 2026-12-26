import type { CityFacts } from "../types";

/**
 * Homepage "About Almaty" card. Update the population when the Bureau of
 * National Statistics publishes a new figure (stat.gov.kz, region: Almaty),
 * and the cost of living once a year from the source linked below.
 */
export const CITY_FACTS: CityFacts = {
  population: {
    value: "2.39 million",
    asOf: "1 October 2026",
    source: "https://stat.gov.kz/en/region/almaty/",
  },
  area: {
    value: "683.5 km²",
    source: "https://www.gov.kz/org/almaty/activities/27965?lang=en",
  },
  costOfLiving: {
    usd: 696,
    note: "One person, excluding rent",
    sourceLabel: "Wise, 2026",
    source: "https://wise.com/us/cost-of-living/kazakhstan/almaty",
  },
  languages: {
    value: "Kazakh & Russian",
    note: "English is spoken in many hotels and central cafés",
  },
  timeline: [
    { year: "1854", emoji: "🏰", title: "Fort Verny", text: "A Russian fort called **Verny** is built at the foot of the Trans-Ili Alatau mountains, on land crossed by old **Silk Road** routes.", photo: "history-verny" },
    { year: "1887 · 1911", emoji: "🌍", title: "Two big earthquakes", text: "Strong earthquakes hit the town twice. It is rebuilt **low-rise on a wide, green grid**: the old centre you walk today.", photo: "history-cathedral" },
    { year: "1921", emoji: "🍎", title: "Alma-Ata", text: "Verny is renamed **Alma-Ata**. The name is linked to **alma**, Kazakh for apple: the **wild apple**, ancestor of today's apples, grows in the foothills." },
    { year: "1929", emoji: "🏛️", title: "A capital city", text: "Alma-Ata becomes the **capital of Soviet Kazakhstan**." },
    { year: "1993", emoji: "✍️", title: "Almaty", text: "The city takes the name **Almaty**, used ever since." },
    { year: "1997", emoji: "🧳", title: "The capital moves", text: "The capital moves to **Akmola**, renamed Astana in 1998. Almaty stays the country's **largest city**." },
    { year: "Today", emoji: "🏔️", title: "Almaty today", text: "Kazakhstan's **business and cultural centre**, with mountains, ski slopes and lakes **less than an hour** from the centre.", photo: "history-today" },
  ],
};
