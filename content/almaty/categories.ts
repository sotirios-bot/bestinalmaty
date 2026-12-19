/**
 * Editorial copy for Almaty's category pages (English). One unique subheader,
 * meta description and five FAQs per category. Wrap the key part of an answer
 * in **double asterisks** to bold it.
 *
 * House rules: general, checkable facts only. No prices, statistics or claims
 * about named businesses; no alcohol; no massage services.
 */
import type { CategoryCopy } from "@/content/types";

export const ALMATY_CATEGORIES: Record<string, CategoryCopy> = {
  hotels: {
    subtitle: "Where to stay in Almaty: hotels in the Golden Square, along Al-Farabi Avenue and near the mountains, curated by locals.",
    metaDescription: "Best hotels in Almaty, curated by locals. Hotels in the Golden Square, on Al-Farabi and near Medeu, with star ratings, distance from downtown and maps.",
    faqs: [
      {
        q: "Which area of Almaty is best to stay in?",
        a: "For a first visit, **the Golden Square and the streets around Republic Square** put you within walking distance of parks, cafés, theatres and Arbat. **Al-Farabi Avenue** suits business trips, and the **foothills towards Medeu** suit travellers who came for the mountains.",
      },
      {
        q: "How far are the hotels from the airport?",
        a: "The airport is in the north-east of the city. Central hotels are **a drive of roughly half an hour, longer at rush hour**, so allow extra time for evening flights.",
      },
      {
        q: "Can I stay near the ski slopes?",
        a: "Yes. There are places to stay **around Medeu and at Shymbulak**, but many visitors stay in the city and go up for the day, because **the gondola from Medeu reaches Shymbulak** and the road is short.",
      },
      {
        q: "How far is each hotel from downtown?",
        a: "Every hotel card shows **the distance from downtown**, measured from the Golden Square, and **its star rating** where the hotel has told us. Tap **Show on map** to open it in Google Maps.",
      },
      {
        q: "I run a hotel. How do I get it listed?",
        a: "Use **Add your business**: it's free, takes a few minutes, and **every listing is checked by our team** before it goes live.",
      },
    ],
  },
  hostels: {
    subtitle: "Budget beds and friendly common rooms: Almaty's hostels near Arbat, the old centre and the train stations, curated by locals.",
    metaDescription: "Best hostels in Almaty, curated by locals. Find budget stays near Arbat, Panfilov Park and the train stations, on a map.",
    faqs: [
      {
        q: "Where are most hostels in Almaty?",
        a: "Most are in the **old centre, around Arbat (Zhibek Zholy), Panfilov Park and the Green Bazaar**, which keeps you close to sights, food and public transport.",
      },
      {
        q: "Are hostels a good base for mountain trips?",
        a: "Yes. **Buses and taxis to Medeu and Shymbulak leave from the centre**, and many hostels have common rooms where you can **find people to share a ride or a hike**.",
      },
      {
        q: "Which hostels are close to the train stations?",
        a: "Almaty has two main stations. **Almaty-2 is closer to the centre**; Almaty-1 is in the north. Use the map to **see what's near the station you're arriving at**.",
      },
      {
        q: "How are hostels chosen for the guide?",
        a: "The list is **curated by locals**, and **every listing is checked by our team** before it goes live. Verified hostels are shown first, then the rest **from A to Z**.",
      },
      {
        q: "Can a hostel owner update the listing?",
        a: "Yes. **Claim the listing for free** to update the description, hours and contact details. Changes are **reviewed before they go live**.",
      },
    ],
  },
  cafes: {
    subtitle: "Coffee, breakfast and long work sessions: Almaty's cafés in the Golden Square, on pedestrian Panfilov Street and beyond, curated by locals.",
    metaDescription: "Best cafés in Almaty, curated by locals. Find coffee shops and breakfast spots by neighbourhood, see opening hours and watch our videos.",
    faqs: [
      {
        q: "Where are the best areas for cafés in Almaty?",
        a: "**The Golden Square and the pedestrian part of Panfilov Street** have the most cafés close together. **Samal and the streets near Al-Farabi** are good for quieter spots.",
      },
      {
        q: "Are cafés in Almaty good for working on a laptop?",
        a: "Many are. **Look for the Wi-Fi and power details on each listing** where the owner has added them, and check our **coworking spaces** for longer sessions.",
      },
      {
        q: "What should I try with my coffee?",
        a: "Look out for **baursak, the fried dough served across Kazakhstan**, and local pastries. Many cafés also serve **tea with milk, the Kazakh way**.",
      },
      {
        q: "How do I know if a café is open now?",
        a: "Listings with opening hours show **an Open now badge in Almaty time**. Hours come from the owner or from our checks, so **call ahead on public holidays**.",
      },
      {
        q: "Who picks the cafés on this list?",
        a: "**People who live in Almaty.** Every café is **checked by our team** before it goes live, and owners can **claim their listing for free** to keep it up to date.",
      },
    ],
  },
  restaurants: {
    subtitle: "From beshbarmak to modern cooking: Almaty's restaurants curated by locals, by neighbourhood, with maps and videos.",
    metaDescription: "Best restaurants in Almaty, curated by locals. Kazakh, Central Asian and international places by neighbourhood, with maps and opening hours.",
    faqs: [
      {
        q: "What Kazakh dishes should I try in Almaty?",
        a: "Start with **beshbarmak (meat with flat noodles), plov, lagman and manty**, with baursak on the side. Many places also serve **dishes from across Central Asia**.",
      },
      {
        q: "Is halal food easy to find?",
        a: "Yes. **Halal food is widely available in Almaty**. If it matters to you, **check the listing or ask the restaurant**.",
      },
      {
        q: "Where are the restaurants with mountain views?",
        a: "Head south. **The road towards the mountains past Remizovka** and the slopes near **Kok-Tobe** have restaurants with views over the city.",
      },
      {
        q: "Do I need to book a table?",
        a: "For **Friday and Saturday evenings and holidays, booking is a good idea**, especially for groups. Use the phone number or website on the listing.",
      },
      {
        q: "Why don't you show reviews?",
        a: "Reviews are easy to fake. Our list is **curated by locals** instead, and **every listing is checked by our team** before it goes live.",
      },
    ],
  },
  malls: {
    subtitle: "Shopping, food courts and indoor fun for winter days: Almaty's malls along Al-Farabi, Dostyk and the main avenues, curated by locals.",
    metaDescription: "Best shopping malls in Almaty, curated by locals. Find malls by neighbourhood with maps and opening hours.",
    faqs: [
      {
        q: "Where are the big malls in Almaty?",
        a: "Most large malls are on **the main avenues: Al-Farabi, Dostyk and Rozybakiev**, and in the newer districts. **Use the map to see which is closest to you.**",
      },
      {
        q: "Are malls a good plan for a cold or rainy day?",
        a: "Yes. Many have **food courts, cinemas and play areas for children**, which makes them **popular with families in winter**.",
      },
      {
        q: "What are typical mall opening hours?",
        a: "Most open **from late morning until late evening, every day**. Check each listing, as **hours can change on public holidays**.",
      },
      {
        q: "How far is each mall from the centre?",
        a: "Every card shows **the distance from downtown** (the Golden Square). Tap **Show on map** to open the mall in Google Maps and **get directions**.",
      },
      {
        q: "Can shops inside a mall be listed?",
        a: "We list **the mall as one place**. Cafés and restaurants inside it can be **listed in their own categories**.",
      },
    ],
  },
  coworking: {
    subtitle: "Desks, meeting rooms and fast Wi-Fi: Almaty's coworking spaces for freelancers and remote teams, curated by locals.",
    metaDescription: "Best coworking spaces in Almaty, curated by locals. Find desks and meeting rooms by neighbourhood, with maps and opening hours.",
    faqs: [
      {
        q: "Where are most coworking spaces in Almaty?",
        a: "You'll find them **in the centre, around the Golden Square, and in the business areas along Al-Farabi Avenue**, close to offices and cafés.",
      },
      {
        q: "Can I buy a day pass?",
        a: "Many spaces offer **day passes as well as monthly memberships**. Check the listing or **contact the space before you go**.",
      },
      {
        q: "Are coworking spaces good for remote workers visiting Almaty?",
        a: "Yes. Almaty is **on Almaty time (UTC+5)**, which suits **calls with both Europe and Asia**. A coworking desk gives you reliable internet and a quiet room for calls.",
      },
      {
        q: "How do I find a space near me?",
        a: "Open a **neighbourhood page** and choose **Coworking** to see the spaces in that area **on the map**, or check the **distance from downtown** on each card.",
      },
      {
        q: "I run a coworking space. How do I join?",
        a: "**Add your business for free.** A verified plan adds a longer description, photos, FAQs and **a profile written for AI assistants**.",
      },
    ],
  },
  nightlife: {
    subtitle: "Live music, karaoke and late-night lounges: where Almaty goes out after dark, curated by locals.",
    metaDescription: "Best nightlife and lounges in Almaty, curated by locals. Live music, karaoke and late-night spots by neighbourhood, with maps.",
    faqs: [
      {
        q: "Where do people go out in Almaty?",
        a: "Evenings centre on **the Golden Square and the streets near Al-Farabi and Dostyk avenues**, with many places **open late at weekends**.",
      },
      {
        q: "What kinds of places are listed here?",
        a: "**Lounges, live music venues, karaoke and late-night spots.** We keep listings to the experience, the music and the atmosphere.",
      },
      {
        q: "How do I get home late at night?",
        a: "**Ride-hailing apps and taxis work around the clock** in Almaty and are the easiest way home after midnight.",
      },
      {
        q: "Is there a dress code?",
        a: "Some places have **a smart-casual dress code or face control** at the door, especially at weekends. **Call ahead if you're not sure.**",
      },
      {
        q: "How are places chosen?",
        a: "The list is **curated by locals**, and **every listing is checked by our team** before it goes live. Verified places are shown first, then the rest **from A to Z**.",
      },
    ],
  },
  mountain: {
    subtitle: "Ski, hike and breathe: Shymbulak, Medeu and the Ile-Alatau mountains above Almaty, curated by locals.",
    metaDescription: "Best mountain and ski spots near Almaty, curated by locals. Shymbulak, Medeu and mountain bases with maps and videos.",
    faqs: [
      {
        q: "How do I get to Shymbulak from Almaty?",
        a: "Go up to **Medeu by bus, taxi or car, then take the gondola to Shymbulak**. The trip from the centre is short, which makes **a day trip easy**.",
      },
      {
        q: "When is the ski season?",
        a: "The season usually runs **from early winter into spring, depending on snow**. Check the resort's own site for **opening dates and lift status**.",
      },
      {
        q: "Can I visit the mountains in summer?",
        a: "Yes. Summer is **hiking season**, and Big Almaty Lake is a popular trip. Parts of the mountains are in **Ile-Alatau National Park, which can charge an entry fee**.",
      },
      {
        q: "What should I know about the altitude and weather?",
        a: "**Weather changes fast in the mountains**, so bring warm layers even in summer. Take it easy at first if you're **not used to the altitude**.",
      },
      {
        q: "Are the mountain listings checked?",
        a: "Yes. **Every listing is reviewed by our team** before it goes live, and the facts are checked against official map data.",
      },
    ],
  },
  spa: {
    subtitle: "Steam, heat and a cold plunge: Almaty's banyas, saunas and spas for unwinding, curated by locals.",
    metaDescription: "Best spas and banyas in Almaty, curated by locals. Find traditional banyas, saunas and day spas by neighbourhood, with maps.",
    faqs: [
      {
        q: "What is a banya?",
        a: "A banya is **a traditional bathhouse with a hot steam room**, often with a cold plunge pool. It's **a long-standing tradition in Almaty**, popular in winter.",
      },
      {
        q: "What should I bring to a banya?",
        a: "**Flip-flops, a towel and plenty of water.** Many places rent towels and **felt hats, which protect your head from the heat**.",
      },
      {
        q: "Are there private banyas for groups?",
        a: "Yes. Many places offer **private rooms by the hour for friends and families**. These often need **booking in advance**, especially at weekends.",
      },
      {
        q: "Do you list massage services?",
        a: "No. **We don't list massage services.** This category covers **banyas, saunas, pools and day spas**.",
      },
      {
        q: "Who chooses the spas on this list?",
        a: "**Locals.** Every place is **checked by our team** before it goes live, and the details come from the owner or **official map data**.",
      },
    ],
  },
  attractions: {
    subtitle: "Kok-Tobe, Panfilov Park, the Green Bazaar and more: Almaty's sights, museums and parks, curated by locals.",
    metaDescription: "Best attractions, museums and parks in Almaty, curated by locals. Kok-Tobe, Panfilov Park, Medeu and more, with maps and videos.",
    faqs: [
      {
        q: "What are the must-see sights in Almaty?",
        a: "Start with **Kok-Tobe for the city views, Panfilov Park and its wooden Ascension Cathedral, and the Green Bazaar**. Add **Medeu** if you have half a day.",
      },
      {
        q: "How do I get up Kok-Tobe?",
        a: "**Take the cable car from the centre, or go up by road.** Go **before sunset** to see the city in daylight and then lit up.",
      },
      {
        q: "Which parks are worth visiting?",
        a: "**Panfilov Park and Central Park** are close to the centre. **First President's Park** in the south-west has wide lawns and mountain views.",
      },
      {
        q: "Are there day trips from Almaty?",
        a: "Yes. **Big Almaty Lake** is in the mountains nearby, and **Charyn Canyon** is a popular full-day trip, best with an early start.",
      },
      {
        q: "How do I plan a day around the sights?",
        a: "Start at a **neighbourhood page**: it shows **every attraction in that area on the map**. Panfilov Park, Arbat and the Green Bazaar are **within walking distance of each other**.",
      },
    ],
  },
};
