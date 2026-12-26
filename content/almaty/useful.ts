import type { UsefulInfo } from "../types";

/**
 * Homepage "Useful information" for visitors: six cards, short points, the
 * part to notice first in **bold**. Facts that rarely change; check once a year.
 * Taxi prices: kazakhstantourism.org/taxis-in-kazakhstan-yandex-go (2026).
 */
export const USEFUL_INFO: UsefulInfo = {
  sections: [
    {
      key: "money",
      emoji: "💳",
      title: "Money and payments",
      points: [
        "Currency: **tenge** (₸, KZT)",
        "**Visa and Mastercard** work in most cafés, shops and taxis",
        "Carry **some cash** for markets and kiosks",
        "**Kaspi QR** is local-only (it needs a Kazakh bank account)",
      ],
    },
    {
      key: "sim",
      emoji: "📱",
      title: "SIM cards",
      points: [
        "Biggest networks: **Beeline, Kcell** (with its brand Activ) **and Tele2 / Altel**",
        "Buy one in the **airport arrivals hall**, at operator shops or in malls",
        "Bring your **passport**: every SIM is registered to one",
        "Or buy an **eSIM** before your trip",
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
      title: "Taxis",
      points: [
        "**Yandex Go** shows a fixed price before you book",
        "On **inDrive** you offer a price, drivers accept or counter",
        "A short ride in the centre is about **500–1,000 ₸**, across town rarely over **2,500 ₸**",
        "Street taxis rarely use meters: **agree the fare first**",
      ],
      links: [
        { name: "Yandex Go", url: "https://taxi.yandex.kz" },
        { name: "inDrive", url: "https://indrive.com" },
      ],
    },
    {
      key: "food",
      emoji: "🛵",
      title: "Food delivery",
      points: ["Restaurants, cafés and groceries **to your door**", "**Wolt** and **Glovo** have their own apps", "**Yandex Eats** is inside the Yandex Go app"],
      links: [
        { name: "Wolt", url: "https://wolt.com/en/kaz/almaty" },
        { name: "Glovo", url: "https://glovoapp.com" },
        { name: "Yandex Eats", url: "https://eda.yandex.kz" },
      ],
    },
    {
      key: "emergency",
      emoji: "🚨",
      title: "Emergency numbers",
      points: ["**112**: any emergency", "**101**: fire", "**102**: police", "**103**: ambulance"],
    },
    {
      key: "plugs",
      emoji: "🔌",
      title: "Plugs",
      points: ["**Type C and F**, the round two-pin European plug", "**220 V**, 50 Hz", "Bring an **adapter** for UK, US or Australian plugs"],
      image: "plug",
    },
  ],
};
