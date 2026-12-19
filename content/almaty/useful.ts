import type { UsefulInfo } from "../types";

/**
 * Homepage "Useful information" for visitors. Keep it to facts that rarely
 * change; anything with a price names its source. Check once a year.
 */
export const USEFUL_INFO: UsefulInfo = {
  sections: [
    {
      key: "sim",
      title: "SIM cards",
      text: "The big mobile networks are Beeline, Kcell (with its brand Activ) and Tele2 / Altel. You can buy a SIM at their counters in the airport arrivals hall, in their shops and in most malls. Bring your passport: every SIM is registered to one. Many travellers also use an eSIM bought before the trip.",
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
      text: "Ride-hailing apps are the easiest way to get around and work around the clock. Yandex Go shows a fixed price before you book; with inDrive you offer a price and drivers accept or counter. Street taxis rarely use meters, so agree the fare first.",
      links: [
        { name: "Yandex Go", url: "https://taxi.yandex.kz" },
        { name: "inDrive", url: "https://indrive.com" },
      ],
    },
    {
      key: "fare",
      title: "What a taxi ride costs",
      text: "A short ride in the centre is often around 500 to 1,000 ₸, and a cross-town ride rarely goes over 2,500 ₸. Prices rise at rush hour, in bad weather and late at night, so check the price in the app before you book.",
      source: { label: "kazakhstantourism.org, 2026", url: "https://www.kazakhstantourism.org/taxis-in-kazakhstan-yandex-go/" },
    },
    {
      key: "food",
      title: "Food delivery",
      text: "Restaurants, cafés and grocery shops deliver through the big apps. Yandex Eats is inside the Yandex Go app.",
      links: [
        { name: "Wolt", url: "https://wolt.com/en/kaz/almaty" },
        { name: "Glovo", url: "https://glovoapp.com" },
        { name: "Yandex Eats", url: "https://eda.yandex.kz" },
      ],
    },
    {
      key: "money",
      title: "Money and payments",
      text: "The currency is the tenge (₸, KZT). Visa and Mastercard work in most cafés, shops and taxis; carry some cash for markets and small kiosks. Locals pay with Kaspi QR, which needs a Kazakh bank account.",
    },
    {
      key: "transport",
      title: "Metro and buses",
      text: "Almaty has one metro line through the centre and a large bus network. Fares are paid with an Onay transport card, sold at metro stations and kiosks, or through the Onay app.",
      links: [{ name: "Onay", url: "https://onay.kz" }],
    },
    {
      key: "emergency",
      title: "Emergency numbers",
      text: "112 for any emergency. You can also call 101 for fire, 102 for police and 103 for an ambulance.",
    },
    {
      key: "practical",
      title: "Plugs and time",
      text: "Sockets are type C and F (the round two-pin European plug), 220 V. Almaty is on UTC+5 all year, with no daylight saving.",
    },
  ],
};
