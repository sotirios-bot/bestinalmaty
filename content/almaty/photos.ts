import type { Photo } from "../types";

/**
 * Free-licensed photos from Wikimedia Commons, saved in public/photos (1280 px).
 * Keyed by spot id, stay-area slug or history milestone. Each photo shows its
 * author and licence, linked to its Commons page, as the licences ask.
 */
export const PHOTOS: Record<string, Photo> = {
  "airport": { src: "/photos/airport.jpg", credit: "Matti Blume", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Airport,_Almaty_(P1180254).jpg" },
  "almaty-museum-of-arts": { src: "/photos/almaty-museum-of-arts.jpg", credit: "Dauren Nabijan", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:The_Museum_of_Arts_in_Almaty.jpg", position: "center 30%" },
  "altyn-emel": { src: "/photos/altyn-emel.jpg", credit: "Arba Travel", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%D0%9F%D0%BE%D1%8E%D1%89%D0%B8%D0%B9_%D0%B1%D0%B0%D1%80%D1%85%D0%B0%D0%BD_%D0%90%D0%BB%D1%82%D1%8B%D0%BD-%D0%AD%D0%BC%D0%B5%D0%BB%D1%8C.jpg" },
  "arbat": { src: "/photos/arbat.jpg", credit: "Алексей Тараканов", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:Arbat,_Almaty_(June_2018).jpg" },
  "big-almaty-lake": { src: "/photos/big-almaty-lake.jpg", credit: "Martin de Lusenet", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Almaty_(2)_(30064026530).jpg" },
  "central-mosque": { src: "/photos/central-mosque.jpg", credit: "Davide Mauro", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Almaty_Central_Mosque_03.jpg", position: "center 30%" },
  "central-museum": { src: "/photos/central-museum.jpg", credit: "Nurken", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Almaty_Central_State_Museum_of_Kazakhstan,_July_2025.jpg" },
  "central-park": { src: "/photos/central-park.jpg", credit: "Gulsana Battakova", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%D0%A6%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D0%BB%D1%8C%D0%BD%D1%8B%D0%B9_%D0%9F%D0%B0%D1%80%D0%BA,_%D0%90%D0%BB%D0%BC%D0%B0%D1%82%D1%8B,_%D0%9A%D0%B0%D0%B7%D0%B0%D1%85%D1%81%D1%82%D0%B0%D0%BD.jpg" },
  "charyn": { src: "/photos/charyn.jpg", credit: "Maria Simonova", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B4_%D1%81%D0%B2%D0%B5%D1%80%D1%85%D1%83_%D0%BD%D0%B0_%D0%B4%D0%BE%D0%BB%D0%B8%D0%BD%D1%83_%D0%A7%D0%B0%D1%80%D1%8B%D0%BD%D1%81%D0%BA%D0%BE%D0%B3%D0%BE_%D0%BA%D0%B0%D0%BD%D1%8C%D0%BE%D0%BD%D0%B0.jpg" },
  "esentai": { src: "/photos/esentai.jpg", credit: "Xcite", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Esentai_Tower_%D0%90%D0%B2%D0%B3%D1%83%D1%81%D1%82_2026_2.jpg" },
  "first-presidents-park": { src: "/photos/first-presidents-park.jpg", credit: "Martin de Lusenet", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Almaty_(1)_(30272926961).jpg" },
  "golden-square": { src: "/photos/golden-square.jpg", credit: "Kalpak Travel", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Panfilov_Street.jpg" },
  "green-bazaar": { src: "/photos/green-bazaar.jpg", credit: "Spacekid", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:%D0%97%D0%B5%D0%BB%D1%91%D0%BD%D1%8B%D0%B9_%D0%B1%D0%B0%D0%B7%D0%B0%D1%80_%D0%B2_%D0%90%D0%BB%D0%BC%D0%B0%D1%82%D1%8B_(%D0%9A%D0%B0%D0%B7%D0%B0%D1%85%D1%81%D1%82%D0%B0%D0%BD).jpg" },
  "history-cathedral": { src: "/photos/history-cathedral.jpg", credit: "Bgag", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Zenkov_Cathedral,_Almaty.jpg" },
  "history-today": { src: "/photos/history-today.jpg", credit: "Kalabaha1969", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D0%9A%D0%BE%D0%BA-%D0%A2%D1%8E%D0%B1%D0%B5_%D1%81_%D0%BC%D0%BD%D0%BE%D0%B3%D0%BE%D1%8D%D1%82%D0%B0%D0%B6%D0%BD%D0%BE%D0%B3%D0%BE_%D0%B7%D0%B4%D0%B0%D0%BD%D0%B8%D1%8F.JPG" },
  "history-verny": { src: "/photos/history-verny.jpg", credit: "AloisNazarov", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%D0%92%D0%B5%D1%80%D0%BD%D0%B5%D0%BD%D1%81%D0%BA%D0%B0%D1%8F_%D0%BA%D1%80%D0%B5%D0%BF%D0%BE%D1%81%D1%82%D1%8C-2.jpg" },
  "issyk": { src: "/photos/issyk.jpg", credit: "Sane4o", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:%D0%98%D1%81%D1%81%D1%8B%D0%BA%D1%81%D0%BA%D0%BE%D0%B5_%D0%BE%D0%B7%D0%B5%D1%80%D0%BE_1.jpg" },
  "kaindy": { src: "/photos/kaindy.jpg", credit: "Katariyakartikey", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Kaindy_lake.jpg" },
  "kasteyev-museum": { src: "/photos/kasteyev-museum.jpg", credit: "Davide Mauro", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Rooms_of_State_Museum_of_Arts,_Almaty_01.jpg" },
  "kok-tobe": { src: "/photos/kok-tobe.jpg", credit: "Marat Rysbekov", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:03_%D0%93%D0%BE%D0%BD%D0%B4%D0%BE%D0%BB%D1%8C%D0%BD%D0%B0%D1%8F_%D0%B4%D0%BE%D1%80%D0%BE%D0%B3%D0%B0_%D0%BD%D0%B0_%D0%B3%D0%BE%D1%80%D1%83_%D0%9A%D0%BE%D0%BA_%D0%A2%D1%8E%D0%B1%D0%B5.jpg" },
  "kok-zhailau": { src: "/photos/kok-zhailau.jpg", credit: "Никита Михайловский", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Kok_Jailau_midway_viewpoint.jpg" },
  "kolsai": { src: "/photos/kolsai.jpg", credit: "Katariyakartikey", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Kolsai_lake.jpg" },
  "medeu": { src: "/photos/medeu.jpg", credit: "Marat Rysbekov", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:10_%D0%A1%D0%BF%D0%BE%D1%80%D1%82%D0%BA%D0%BE%D0%BC%D0%BF%D0%BB%D0%B5%D0%BA%D1%81_%D0%9C%D0%B5%D0%B4%D0%B5%D0%BE.jpg" },
  "opera-theatre": { src: "/photos/opera-theatre.jpg", credit: "Kalpak Travel", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Abai_Theatre.jpg" },
  "panfilov-park": { src: "/photos/panfilov-park.jpg", credit: "Kalpak Travel", license: "CC BY 2.0", source: "https://commons.wikimedia.org/wiki/File:Accession_Cathedral,_Almaty_(1).jpg", position: "center top" },
  "republic-square": { src: "/photos/republic-square.jpg", credit: "Dan Lundberg", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:20141012_Kazakhstan_1381_Almaty_(16070530498).jpg" },
  "samal": { src: "/photos/samal.jpg", credit: "Dauren Nabijan", license: "CC0", source: "https://commons.wikimedia.org/wiki/File:Al-Farabi_Avenue.jpg" },
  "shymbulak": { src: "/photos/shymbulak.jpg", credit: "Kurmanbek", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Shymbulak_mountain_in_February_2024_01.jpg" },
  "tamgaly-tas": { src: "/photos/tamgaly-tas.jpg", credit: "Mheidegger", license: "CC BY-SA 3.0", source: "https://commons.wikimedia.org/wiki/File:Tamgaly-Tas.JPG" },
};
