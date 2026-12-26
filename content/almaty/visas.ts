/**
 * Visa rules for ordinary passports, for the visa checker (/visa). From the
 * Foreign Ministry's table "Visa regime of the Republic of Kazakhstan for
 * foreign citizens" (gov.kz/org/mfa/press/article/details/6764, updated
 * 21 Aug 2026; the English page mislabels Qatar and Libya, the Russian one is
 * right) and the single-entry e-visa list (Embassy in Slovakia, 21 Jan 2026).
 * Notes: China agreement (MFA, 10 Nov 2023), India and Iran (Decree No. 464,
 * July 2022), Ukraine (Embassy in Kyiv, Nov 2026), Pakistan (gov.kz e-visa
 * guide, Nov 2026). Mauritius: the table says visa on arrival but it is also
 * on the e-visa list, so the page says to check first.
 * QazETA: MFA briefing of 2 Dec 2026 and embassy pages, Oct to Nov 2026.
 * Check again every few months: rules change.
 */
export type VisaRegime = "free" | "evisa" | "visa" | "arrival";
export type VisaNote = "cap90" | "cap42" | "china" | "pakistan" | "mauritius";

export const VISA_RULES: Record<string, { r: VisaRegime; days?: number; note?: VisaNote }> = {
  AD: { r: "free", days: 90 }, // Andorra
  AE: { r: "free", days: 30 }, // United Arab Emirates
  AF: { r: "visa" }, // Afghanistan
  AG: { r: "evisa" }, // Antigua and Barbuda
  AL: { r: "free", days: 90 }, // Albania
  AM: { r: "free", days: 90, note: "cap90" }, // Armenia
  AO: { r: "evisa" }, // Angola
  AR: { r: "free", days: 30 }, // Argentina
  AT: { r: "free", days: 30 }, // Austria
  AU: { r: "free", days: 30 }, // Australia
  AW: { r: "evisa" }, // Aruba: on the e-visa list, not in the table
  AZ: { r: "free", days: 90, note: "cap90" }, // Azerbaijan
  BA: { r: "evisa" }, // Bosnia and Herzegovina
  BB: { r: "free", days: 28 }, // Barbados
  BD: { r: "visa" }, // Bangladesh
  BE: { r: "free", days: 30 }, // Belgium
  BF: { r: "evisa" }, // Burkina Faso
  BG: { r: "free", days: 30 }, // Bulgaria
  BH: { r: "free", days: 30 }, // Bahrain
  BI: { r: "evisa" }, // Burundi
  BJ: { r: "evisa" }, // Benin
  BN: { r: "evisa" }, // Brunei
  BO: { r: "evisa" }, // Bolivia
  BR: { r: "free", days: 30 }, // Brazil
  BS: { r: "evisa" }, // Bahamas
  BT: { r: "evisa" }, // Bhutan
  BW: { r: "evisa" }, // Botswana
  BY: { r: "free", days: 90 }, // Belarus
  BZ: { r: "evisa" }, // Belize
  CA: { r: "free", days: 30 }, // Canada
  CD: { r: "visa" }, // DR Congo
  CF: { r: "evisa" }, // Central African Republic
  CG: { r: "evisa" }, // Republic of the Congo
  CH: { r: "free", days: 30 }, // Switzerland
  CI: { r: "evisa" }, // Côte d'Ivoire
  CL: { r: "free", days: 30 }, // Chile
  CM: { r: "evisa" }, // Cameroon
  CN: { r: "free", days: 30, note: "china" }, // China
  CO: { r: "free", days: 30 }, // Colombia
  CR: { r: "evisa" }, // Costa Rica
  CU: { r: "evisa" }, // Cuba
  CV: { r: "visa" }, // Cabo Verde
  CY: { r: "free", days: 30 }, // Cyprus
  CZ: { r: "free", days: 30 }, // Czech Republic
  DE: { r: "free", days: 30 }, // Germany
  DJ: { r: "evisa" }, // Djibouti
  DK: { r: "free", days: 30 }, // Denmark
  DM: { r: "evisa" }, // Dominica
  DO: { r: "free", days: 60 }, // Dominican Republic
  DZ: { r: "evisa" }, // Algeria
  EC: { r: "free", days: 30 }, // Ecuador
  EE: { r: "free", days: 30 }, // Estonia
  EG: { r: "evisa" }, // Egypt
  ER: { r: "evisa" }, // Eritrea
  ES: { r: "free", days: 30 }, // Spain
  ET: { r: "evisa" }, // Ethiopia
  FI: { r: "free", days: 30 }, // Finland
  FJ: { r: "evisa" }, // Fiji
  FM: { r: "evisa" }, // Micronesia
  FO: { r: "evisa" }, // Faroe Islands: on the e-visa list, not in the table
  FR: { r: "free", days: 30 }, // France
  GA: { r: "evisa" }, // Gabon
  GB: { r: "free", days: 30 }, // United Kingdom
  GD: { r: "evisa" }, // Grenada
  GE: { r: "free", days: 90 }, // Georgia
  GH: { r: "visa" }, // Ghana
  GM: { r: "evisa" }, // Gambia
  GN: { r: "evisa" }, // Guinea
  GQ: { r: "visa" }, // Equatorial Guinea
  GR: { r: "free", days: 30 }, // Greece
  GT: { r: "evisa" }, // Guatemala
  GW: { r: "evisa" }, // Guinea-Bissau
  GY: { r: "evisa" }, // Guyana
  HK: { r: "free", days: 14 }, // Hong Kong
  HN: { r: "evisa" }, // Honduras
  HR: { r: "free", days: 30 }, // Croatia
  HT: { r: "evisa" }, // Haiti
  HU: { r: "free", days: 30 }, // Hungary
  ID: { r: "free", days: 30 }, // Indonesia
  IE: { r: "free", days: 30 }, // Ireland
  IL: { r: "free", days: 30 }, // Israel
  IN: { r: "free", days: 14, note: "cap42" }, // India
  IQ: { r: "visa" }, // Iraq
  IR: { r: "free", days: 14, note: "cap42" }, // Iran
  IS: { r: "free", days: 30 }, // Iceland
  IT: { r: "free", days: 30 }, // Italy
  JM: { r: "evisa" }, // Jamaica
  JO: { r: "visa" }, // Jordan
  JP: { r: "free", days: 30 }, // Japan
  KE: { r: "evisa" }, // Kenya
  KG: { r: "free", days: 90 }, // Kyrgyzstan
  KH: { r: "evisa" }, // Cambodia
  KI: { r: "evisa" }, // Kiribati
  KM: { r: "evisa" }, // Comoros
  KN: { r: "free", days: 90 }, // Saint Kitts and Nevis
  KP: { r: "evisa" }, // North Korea
  KR: { r: "free", days: 30 }, // South Korea
  KW: { r: "free", days: 30 }, // Kuwait
  LA: { r: "evisa" }, // Laos
  LB: { r: "evisa" }, // Lebanon
  LC: { r: "evisa" }, // Saint Lucia
  LI: { r: "free", days: 30 }, // Liechtenstein
  LK: { r: "evisa" }, // Sri Lanka
  LR: { r: "evisa" }, // Liberia
  LS: { r: "evisa" }, // Lesotho
  LT: { r: "free", days: 30 }, // Lithuania
  LU: { r: "free", days: 30 }, // Luxembourg
  LV: { r: "free", days: 30 }, // Latvia
  LY: { r: "visa" }, // Libya
  MA: { r: "free", days: 30 }, // Morocco
  MC: { r: "free", days: 30 }, // Monaco
  MD: { r: "free", days: 90 }, // Moldova
  ME: { r: "evisa" }, // Montenegro
  MG: { r: "evisa" }, // Madagascar
  MH: { r: "evisa" }, // Marshall Islands
  MK: { r: "evisa" }, // North Macedonia
  ML: { r: "evisa" }, // Mali
  MM: { r: "evisa" }, // Myanmar
  MN: { r: "free", days: 90 }, // Mongolia
  MO: { r: "free", days: 14 }, // Macao
  MR: { r: "evisa" }, // Mauritania
  MT: { r: "free", days: 30 }, // Malta
  MU: { r: "arrival", note: "mauritius" }, // Mauritius
  MV: { r: "free", days: 30 }, // Maldives
  MW: { r: "evisa" }, // Malawi
  MX: { r: "free", days: 30 }, // Mexico
  MY: { r: "free", days: 30 }, // Malaysia
  MZ: { r: "evisa" }, // Mozambique
  NA: { r: "evisa" }, // Namibia
  NE: { r: "evisa" }, // Niger
  NG: { r: "visa" }, // Nigeria
  NI: { r: "free", days: 30 }, // Nicaragua
  NL: { r: "free", days: 30 }, // Netherlands
  NO: { r: "free", days: 30 }, // Norway
  NP: { r: "evisa" }, // Nepal
  NR: { r: "evisa" }, // Nauru
  NZ: { r: "free", days: 30 }, // New Zealand
  OM: { r: "free", days: 30 }, // Oman
  PA: { r: "evisa" }, // Panama
  PE: { r: "evisa" }, // Peru
  PG: { r: "evisa" }, // Papua New Guinea
  PH: { r: "free", days: 30 }, // Philippines
  PK: { r: "visa", note: "pakistan" }, // Pakistan
  PL: { r: "free", days: 30 }, // Poland
  PT: { r: "free", days: 30 }, // Portugal
  PW: { r: "evisa" }, // Palau
  PY: { r: "evisa" }, // Paraguay
  QA: { r: "free", days: 30 }, // Qatar
  RO: { r: "free", days: 30 }, // Romania
  RS: { r: "free", days: 30 }, // Serbia
  RU: { r: "free", days: 90 }, // Russia
  RW: { r: "evisa" }, // Rwanda
  SA: { r: "free", days: 30 }, // Saudi Arabia
  SB: { r: "visa" }, // Solomon Islands
  SC: { r: "free", days: 30 }, // Seychelles
  SD: { r: "visa" }, // Sudan
  SE: { r: "free", days: 30 }, // Sweden
  SG: { r: "free", days: 30 }, // Singapore
  SI: { r: "free", days: 30 }, // Slovenia
  SK: { r: "free", days: 30 }, // Slovakia
  SL: { r: "evisa" }, // Sierra Leone
  SM: { r: "free", days: 90 }, // San Marino
  SN: { r: "evisa" }, // Senegal
  SO: { r: "visa" }, // Somalia
  SR: { r: "evisa" }, // Suriname
  SS: { r: "visa" }, // South Sudan
  ST: { r: "evisa" }, // São Tomé and Príncipe
  SV: { r: "evisa" }, // El Salvador
  SY: { r: "visa" }, // Syria
  SZ: { r: "evisa" }, // Eswatini
  TD: { r: "evisa" }, // Chad
  TG: { r: "evisa" }, // Togo
  TH: { r: "free", days: 30 }, // Thailand
  TJ: { r: "free", days: 90 }, // Tajikistan
  TL: { r: "visa" }, // Timor-Leste
  TM: { r: "evisa" }, // Turkmenistan
  TN: { r: "evisa" }, // Tunisia
  TO: { r: "evisa" }, // Tonga
  TR: { r: "free", days: 90 }, // Turkey
  TT: { r: "evisa" }, // Trinidad and Tobago
  TV: { r: "evisa" }, // Tuvalu
  TW: { r: "evisa" }, // Taiwan: on the e-visa list, not in the table
  TZ: { r: "evisa" }, // Tanzania
  UA: { r: "free", days: 90, note: "cap90" }, // Ukraine
  UG: { r: "evisa" }, // Uganda
  US: { r: "free", days: 30 }, // United States
  UY: { r: "evisa" }, // Uruguay
  UZ: { r: "free", days: 90 }, // Uzbekistan
  VA: { r: "free", days: 30 }, // Vatican City
  VC: { r: "evisa" }, // Saint Vincent and the Grenadines
  VE: { r: "evisa" }, // Venezuela
  VN: { r: "free", days: 30 }, // Vietnam
  VU: { r: "evisa" }, // Vanuatu
  WS: { r: "evisa" }, // Samoa
  YE: { r: "visa" }, // Yemen
  ZA: { r: "evisa" }, // South Africa
  ZM: { r: "evisa" }, // Zambia
  ZW: { r: "evisa" }, // Zimbabwe
};

/** The official pages the checker links to. */
export const VISA_LINKS = {
  table: "https://www.gov.kz/org/mfa/press/article/details/6764?lang=en",
  evisa: "https://vmp.gov.kz/en/",
  qazeta: "https://qazeta.kz/en",
};

/** Passports most visitors pick, shown as quick buttons. */
export const POPULAR_PASSPORTS = ["US", "GB", "DE", "CN", "IN", "RU", "TR", "AE", "KR", "FR"];
