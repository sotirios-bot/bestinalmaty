/**
 * Russian translation of the English file of the same name.
 * Machine-drafted: a native speaker reviews it before launch (docs/OPEN_ITEMS.md).
 */
import type { UsefulInfo } from "@/content/types";

export const USEFUL: UsefulInfo = {
  sections: [
    {
      key: "sim",
      title: "SIM-карты",
      points: [
        "Крупнейшие операторы: Beeline, Kcell (и его бренд Activ), Tele2 / Altel",
        "Купить можно в зоне прилёта аэропорта, в салонах операторов или в торговых центрах",
        "Возьмите паспорт: каждая SIM-карта регистрируется на паспорт",
        "Или купите eSIM до поездки",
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
      title: "Приложения такси",
      points: [
        "Yandex Go: фиксированная цена видна до заказа",
        "inDrive: вы предлагаете цену, а водители соглашаются или предлагают свою",
        "Оба работают круглосуточно",
        "Уличные такси редко ездят по счётчику: договоритесь о цене заранее",
      ],
      links: [
        { name: "Yandex Go", url: "https://taxi.yandex.kz" },
        { name: "inDrive", url: "https://indrive.com" },
      ],
    },
    {
      key: "fare",
      title: "Сколько стоит такси",
      points: [
        "Короткая поездка по центру: около 500–1000 ₸",
        "Через весь город: редко дороже 2500 ₸",
        "Дороже в час пик, в плохую погоду и поздно ночью",
        "Всегда проверяйте цену в приложении",
      ],
      source: { label: "kazakhstantourism.org, 2026", url: "https://www.kazakhstantourism.org/taxis-in-kazakhstan-yandex-go/" },
    },
    {
      key: "food",
      title: "Доставка еды",
      points: ["Рестораны, кафе и продукты с доставкой до двери", "У Wolt и Glovo свои приложения", "Яндекс Еда — внутри приложения Yandex Go"],
      links: [
        { name: "Wolt", url: "https://wolt.com/en/kaz/almaty" },
        { name: "Glovo", url: "https://glovoapp.com" },
        { name: "Яндекс Еда", url: "https://eda.yandex.kz" },
      ],
    },
    {
      key: "money",
      title: "Деньги и оплата",
      points: [
        "Валюта: тенге (₸, KZT)",
        "Visa и Mastercard принимают в большинстве кафе, магазинов и такси",
        "Возьмите немного наличных для рынков и киосков",
        "Kaspi QR — только для местных (нужен счёт в казахстанском банке)",
      ],
    },
    {
      key: "transport",
      title: "Метро и автобусы",
      points: ["Одна линия метро через центр", "Большая сеть автобусных маршрутов по всему городу", "Оплата картой Onay (на станциях метро и в киосках) или в приложении Onay"],
      links: [{ name: "Onay", url: "https://onay.kz" }],
    },
    {
      key: "emergency",
      title: "Экстренные номера",
      points: ["112: любая экстренная ситуация", "101: пожарная служба", "102: полиция", "103: скорая помощь"],
    },
    {
      key: "plugs",
      title: "Розетки",
      points: ["Тип C и F (европейская вилка с двумя круглыми штырьками)", "220 В, 50 Гц", "Для британских, американских или австралийских вилок возьмите переходник"],
      image: "plug",
    },
  ],
};
