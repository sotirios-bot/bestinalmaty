/**
 * The phrasebook (/phrases). Russian is what most people speak in Almaty, so
 * it comes first on the English and Chinese pages; Kazakh, the state
 * language, is given where the phrase is short and common. The Russian page
 * shows the Kazakh phrases only. Latin spellings are simple guides to the
 * sound, not a formal transliteration. To be checked by native speakers
 * (docs/OPEN_ITEMS.md).
 */
export interface Phrase {
  ru: string;
  ruLatin: string;
  kk?: string;
  kkLatin?: string;
  /** The meaning, on the English and Chinese pages. On the Russian page, the Russian phrase is the meaning. */
  en: string;
  zh: string;
}

export type PhraseGroup = "basics" | "around" | "food" | "help";

export const PHRASEBOOK: { key: PhraseGroup; emoji: string; phrases: Phrase[] }[] = [
  {
    key: "basics",
    emoji: "👋",
    phrases: [
      { en: "Hello", zh: "您好", ru: "Здравствуйте", ruLatin: "Zdravstvuyte", kk: "Сәлеметсіз бе", kkLatin: "Salemetsiz be" },
      { en: "Hi", zh: "你好", ru: "Привет", ruLatin: "Privet", kk: "Сәлем", kkLatin: "Salem" },
      { en: "Thank you", zh: "谢谢", ru: "Спасибо", ruLatin: "Spasibo", kk: "Рақмет", kkLatin: "Rakhmet" },
      { en: "Please", zh: "请", ru: "Пожалуйста", ruLatin: "Pozhaluysta" },
      { en: "Yes / No", zh: "是 / 不是", ru: "Да / Нет", ruLatin: "Da / Net", kk: "Иә / Жоқ", kkLatin: "Iya / Zhok" },
      { en: "Excuse me / Sorry", zh: "打扰一下 / 对不起", ru: "Извините", ruLatin: "Izvinite", kk: "Кешіріңіз", kkLatin: "Keshiriniz" },
      { en: "Goodbye", zh: "再见", ru: "До свидания", ruLatin: "Do svidaniya", kk: "Сау болыңыз", kkLatin: "Sau bolynyz" },
      { en: "I don't understand", zh: "我听不懂", ru: "Я не понимаю", ruLatin: "Ya ne ponimayu", kk: "Түсінбеймін", kkLatin: "Tusinbeimin" },
      { en: "Do you speak English?", zh: "您会说英语吗？", ru: "Вы говорите по-английски?", ruLatin: "Vy govorite po-angliyski?", kk: "Ағылшынша сөйлейсіз бе?", kkLatin: "Agylshynsha soileisiz be?" },
      { en: "My name is …", zh: "我叫……", ru: "Меня зовут …", ruLatin: "Menya zovut …", kk: "Менің атым …", kkLatin: "Menin atym …" },
    ],
  },
  {
    key: "around",
    emoji: "🚕",
    phrases: [
      { en: "Where is …?", zh: "……在哪里？", ru: "Где …?", ruLatin: "Gde …?", kk: "… қайда?", kkLatin: "… kaida?" },
      { en: "Where is the metro?", zh: "地铁站在哪里？", ru: "Где метро?", ruLatin: "Gde metro?", kk: "Метро қайда?", kkLatin: "Metro kaida?" },
      { en: "Please take me to this address", zh: "请送我去这个地址", ru: "Отвезите меня по этому адресу, пожалуйста", ruLatin: "Otvezite menya po etomu adresu, pozhaluysta" },
      { en: "Stop here, please", zh: "请在这里停车", ru: "Остановите здесь, пожалуйста", ruLatin: "Ostanovite zdes, pozhaluysta" },
      { en: "Left / Right / Straight on", zh: "左转 / 右转 / 直走", ru: "Налево / Направо / Прямо", ruLatin: "Nalevo / Napravo / Pryamo", kk: "Солға / Оңға / Тура", kkLatin: "Solga / Onga / Tura" },
      { en: "Is it far?", zh: "远吗？", ru: "Это далеко?", ruLatin: "Eto daleko?", kk: "Алыс па?", kkLatin: "Alys pa?" },
      { en: "Airport", zh: "机场", ru: "Аэропорт", ruLatin: "Aeroport", kk: "Әуежай", kkLatin: "Auezhai" },
      { en: "Train station", zh: "火车站", ru: "Вокзал", ruLatin: "Vokzal" },
    ],
  },
  {
    key: "food",
    emoji: "🍽️",
    phrases: [
      { en: "How much is it?", zh: "多少钱？", ru: "Сколько стоит?", ruLatin: "Skolko stoit?", kk: "Қанша тұрады?", kkLatin: "Kansha turady?" },
      { en: "Too expensive", zh: "太贵了", ru: "Слишком дорого", ruLatin: "Slishkom dorogo", kk: "Тым қымбат", kkLatin: "Tym kymbat" },
      { en: "Can I pay by card?", zh: "可以刷卡吗？", ru: "Можно оплатить картой?", ruLatin: "Mozhno oplatit kartoy?" },
      { en: "The bill, please", zh: "请结账", ru: "Счёт, пожалуйста", ruLatin: "Schyot, pozhaluysta" },
      { en: "Water", zh: "水", ru: "Вода", ruLatin: "Voda", kk: "Су", kkLatin: "Su" },
      { en: "Without meat, please", zh: "请不要放肉", ru: "Без мяса, пожалуйста", ruLatin: "Bez myasa, pozhaluysta" },
      { en: "Delicious!", zh: "很好吃！", ru: "Очень вкусно!", ruLatin: "Ochen vkusno!", kk: "Өте дәмді!", kkLatin: "Ote damdi!" },
      { en: "Where is the toilet?", zh: "洗手间在哪里？", ru: "Где туалет?", ruLatin: "Gde tualet?", kk: "Дәретхана қайда?", kkLatin: "Daretkhana kaida?" },
    ],
  },
  {
    key: "help",
    emoji: "🚨",
    phrases: [
      { en: "Help!", zh: "救命！", ru: "Помогите!", ruLatin: "Pomogite!", kk: "Көмектесіңіз!", kkLatin: "Komektesiniz!" },
      { en: "Call an ambulance!", zh: "请叫救护车！", ru: "Вызовите скорую!", ruLatin: "Vyzovite skoruyu!" },
      { en: "Call the police!", zh: "请报警！", ru: "Вызовите полицию!", ruLatin: "Vyzovite politsiyu!" },
      { en: "I need a doctor", zh: "我需要看医生", ru: "Мне нужен врач", ruLatin: "Mne nuzhen vrach", kk: "Маған дәрігер керек", kkLatin: "Magan dariger kerek" },
      { en: "Pharmacy", zh: "药店", ru: "Аптека", ruLatin: "Apteka", kk: "Дәріхана", kkLatin: "Darikhana" },
      { en: "I'm lost", zh: "我迷路了", ru: "Я заблудился / заблудилась", ruLatin: "Ya zabludilsya / zabludilas" },
    ],
  },
];

