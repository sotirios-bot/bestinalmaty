/**
 * Russian translation of the English file of the same name.
 * Machine-drafted: a native speaker reviews it before launch (docs/OPEN_ITEMS.md).
 */
import type { CityFacts } from "@/content/types";

export const FACTS: CityFacts = {
  population: {
    value: "2,39 млн",
    asOf: "1 октября 2026 г.",
    source: "https://stat.gov.kz/en/region/almaty/",
  },
  area: {
    value: "683,5 км²",
    source: "https://www.gov.kz/org/almaty/activities/27965?lang=en",
  },
  costOfLiving: {
    usd: 696,
    note: "На одного человека, без учёта аренды жилья",
    sourceLabel: "Wise, 2026",
    source: "https://wise.com/us/cost-of-living/kazakhstan/almaty",
  },
  languages: {
    value: "Казахский и русский",
    note: "Во многих отелях и кафе в центре говорят по-английски",
  },
  timeline: [
    { year: "1854", emoji: "🏰", title: "Крепость Верный", text: "У подножия гор Заилийского Алатау строят русскую крепость **Верный**. Через эти земли проходили старые маршруты **Шёлкового пути**.", photo: "history-verny" },
    { year: "1887 · 1911", emoji: "🌍", title: "Два сильных землетрясения", text: "Город дважды переживает сильные землетрясения. Его отстраивают **малоэтажным, с сеткой широких зелёных улиц**: это старый центр, по которому вы гуляете сегодня.", photo: "history-cathedral" },
    { year: "1921", emoji: "🍎", title: "Алма-Ата", text: "Верный переименовывают в **Алма-Ату**. Название связано со словом **алма**: по-казахски это «яблоко». В предгорьях растёт **дикая яблоня**, от которой произошли современные яблоки." },
    { year: "1929", emoji: "🏛️", title: "Столица", text: "Алма-Ата становится **столицей советского Казахстана**." },
    { year: "1993", emoji: "✍️", title: "Алматы", text: "Город получает название **Алматы**. Так он называется и сегодня." },
    { year: "1997", emoji: "🧳", title: "Перенос столицы", text: "Столица переезжает в **Акмолу**. В 1998 году её переименуют в Астану. Алматы остаётся **крупнейшим городом** страны." },
    { year: "Сегодня", emoji: "🏔️", title: "Алматы сегодня", text: "Это **деловой и культурный центр** Казахстана. Горы, горнолыжные склоны и озёра находятся **меньше чем в часе езды** от центра.", photo: "history-today" },
  ],
};
