import type { NeighbourhoodSeed } from "../types";

/**
 * Almaty's best-known visitor areas, with approximate centre points (public
 * geography, not business data). `pnpm db:setup` creates them; each area's
 * shape is estimated from the centres, so it is rough and marked "estimated".
 * Edit this list to add, rename or move areas, then run `pnpm db:setup` again.
 */
export const ALMATY_NEIGHBOURHOODS: NeighbourhoodSeed[] = [
  { slug: "golden-square", name: "Golden Square", lng: 76.946, lat: 43.25, note: "The leafy old centre between Abay, Dostyk and Zheltoksan, with theatres, cafés and boutique hotels.", popular: true, tagline: "Where most tourists stay", bestFor: "First-time visitors, walking, cafés and culture" },
  { slug: "republic-square", name: "Republic Square", lng: 76.9455, lat: 43.2385, note: "The main square and the Independence Monument, close to the Abay Opera and Ballet Theatre.", bestFor: "Sightseeing, museums and city landmarks" },
  { slug: "arbat", name: "Arbat (Zhibek Zholy)", lng: 76.944, lat: 43.262, note: "The pedestrian street with street musicians, artists and shops.", popular: true, tagline: "The walking street with music and shops", bestFor: "Strolling, street life, souvenirs" },
  { slug: "panfilov-park", name: "Panfilov Park", lng: 76.956, lat: 43.2585, note: "The park around the wooden Ascension Cathedral and the war memorial.", popular: true, tagline: "The cathedral, the park and old Almaty", bestFor: "History, photos, a calm walk" },
  { slug: "green-bazaar", name: "Green Bazaar", lng: 76.953, lat: 43.266, note: "The city's best-known covered market and the streets around it.", popular: true, tagline: "The famous market: dried fruit, spices, local food", bestFor: "Food lovers, markets, budget shopping" },
  { slug: "central-park", name: "Central Park", lng: 76.969, lat: 43.26, note: "The large city park with a lake, rides and the zoo nearby.", bestFor: "Families, kids, a day outdoors" },
  { slug: "kok-tobe", name: "Kok-Tobe", lng: 76.976, lat: 43.233, note: "The hill with city views, reached by cable car or road.", popular: true, tagline: "City views by cable car", bestFor: "Views, sunsets, families" },
  { slug: "samal", name: "Samal", lng: 76.955, lat: 43.232, note: "Residential microdistricts close to the centre, with malls and offices.", bestFor: "Shopping, business trips, staying near the centre" },
  { slug: "koktem", name: "Koktem", lng: 76.933, lat: 43.229, note: "Quiet residential microdistricts south of Abay Avenue.", bestFor: "Quiet stays, longer visits" },
  { slug: "esentai", name: "Esentai & Al-Farabi", lng: 76.928, lat: 43.219, note: "The business strip along Al-Farabi Avenue with towers, malls and hotels.", popular: true, tagline: "Business district, malls and upscale hotels", bestFor: "Business travel, shopping, upscale dining" },
  { slug: "botanical-garden", name: "Botanical Garden", lng: 76.915, lat: 43.223, note: "The area around the Main Botanical Garden.", bestFor: "Nature walks, families" },
  { slug: "gorny-gigant", name: "Gorny Gigant", lng: 76.955, lat: 43.211, note: "Leafy hillside streets in the south of the city.", bestFor: "Quiet stays, green streets" },
  { slug: "remizovka", name: "Remizovka", lng: 76.969, lat: 43.208, note: "The road towards the mountains, lined with restaurants.", bestFor: "Dinners out on the way to the mountains" },
  { slug: "sairan", name: "Sairan Lake", lng: 76.868, lat: 43.24, note: "The lake and promenade in the west of the city.", bestFor: "Lakeside walks, running, cycling" },
  { slug: "first-presidents-park", name: "First President's Park", lng: 76.884, lat: 43.188, note: "A large park with fountains and mountain views in the south-west.", bestFor: "Parks, fountains, mountain views" },
  { slug: "medeu", name: "Medeu", lng: 77.059, lat: 43.1575, note: "The high-altitude ice rink in the Medeu gorge, and the road up to Shymbulak.", popular: true, tagline: "Mountain ice rink and the gateway to the slopes", bestFor: "Mountains, walks, the gondola to Shymbulak" },
  { slug: "shymbulak", name: "Shymbulak", lng: 77.0806, lat: 43.1283, note: "The ski resort above Medeu, reached by gondola.", popular: true, tagline: "The ski resort above the city", bestFor: "Skiing, hiking, mountain air" },
  { slug: "almaty-1", name: "Almaty-1 Station", lng: 76.95, lat: 43.342, note: "The main long-distance railway station in the north of the city.", bestFor: "Train travellers" },
  { slug: "airport", name: "Airport", lng: 77.04, lat: 43.352, note: "The area around Almaty International Airport.", bestFor: "Early flights and late arrivals" },
];
