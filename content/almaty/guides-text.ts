import type { GuidesText } from "../types";

/**
 * English text for the trip-planning guides. Facts come from the sources
 * listed in guides.ts (sights) or in each section's `sources`. Distances
 * between sights are worked out from the official coordinates (straight
 * line). No prices, no opening hours that change by season unless sourced.
 */
export const GUIDES_EN: GuidesText = {
  spots: {
    // ── In the city ──
    "panfilov-park": {
      name: "Panfilov Park and Ascension Cathedral",
      short: "Ascension Cathedral",
      summary: "A leafy park in the centre around the wooden Ascension Cathedral, built in the early 20th century and one of the tallest wooden buildings in the world.",
      points: [
        "The cathedral survived a strong earthquake; inside are painted walls and icons",
        "The park is also a WWII memorial, with an eternal flame",
        "About 1 km from Arbat and 800 m from the Green Bazaar",
      ],
    },
    "green-bazaar": {
      name: "Green Bazaar",
      summary: "The city's best-known market and the easiest way to taste Kazakhstan: Almaty apples, dried fruit and nuts, honey, cheeses, kurt, kazy and sweets.",
      points: [
        "Sellers are happy to let you taste before you buy",
        "Best in autumn, when the stalls fill with the new harvest",
        "Kurt is a dried, salty cheese snack; kazy is horse-meat sausage",
        "Bring some cash for the smaller stalls",
      ],
    },
    arbat: {
      name: "Arbat (Zhibek Zholy)",
      summary: "A lively pedestrian street in the centre, with artists selling paintings, street musicians, small cafés and souvenir shops.",
      points: ["Good for an evening walk and photos", "Benches and trees along the way", "About 1 km from Panfilov Park"],
    },
    "kok-tobe": {
      name: "Kok-Tobe",
      summary: "A hill above the city, with the best-known view of Almaty and the mountains. A cable car takes you up over the rooftops.",
      points: [
        "The cable car starts at 104B Dostyk Avenue, on Abay Square, just south of the Palace of the Republic",
        "At the top, at about 1,100 m: viewing platforms, cafés, rides and walking paths",
        "Most popular at sunset, when the city lights come on",
        "You can also go up by road",
      ],
    },
    "republic-square": {
      name: "Republic Square and the Independence Monument",
      short: "Republic Square",
      summary: "The main square, with the Independence Monument: a column topped by the Golden Man, with ten reliefs at its base telling the story of Kazakhstan.",
      points: ["The reliefs run from the ancient nomads and the Kazakh Khanate to the 20th century and independence", "The Central State Museum is 500 m away"],
    },
    "central-museum": {
      name: "Central State Museum of Kazakhstan",
      short: "Central Museum",
      summary: "One of the country's largest museums, from archaeology and the nomadic civilisations to independent Kazakhstan.",
      points: ["Ethnography halls with costumes, weapons and everyday objects", "Modern exhibition halls with multimedia", "500 m from Republic Square"],
    },
    "kasteyev-museum": {
      name: "Kasteyev State Museum of Arts",
      short: "Kasteyev Museum",
      summary: "One of Kazakhstan's largest art museums, named after the painter Abylkhan Kasteyev: Kazakh, Soviet and world art.",
      points: ["Painting, graphics, sculpture and decorative art", "Temporary exhibitions, workshops and lectures"],
    },
    "almaty-museum-of-arts": {
      name: "Almaty Museum of Arts",
      summary: "Central Asia's first private museum of contemporary art, opened on 12 September 2025 at 28 Al-Farabi Avenue.",
      points: [
        "About 700 works by artists from Kazakhstan and neighbouring countries, from Nurlan Smagulov's collection",
        "Also works by Richard Serra, Anselm Kiefer, Bill Viola and Yayoi Kusama",
        "A 12-metre sculpture by Jaume Plensa stands at the crossroads outside",
        "The building is by the British architects Chapman Taylor",
      ],
    },
    "opera-theatre": {
      name: "Abay Opera and Ballet Theatre",
      short: "Opera Theatre",
      summary: "The city's main stage for opera and ballet: classics of the world repertoire and works by Kazakh composers.",
      points: ["Named after the poet Abai Kunanbayuly", "In Golden Square, the old centre"],
    },
    "central-mosque": {
      name: "Central Mosque",
      summary: "The city's largest mosque, with tall domes and minarets in the traditional Islamic style.",
      points: ["Lectures, religious events and tours for visitors", "Dress modestly: shoulders and knees covered", "250 m from the Green Bazaar"],
    },
    "central-park": {
      name: "Central Park",
      summary: "A big park in the centre for walks and family days out, with playgrounds, rides and carousels.",
      points: ["In winter: skating and sledging on the main paths", "Festivals, concerts and sports events through the year", "The zoo is 900 m away"],
    },
    "first-presidents-park": {
      name: "First President's Park",
      summary: "A large park at the foot of the mountains in the south-west of the city, with fountains, flower beds and mountain views.",
      points: ["Prettiest in spring and summer, when the flower beds bloom and the fountains run", "Popular with families, photographers and runners"],
    },

    // ── In the mountains ──
    medeu: {
      name: "Medeu",
      summary: "The famous high-mountain ice rink, at 1,691 m in a gorge about 15 km from the city. The rink is closed for a two-year rebuild and is due to reopen for the 2027–28 winter.",
      points: [
        "Until then, come for the mountain air and the views",
        "The gondola to Shymbulak starts here: check the resort's site for opening times",
        "City bus 12 runs to Medeu: look up the stop in 2GIS",
        "Shymbulak's base is 3.9 km further up the gorge",
      ],
      facts: [
        { label: "Altitude", value: "1,691 m" },
        { label: "Ice rink", value: "Closed for rebuilding until the 2027–28 winter" },
      ],
    },
    shymbulak: {
      name: "Shymbulak",
      summary: "Kazakhstan's main ski resort, above Medeu. In summer the lifts take you above 3,000 m for views of the peaks and alpine meadows.",
      points: [
        "A gondola has run up from Medeu since 2010",
        "Slopes for beginners and experienced skiers and snowboarders",
        "Season dates change each year: check the resort's site before you go",
        "In summer: hiking, cycling and cafés with terraces",
      ],
      facts: [
        { label: "Base", value: "2,260 m" },
        { label: "Top", value: "About 3,200 m, at Talgar Pass" },
      ],
    },
    "kok-zhailau": {
      name: "Kok-Zhailau",
      summary: "A high mountain plateau with wide green meadows and views over the ranges and the city, reached on foot by popular hiking trails.",
      points: ["The trails suit both experienced hikers and easy walkers", "Gorges, springs and viewpoints on the way", "Check the weather before you go: it changes fast in the mountains"],
    },

    // ── Day trips ──
    "big-almaty-lake": {
      name: "Big Almaty Lake",
      summary: "A turquoise lake at about 2,500 m, in forest and alpine meadows in Ile-Alatau National Park. It supplies the city's drinking water and is strictly protected.",
      points: [
        "The closest of the day trips: about 14 km up the Big Almaty gorge from the edge of the mountains",
        "Pay the national park fee at the checkpoint, and keep the receipt",
      ],
      facts: [
        { label: "Altitude", value: "About 2,500 m" },
        { label: "Ice", value: "Usually frozen from October to May or early June" },
        { label: "Water in summer", value: "About 10–12 °C" },
      ],
    },
    charyn: {
      name: "Charyn Canyon",
      summary: "A 154 km canyon on the Charyn River, often compared to the Grand Canyon, with walls 150–300 m high. The best-known part is the Valley of Castles, with towers of red rock carved by wind and water.",
      points: [
        "Driving down to the canyon floor needs an off-road vehicle",
        "Walking trails and photo tours",
        "In Charyn National Park: pay the park fee at the checkpoint",
      ],
      facts: [
        { label: "Distance", value: "About 200 km east, about 3 hours by road" },
        { label: "Valley of Castles", value: "About 2 km long, 20–80 m wide" },
        { label: "Best time", value: "Spring or autumn: summer is very hot" },
      ],
    },
    kolsai: {
      name: "Kolsai Lakes",
      summary: "Three mountain lakes in a forested gorge, linked by streams and surrounded by spruce, fir and birch.",
      points: [
        "You can drive to the lower lake. The middle lake is about a 6 km hike further, and the upper lake 4 km beyond that",
        "The upper lake is in the border zone with Kyrgyzstan and may need a permit",
        "Entrance and ecological fees apply; Kaindy is paid for separately",
        "A typical tour takes two days with Kaindy Lake, staying in Saty. On one-day tours you spend most of the time on the road",
      ],
      facts: [
        { label: "Distance", value: "About 300 km, about 5 hours by road" },
        { label: "Base", value: "Saty village, about 12 km from the lakes" },
        { label: "Altitude", value: "1,818, 2,252 and 2,850 m" },
      ],
    },
    kaindy: {
      name: "Kaindy Lake",
      summary: "A lake formed when the 1911 earthquake set off a landslide that dammed the gorge (some sources say 1910 or 1912). The trunks of the drowned spruce forest still rise out of the clear water.",
      points: [
        "From Saty the track is rough: you need an off-road vehicle, and the last part is on foot",
        "12 km east of the Kolsai Lakes, so the two are often visited together",
        "In the national park: pay the ecological fee",
      ],
      facts: [
        { label: "Distance", value: "About 288 km by road, near Saty" },
        { label: "Altitude", value: "About 2,000 m" },
        { label: "Water", value: "No warmer than 6 °C" },
      ],
    },
    issyk: {
      name: "Issyk Lake",
      summary: "A mountain lake in a gorge of the Trans-Ili Alatau, formed 8,000–10,000 years ago when a huge rockfall dammed the valley.",
      points: ["Walks and photos in summer, snowy peaks in the cold months"],
      facts: [
        { label: "Distance", value: "About 60 km to the town of Esik, then up the gorge" },
        { label: "Altitude", value: "About 1,800 m" },
      ],
    },
    "tamgaly-tas": {
      name: "Tamgaly-Tas",
      summary: "Rock carvings on the cliffs of the Ili River, including images of gods, Buddhist inscriptions and Turkic runic inscriptions from the 8th–9th centuries.",
      points: [
        "In the western section of Altyn-Emel National Park",
        "Not the same place as Tanbaly, the UNESCO petroglyph site near Karabastau village",
      ],
      facts: [{ label: "Distance", value: "About 120 km north" }],
    },
    "altyn-emel": {
      name: "Altyn-Emel National Park",
      short: "Singing Dune (Altyn-Emel)",
      summary: "A large national park of mountains, steppe and desert. Best known for the Singing Dune, which hums when the sand moves, and the Aktau ('White Mountains'), layered in white, pink, yellow and orange.",
      points: [
        "The park has two sections and you can't travel between them. The Singing Dune and Aktau are in the eastern one, reached from Basshi",
        "You need an off-road vehicle. A tour is easiest: the price usually includes the park fee, a guide and meals",
        "Part of the UNESCO World Heritage site Cold Winter Deserts of Turan (2023)",
      ],
      facts: [
        { label: "Distance", value: "About 250 km to Basshi, the park village: about 3.5 hours by road" },
        { label: "Singing Dune", value: "About 150 m high, up to 3 km long" },
      ],
    },
  },

  thingsToDo: {
    title: "Things to do in Almaty",
    metaTitle: "Things to do in Almaty: sights and day trips",
    metaDescription: "Almaty's top sights: the wooden cathedral, the Green Bazaar, Kok-Tobe, Medeu, Shymbulak and day trips to Charyn and Kolsai, with directions for each.",
    lead: "The sights most visitors come for, in the city and in the mountains just above it. Each has directions in Google Maps and 2GIS, and the facts come from the city's official tourism site.",
    groups: { city: "In the city", mountains: "In the mountains", trip: "Day trips" },
  },

  dayTrips: {
    title: "Day trips from Almaty",
    metaTitle: "Day trips from Almaty: Charyn, Kolsai and more",
    metaDescription: "Charyn Canyon, the Kolsai and Kaindy lakes, Big Almaty Lake, Issyk, Tamgaly-Tas and Altyn-Emel: distances, what to know, directions and tours.",
    lead: "Canyons, mountain lakes and desert dunes within a few hours of the city. For each trip: how far it is, what to know, directions, and links to compare tours on the big booking sites.",
    howTitle: "How to go",
    howPoints: [
      "Most visitors join a group or private tour, which includes transport",
      "Or hire a driver for the day, or rent a car",
      "Start early: the longer trips mean a full day on the road",
      "Most trips are in national parks: pay the fee at the park checkpoint and keep the receipt until you leave",
      "Mobile signal is weak in the mountains: download offline maps first",
    ],
  },

  firstTime: {
    title: "Almaty for first-time visitors",
    metaTitle: "Almaty for first-time visitors: what to know",
    metaDescription: "Visas, the airport, money, SIM cards, apps, language, safety and the best time to visit Almaty: the short guide for your first trip.",
    lead: "What to know before your first trip: entry rules, getting in from the airport, money, phones and apps, a few words of the language, and when to come.",
    sections: [
      {
        id: "visas",
        title: "Visas and entry",
        lead: "Many nationalities can visit without a visa. Check your passport in the Foreign Ministry's table before you book.",
        points: [
          "UK, US, EU and many other passports: up to 30 days per visit, and no more than 90 days in any 180",
          "China: up to 30 days per visit and 90 in any 180, under the agreement in force since November 2023",
          "Russia: up to 90 days in any 180. Türkiye: up to 90 days. India: up to 14 days per visit and 42 in any 180",
          "New: QazETA, a free online travel permit for visa-free visitors, valid for 180 days and several trips. Almaty airport joins on 1 January 2027 and it becomes required on 1 July 2027",
          "Apply for QazETA in its app or at qazeta.kz at least 72 hours before you travel. Children under 16 and people over 65 are among those who don't need one",
          "If your passport needs a visa, ask a Kazakh embassy or consulate. Single-entry e-visas are issued online, with an electronic invitation",
          "Staying up to 30 days? You don't register with the police: your hotel or host tells the migration service within 3 working days. In a private flat, check that the owner has done it",
        ],
      },
      {
        id: "arrival",
        title: "Arriving at the airport",
        points: [
          "International flights use Terminal 2, open since June 2024. Domestic flights use Terminal 1, modernised in 2026",
          "To the centre: about 40 minutes by city bus, or 20–30 minutes by taxi, depending on traffic",
          "Book a taxi in an app, so you know the price before you go",
          "You can buy a SIM card in the arrivals hall: bring your passport",
        ],
      },
      {
        id: "money",
        title: "Money and tipping",
        points: [
          "The currency is the tenge (₸, KZT)",
          "Visa and Mastercard work in most cafés, shops and taxis. Carry some cash for markets and kiosks",
          "Paying by Kaspi QR needs a Kazakh bank account",
          "A service charge (often 10%) is legal only if the menu says so, and a waiter can't demand a tip",
        ],
      },
      {
        id: "phone",
        title: "Phone, internet and apps",
        points: [
          "SIM cards: Beeline, Kcell (and its brand Activ) and Tele2 / Altel. Buy one at the airport, an operator shop or a mall, with your passport, or get an eSIM before you travel",
          "2GIS: the local map app, with bus routes and stops. The city itself points bus riders to it",
          "Yandex Go or inDrive for taxis",
          "Onay for bus and metro fares",
          "Google Maps works too, and every place on this site has directions in both",
        ],
      },
      {
        id: "safety",
        title: "Safety and emergencies",
        points: [
          "112: any emergency",
          "101: fire. 102: police. 103: ambulance",
          "In the mountains the weather changes fast: take warm layers and water, even on a hot day in the city",
        ],
      },
      {
        id: "time",
        title: "Time, plugs and holidays",
        points: [
          "Time zone: UTC+5, the same in the whole country since 1 March 2024",
          "Plugs: type C and F (round two-pin), 220 V, 50 Hz",
          "Public holidays: 1–2 January, 8 March, 15 March, Nauryz (21–23 March), 1, 7 and 9 May, 6 July, 25 October and 16 December. When one falls on a weekend, the next working day is off",
          "Also days off: 7 January (Orthodox Christmas) and the first day of Kurban Ait, which moves each year",
        ],
      },
    ],
    when: {
      title: "When to visit",
      lead: "Almaty has four clear seasons. Late spring and early autumn are the easiest times to visit; winter is for skiing.",
      seasons: [
        {
          id: "spring",
          name: "Spring",
          months: "March to May",
          points: [
            "Warming fast: highs from about 9 °C in March to 23 °C in May",
            "April and May are the wettest months",
            "A good time for Charyn Canyon, before the summer heat",
            "Big Almaty Lake stays icy until May or early June",
          ],
        },
        {
          id: "summer",
          name: "Summer",
          months: "June to August",
          points: [
            "Hot and mostly dry in the city: highs of 28–31 °C",
            "Big Almaty Lake is free of ice",
            "Charyn Canyon gets very hot: start early in the day",
          ],
        },
        {
          id: "autumn",
          name: "Autumn",
          months: "September to November",
          points: [
            "September is warm, with highs around 26 °C and the least rain of the year",
            "A good time for Charyn Canyon",
            "Big Almaty Lake starts to freeze in October",
            "Cold by November: highs around 7 °C",
          ],
        },
        {
          id: "winter",
          name: "Winter",
          months: "December to February",
          points: [
            "Days around 0 °C, nights around −10 °C",
            "Skiing at Shymbulak: the season has started between mid-November and late December in recent years, and runs into spring",
            "The Medeu ice rink is closed for rebuilding until the 2027–28 winter",
            "Smog can build up over the city on still, cold days",
          ],
        },
      ],
      climateTitle: "Average weather by month",
      climateNote: "Long-term averages for the city, rounded to whole degrees. It is several degrees cooler in the mountains.",
      month: "Month",
      high: "High (°C)",
      low: "Low (°C)",
      rain: "Rain and snow (mm)",
    },
    phrases: {
      title: "A few words to know",
      lead: "Kazakh is the state language and Russian is widely spoken. English is common in hotels and newer cafés, less so in shops and taxis. A few words go a long way.",
      meaning: "English",
      kazakh: "Kazakh",
      russian: "Russian",
      meanings: ["Hello", "Thank you", "Yes / No", "Excuse me", "How much is it?", "Where is …?", "I don't understand", "Goodbye"],
    },
  },

  whereToStay: {
    title: "Where to stay in Almaty",
    metaTitle: "Where to stay in Almaty: the best areas",
    metaDescription: "The best areas to stay in Almaty, on one map with landmarks, hotels and metro lines: Golden Square, Arbat, Panfilov Park, Al-Farabi, Samal, Medeu and the airport.",
    lead: "Most visitors stay in the centre, close to the sights, cafés and metro. Switch the map layers on and off to see each area with its landmarks, hotels and transport.",
    mapTitle: "Map of Almaty",
    areasTitle: "The areas",
    areas: {
      "golden-square": {
        comment: "The leafy old centre: walk to the opera, parks, museums and cafés.",
        pros: ["Walk to most sights", "Lots of cafés and restaurants", "Green streets, nice for walking"],
        cons: ["Busy traffic at rush hour", "Can be noisy on the main avenues"],
      },
      arbat: {
        comment: "On the pedestrian street, with street music and shops on your doorstep.",
        pros: ["Lively in the evenings", "Close to the Green Bazaar and Panfilov Park", "Metro on Zhibek Zholy Street"],
        cons: ["Crowded at weekends", "Street music in the evening"],
      },
      "panfilov-park": {
        comment: "Next to the park and the wooden cathedral, in old Almaty.",
        pros: ["Quiet park on your doorstep", "Walk to Arbat, the Green Bazaar and Central Park"],
        cons: ["Fewer big hotels", "Fewer late-night options"],
      },
      esentai: {
        comment: "The business strip on Al-Farabi Avenue: towers, malls and upscale hotels.",
        pros: ["Big international hotels", "Malls and restaurants", "On the way to the mountains"],
        cons: ["You'll need a taxi for the old centre", "Wide, busy avenues, less nice for walking"],
      },
      samal: {
        comment: "Residential blocks close to the centre, with malls and offices.",
        pros: ["Close to the centre and Kok-Tobe", "Malls and supermarkets nearby"],
        cons: ["Few sights in the area itself", "Mostly residential"],
      },
      medeu: {
        comment: "In the mountains by the ice rink, on the road to Shymbulak.",
        pros: ["Mountain air and views", "Close to the slopes and hiking trails"],
        cons: ["You'll need a car or taxi to reach the city", "Colder than the city, especially at night"],
      },
      airport: {
        comment: "Next to the airport, for early flights and late arrivals.",
        pros: ["A short ride to the terminal"],
        cons: ["Far from the sights", "Little to do nearby"],
      },
    },
  },

  gettingAround: {
    title: "Getting around Almaty",
    metaTitle: "Getting around Almaty: metro, buses, taxis",
    metaDescription: "How to get around Almaty: the metro, buses and the Onay card, taxi apps, cable cars to Kok-Tobe and Shymbulak, the airport and trains.",
    lead: "The metro, buses and taxi apps cover the city, and cable cars go up into the hills. Here is how each works, and how to get from the airport.",
    sections: [
      {
        id: "metro",
        title: "Metro",
        lead: "One line with 12 stations, 15.4 km long, from Raiymbek Batyr to Kalkaman.",
        points: [
          "Open every day from 06:20 to midnight",
          "Pay with an Onay card, a contactless bank card, a smart card or a token",
        ],
      },
      {
        id: "buses",
        title: "Buses and the Onay card",
        lead: "About 150 bus routes cover the city.",
        points: [
          "No cash on board: pay with an Onay transport card, by text message or in the app",
          "Buy an Onay card at an Onay office or service point, or at kiosks and supermarkets",
          "Find routes and stops in 2GIS",
          "Bus 12 goes up to Medeu",
        ],
      },
      {
        id: "taxis",
        title: "Taxis",
        points: [
          "Yandex Go shows a fixed price before you book. On inDrive you offer a price and drivers accept or counter",
          "Both work around the clock",
          "Street taxis rarely use meters: agree the fare first",
          "From the airport to the centre: 20–30 minutes, depending on traffic",
        ],
      },
      {
        id: "cable-cars",
        title: "Cable cars",
        points: [
          "Kok-Tobe: the cable car starts at 104B Dostyk Avenue, on Abay Square, and goes up to the park on the hilltop",
          "Medeu to Shymbulak: a gondola has run since 2010, up to the resort's base at 2,260 m. More lifts go on to Talgar Pass, at about 3,200 m",
          "Check opening times on the resort's site before you go",
        ],
      },
      {
        id: "airport",
        title: "To and from the airport",
        points: [
          "International flights use Terminal 2. Domestic flights use Terminal 1",
          "City buses go to the centre in about 40 minutes: find the route in 2GIS",
          "A taxi takes 20–30 minutes, depending on traffic",
          "There is no metro to the airport yet: a second line is planned, with no start date",
        ],
      },
      {
        id: "trains",
        title: "Trains",
        points: [
          "Two main stations: Almaty-1 on Seifullin Avenue and Almaty-2 on Abylai Khan Avenue",
          "Almaty-1 reopened in December 2026 after a large-scale rebuild",
          "Long-distance trains run, for example, to Astana",
          "Buy tickets on bilet.railways.kz, the official site, or at station ticket offices",
        ],
      },
    ],
  },
};
