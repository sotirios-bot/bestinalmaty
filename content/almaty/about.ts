import type { CityFacts } from "../types";

/**
 * Homepage "About Almaty" card. Update the population when the Bureau of
 * National Statistics publishes a new figure (stat.gov.kz, region: Almaty).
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
  history: [
    "Almaty began in **1854** as the Russian fort **Verny**, on land along the old **Silk Road** routes, at the foot of the **Trans-Ili Alatau** mountains.",
    "Rebuilt after the earthquakes of **1887** and **1911**, it was renamed **Alma-Ata** in **1921** and became the **capital of Soviet Kazakhstan** in **1929**.",
    "It stayed the capital of independent Kazakhstan until **1997**, when the government moved to **Astana**. The name **Almaty**, used since **1993**, is linked to 'alma', the Kazakh word for **apple**: the region is home of the **wild apple**.",
    "Today it is Kazakhstan's **largest city** and its **business and cultural centre**.",
  ],
};
