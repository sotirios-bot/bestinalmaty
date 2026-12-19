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
  history: [
    {
      title: "Origins",
      text: "Almaty began in 1854 as the Russian fort of Verny, built at the foot of the Trans-Ili Alatau mountains on land crossed by old Silk Road routes. The town was rebuilt after strong earthquakes in 1887 and 1911, which is why so much of the old centre is low-rise and laid out on a wide, green grid.",
    },
    {
      title: "The name (Alma-Ata)",
      text: "In 1921 Verny was renamed Alma-Ata, and in 1929 it became the capital of Soviet Kazakhstan. The name Almaty has been used since 1993. It is linked to alma, the Kazakh word for apple: the foothills around the city are home to the wild apple, the ancestor of the apples we eat today.",
    },
    {
      title: "Almaty today",
      text: "Almaty was the capital of independent Kazakhstan until 1997, when the government moved to Astana. It is still the country's largest city and its business and cultural centre, with mountains, ski slopes and lakes less than an hour from the centre.",
    },
  ],
};
