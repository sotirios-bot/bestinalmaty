import type { NeighbourhoodSeed } from "../types";

/**
 * Almaty's best-known visitor areas, with approximate centre points (public
 * geography, not business data). `pnpm db:setup` creates them; each area's
 * shape is estimated from the centres, so it is rough and marked "estimated".
 * Edit this list to add, rename or move areas, then run `pnpm db:setup` again.
 */
export const ALMATY_NEIGHBOURHOODS: NeighbourhoodSeed[] = [
  { slug: "golden-square", name: "Golden Square", lng: 76.946, lat: 43.25, note: "The leafy old centre between Abay, Dostyk and Zheltoksan, with theatres, cafés and boutique hotels." },
  { slug: "republic-square", name: "Republic Square", lng: 76.9455, lat: 43.2385, note: "The main square and the Independence Monument, close to the Abay Opera and Ballet Theatre." },
  { slug: "arbat", name: "Arbat (Zhibek Zholy)", lng: 76.944, lat: 43.262, note: "The pedestrian street with street musicians, artists and shops." },
  { slug: "panfilov-park", name: "Panfilov Park", lng: 76.956, lat: 43.2585, note: "The park around the wooden Ascension Cathedral and the war memorial." },
  { slug: "green-bazaar", name: "Green Bazaar", lng: 76.953, lat: 43.266, note: "The city's best-known covered market and the streets around it." },
  { slug: "central-park", name: "Central Park", lng: 76.969, lat: 43.26, note: "The large city park with a lake, rides and the zoo nearby." },
  { slug: "kok-tobe", name: "Kok-Tobe", lng: 76.976, lat: 43.233, note: "The hill with city views, reached by cable car or road." },
  { slug: "samal", name: "Samal", lng: 76.955, lat: 43.232, note: "Residential microdistricts close to the centre, with malls and offices." },
  { slug: "koktem", name: "Koktem", lng: 76.933, lat: 43.229, note: "Quiet residential microdistricts south of Abay Avenue." },
  { slug: "esentai", name: "Esentai & Al-Farabi", lng: 76.928, lat: 43.219, note: "The business strip along Al-Farabi Avenue with towers, malls and hotels." },
  { slug: "botanical-garden", name: "Botanical Garden", lng: 76.915, lat: 43.223, note: "The area around the Main Botanical Garden." },
  { slug: "gorny-gigant", name: "Gorny Gigant", lng: 76.955, lat: 43.211, note: "Leafy hillside streets in the south of the city." },
  { slug: "remizovka", name: "Remizovka", lng: 76.969, lat: 43.208, note: "The road towards the mountains, lined with restaurants." },
  { slug: "sairan", name: "Sairan Lake", lng: 76.868, lat: 43.24, note: "The lake and promenade in the west of the city." },
  { slug: "first-presidents-park", name: "First President's Park", lng: 76.884, lat: 43.188, note: "A large park with fountains and mountain views in the south-west." },
  { slug: "medeu", name: "Medeu", lng: 77.059, lat: 43.1575, note: "The high-altitude ice rink in the Medeu gorge, and the road up to Shymbulak." },
  { slug: "shymbulak", name: "Shymbulak", lng: 77.0806, lat: 43.1283, note: "The ski resort above Medeu, reached by gondola." },
  { slug: "almaty-1", name: "Almaty-1 Station", lng: 76.95, lat: 43.342, note: "The main long-distance railway station in the north of the city." },
  { slug: "airport", name: "Airport", lng: 77.04, lat: 43.352, note: "The area around Almaty International Airport." },
];
