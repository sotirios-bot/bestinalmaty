import type { UsefulInfo } from "../types";

/**
 * Homepage "Useful information" for visitors. Short bullet points; facts that
 * rarely change; anything with a price names its source. Check once a year.
 */
export const USEFUL_INFO: UsefulInfo = {
  sections: [
    {
      key: "sim",
      title: "SIM cards",
      points: [
        "Biggest networks: Beeline, Kcell (and its brand Activ), Tele2 / Altel",
        "Buy at the airport arrivals hall, operator shops or malls",
        "Bring your passport: every SIM is registered to one",
        "Or buy an eSIM before your trip",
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
      title: "Taxi apps",
      points: [
        "Yandex Go: fixed price shown before you book",
        "inDrive: you offer a price, drivers accept or counter",
        "Both work around the clock",
        "Street taxis rarely use meters: agree the fare first",
      ],
      links: [
        { name: "Yandex Go", url: "https://taxi.yandex.kz" },
        { name: "inDrive", url: "https://indrive.com" },
      ],
    },
    {
      key: "fare",
      title: "What a taxi ride costs",
      points: [
        "Short ride in the centre: about 500–1,000 ₸",
        "Across town: rarely over 2,500 ₸",
        "More at rush hour, in bad weather and late at night",
        "Always check the price in the app",
      ],
      source: { label: "kazakhstantourism.org, 2026", url: "https://www.kazakhstantourism.org/taxis-in-kazakhstan-yandex-go/" },
    },
    {
      key: "food",
      title: "Food delivery",
      points: ["Restaurants, cafés and groceries to your door", "Wolt and Glovo have their own apps", "Yandex Eats is inside the Yandex Go app"],
      links: [
        { name: "Wolt", url: "https://wolt.com/en/kaz/almaty" },
        { name: "Glovo", url: "https://glovoapp.com" },
        { name: "Yandex Eats", url: "https://eda.yandex.kz" },
      ],
    },
    {
      key: "money",
      title: "Money and payments",
      points: [
        "Currency: tenge (₸, KZT)",
        "Visa and Mastercard work in most cafés, shops and taxis",
        "Carry some cash for markets and kiosks",
        "Kaspi QR is local-only (needs a Kazakh bank account)",
      ],
    },
    {
      key: "transport",
      title: "Metro and buses",
      points: ["One metro line through the centre", "A large bus network across the city", "Pay with an Onay card (metro stations, kiosks) or the Onay app"],
      links: [{ name: "Onay", url: "https://onay.kz" }],
    },
    {
      key: "emergency",
      title: "Emergency numbers",
      points: ["112: any emergency", "101: fire", "102: police", "103: ambulance"],
    },
    {
      key: "plugs",
      title: "Plugs",
      points: ["Type C and F (round two-pin European plug)", "220 V, 50 Hz", "Bring an adapter for UK, US or Australian plugs"],
      image: "plug",
    },
  ],
};