/** Handy for prices. */
export const NUMBERS: { n: number; ru: string; ruLatin: string; kk: string; kkLatin: string }[] = [
  { n: 1, ru: "один", ruLatin: "odin", kk: "бір", kkLatin: "bir" },
  { n: 2, ru: "два", ruLatin: "dva", kk: "екі", kkLatin: "eki" },
  { n: 3, ru: "три", ruLatin: "tri", kk: "үш", kkLatin: "ush" },
  { n: 4, ru: "четыре", ruLatin: "chetyre", kk: "төрт", kkLatin: "tort" },
  { n: 5, ru: "пять", ruLatin: "pyat", kk: "бес", kkLatin: "bes" },
  { n: 6, ru: "шесть", ruLatin: "shest", kk: "алты", kkLatin: "alty" },
  { n: 7, ru: "семь", ruLatin: "sem", kk: "жеті", kkLatin: "zheti" },
  { n: 8, ru: "восемь", ruLatin: "vosem", kk: "сегіз", kkLatin: "segiz" },
  { n: 9, ru: "девять", ruLatin: "devyat", kk: "тоғыз", kkLatin: "togyz" },
  { n: 10, ru: "десять", ruLatin: "desyat", kk: "он", kkLatin: "on" },
  { n: 100, ru: "сто", ruLatin: "sto", kk: "жүз", kkLatin: "zhuz" },
  { n: 1000, ru: "тысяча", ruLatin: "tysyacha", kk: "мың", kkLatin: "myn" },
];
