/**
 * Russian translation of the English file of the same name.
 * Machine-drafted: a native speaker reviews it before launch (docs/OPEN_ITEMS.md).
 */
import type { UsefulInfo } from "@/content/types";

export const USEFUL: UsefulInfo = {
  sections: [
    {
      key: "money",
      emoji: "💳",
      title: "Деньги и оплата",
      points: [
        "Валюта: **тенге** (₸, KZT)",
        "**Visa и Mastercard** принимают в большинстве кафе, магазинов и такси",
        "Возьмите **немного наличных** для рынков и киосков",
        "**Kaspi QR** работает только для местных (нужен счёт в казахстанском банке)",
      ],
    },
    {
      key: "sim",
      emoji: "📱",
      title: "SIM-карты",
      points: [
        "Крупнейшие операторы: **Beeline, Kcell** (и его бренд Activ) **и Tele2 / Altel**",
        "Купить можно **в зоне прилёта аэропорта**, в салонах операторов или в торговых центрах",
        "Возьмите **паспорт**: каждая SIM-карта регистрируется на паспорт",
        "Или купите **eSIM** до поездки",
      ],
      links: [
        { name: "Beeline", url: "https://beeline.kz" },
        { name: "Kcell", url: "https://www.kcell.kz" },
        { name: "Activ", url: "https://www.activ.kz" },
        { name: "Tele2", url: "https://tele2.kz" },
        { name: "Altel", url: "https://altel.kz" },
      ],
    },
    {
      key: "taxi",
      emoji: "🚕",
      title: "Такси",
      points: [
        "**Yandex Go** показывает фиксированную цену до заказа",
        "В **inDrive** вы предлагаете цену, а водители соглашаются или предлагают свою",
        "Короткая поездка по центру стоит около **500–1000 ₸**, через весь город редко дороже **2500 ₸**",
        "Уличные такси редко ездят по счётчику: **договоритесь о цене заранее**",
      ],
      links: [
        { name: "Yandex Go", url: "https://taxi.yandex.kz" },
        { name: "inDrive", url: "https://indrive.com" },
      ],
    },
    {
      key: "food",
      emoji: "🛵",
      title: "Доставка еды",
      points: ["Рестораны, кафе и продукты **с доставкой до двери**", "У **Wolt** и **Glovo** свои приложения", "**Яндекс Еда** есть внутри приложения Yandex Go"],
      links: [
        { name: "Wolt", url: "https://wolt.com/en/kaz/almaty" },
        { name: "Glovo", url: "https://glovoapp.com" },
        { name: "Яндекс Еда", url: "https://eda.yandex.kz" },
      ],
    },
    {
      key: "emergency",
      emoji: "🚨",
      title: "Экстренные номера",
      points: ["**112**: любая экстренная ситуация", "**101**: пожарная служба", "**102**: полиция", "**103**: скорая помощь"],
    },
    {
      key: "plugs",
      emoji: "🔌",
      title: "Розетки",
      points: ["**Тип C и F**: европейская вилка с двумя круглыми штырьками", "**220 В**, 50 Гц", "Для британских, американских или австралийских вилок возьмите **переходник**"],
      image: "plug",
    },
  ],
};
