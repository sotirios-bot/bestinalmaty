/**
 * Metro and bus facts for the homepage and the Getting around page.
 * Metro: the akimat (gov.kz/org/almaty/press/news/details/1340509, Dec 2026):
 * 12 stations, 15.4 km, open 06:20 to 00:00, Kalkaman opened on 1 Dec 2026.
 * Buses: akimat news on each route (21: Nov 2025 and Jul 2026; 12: Mar and
 * Oct 2024; 145: May 2026; Zheltoksan BRT with 92: Dec 2025). The airport
 * routes 92 and 3 come from the city's route table (General Plan study 2025,
 * table 2.11, with 2020 data), so the page says to check them in 2GIS.
 * No fares: they change.
 */

type Text = { en: string; ru: string; zh: string };

export interface MetroStation {
  /** Latin name, as used in English. */
  en: string;
  ru: string;
  kk: string;
  opened: number;
  /** Sights within about 750 m (straight line, from the official coordinates), to help visitors pick a station. */
  near?: Text;
}

export const METRO = {
  lengthKm: 15.4,
  hours: "06:20–00:00",
  /** North end to west end. */
  stations: [
    { en: "Raiymbek Batyr", ru: "Райымбек батыр", kk: "Райымбек батыр", opened: 2011, near: { en: "Central Mosque", ru: "Центральная мечеть", zh: "中央清真寺" } },
    { en: "Zhibek Zholy", ru: "Жибек Жолы", kk: "Жібек жолы", opened: 2011, near: { en: "Arbat and Panfilov Park", ru: "Арбат и парк Панфилова", zh: "阿尔巴特街、潘菲洛夫公园" } },
    { en: "Almaly", ru: "Алмалы", kk: "Алмалы", opened: 2011, near: { en: "Opera Theatre", ru: "Театр оперы и балета", zh: "歌剧院" } },
    { en: "Abai", ru: "Абай", kk: "Абай", opened: 2011, near: { en: "Republic Square", ru: "Площадь Республики", zh: "共和国广场" } },
    { en: "Baikonur", ru: "Байконур", kk: "Байқоңыр", opened: 2011 },
    { en: "Auezov Theatre", ru: "Театр имени Мухтара Ауэзова", kk: "Мұхтар Әуезов атындағы театр", opened: 2011, near: { en: "Kasteyev Museum", ru: "Музей Кастеева", zh: "卡斯捷耶夫美术馆" } },
    { en: "Alatau", ru: "Алатау", kk: "Алатау", opened: 2011 },
    { en: "Sairan", ru: "Сайран", kk: "Сайран", opened: 2015, near: { en: "Sairan Lake", ru: "Озеро Сайран", zh: "赛兰湖" } },
    { en: "Moskva", ru: "Москва", kk: "Мәскеу", opened: 2015 },
    { en: "Saryarka", ru: "Сарыарка", kk: "Сарыарқа", opened: 2022 },
    { en: "Bauyrzhan Momyshuly", ru: "Бауыржан Момышулы", kk: "Бауыржан Момышұлы", opened: 2022 },
    { en: "Kalkaman", ru: "Калкаман", kk: "Қалқаман", opened: 2026 },
  ] satisfies MetroStation[],
};

export interface BusRoute {
  number: string;
  emoji: string;
  /** Where it goes, in a few words. */
  route: Text;
  /** Why a visitor would take it. */
  note: Text;
  /** Not fully confirmed by a current official source: shown with "check in 2GIS". */
  check?: boolean;
}

export const BUSES: BusRoute[] = [
  {
    number: "21",
    emoji: "🏔️",
    route: { en: "Palace of Sports → Medeu", ru: "Дворец спорта → Медеу", zh: "体育宫 → 麦迪奥" },
    note: { en: "Stops at Republic Square. Every 8 minutes", ru: "Останавливается у площади Республики. Каждые 8 минут", zh: "途经共和国广场，每 8 分钟一班" },
  },
  {
    number: "12",
    emoji: "⛸️",
    route: { en: "Almaty-2 station → Medeu", ru: "Вокзал Алматы-2 → Медеу", zh: "阿拉木图2站 → 麦迪奥" },
    note: { en: "The gondola to Shymbulak starts at Medeu", ru: "От Медеу идёт гондола на Шымбулак", zh: "在麦迪奥换乘缆车去琼布拉克" },
  },
  {
    number: "92",
    emoji: "✈️",
    route: { en: "Mamyr-1 → airport", ru: "Мамыр-1 → аэропорт", zh: "马梅尔1区 → 机场" },
    note: { en: "Through the centre on Zheltoksan Street, in its own bus lane", ru: "Через центр по Желтоксан, по выделенной полосе", zh: "经市中心热尔托克桑街，走公交专用道" },
    check: true,
  },
  {
    number: "3",
    emoji: "🌙",
    route: { en: "Orbita-2 → airport (night bus)", ru: "Орбита-2 → аэропорт (ночной)", zh: "奥尔比塔2区 → 机场（夜班车）" },
    note: { en: "For late flights", ru: "Для поздних рейсов", zh: "适合深夜航班" },
    check: true,
  },
  {
    number: "145",
    emoji: "🚆",
    route: { en: "Almaty-2 station → Gagarin Avenue", ru: "Вокзал Алматы-2 → проспект Гагарина", zh: "阿拉木图2站 → 加加林大街" },
    note: { en: "Along Abai Avenue, past the metro", ru: "По проспекту Абая, вдоль метро", zh: "沿阿拜大街，经过地铁线" },
  },
];

/** Apps for getting around, as named by the akimat. */
export const TRANSIT_APPS = [
  { name: "Onay", emoji: "💳", url: "https://onay.kz", what: { en: "Pay bus and metro fares", ru: "Оплата автобуса и метро", zh: "支付公交和地铁车费" } },
  { name: "2GIS", emoji: "🗺️", url: "https://2gis.kz/almaty", what: { en: "Bus routes and stops", ru: "Маршруты и остановки", zh: "公交线路和车站" } },
  { name: "Yandex Go", emoji: "🚕", url: "https://taxi.yandex.kz", what: { en: "Taxi, fixed price", ru: "Такси, цена заранее", zh: "打车，价格固定" } },
  { name: "inDrive", emoji: "🤝", url: "https://indrive.com", what: { en: "Taxi, you offer a price", ru: "Такси, вы предлагаете цену", zh: "打车，自己出价" } },
];
