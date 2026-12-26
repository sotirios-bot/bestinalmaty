/**
 * The phrasebook (/phrases). Every phrase is in Kazakh first, the state
 * language, then Russian, which most people speak in Almaty. Latin spellings
 * are simple guides to the sound, not a formal transliteration. To be checked
 * by native speakers (docs/OPEN_ITEMS.md).
 */
export interface Phrase {
  kk: string;
  kkLatin: string;
  ru: string;
  ruLatin: string;
  /** The meaning, on the English and Chinese pages. On the Russian page, the Russian line is the meaning. */
  en: string;
  zh: string;
}

export type PhraseGroup = "basics" | "around" | "food" | "help";

export const PHRASEBOOK: { key: PhraseGroup; emoji: string; phrases: Phrase[] }[] = [
  {
    key: "basics",
    emoji: "👋",
    phrases: [
      { kk: "Сәлеметсіз бе", kkLatin: "Salemetsiz be", ru: "Здравствуйте", ruLatin: "Zdravstvuyte", en: "Hello", zh: "您好" },
      { kk: "Сәлем", kkLatin: "Salem", ru: "Привет", ruLatin: "Privet", en: "Hi", zh: "你好" },
      { kk: "Рақмет", kkLatin: "Rakhmet", ru: "Спасибо", ruLatin: "Spasibo", en: "Thank you", zh: "谢谢" },
      { kk: "Өтінемін", kkLatin: "Otinemin", ru: "Пожалуйста", ruLatin: "Pozhaluysta", en: "Please", zh: "请" },
      { kk: "Иә / Жоқ", kkLatin: "Iya / Zhok", ru: "Да / Нет", ruLatin: "Da / Net", en: "Yes / No", zh: "是 / 不是" },
      { kk: "Кешіріңіз", kkLatin: "Keshiriniz", ru: "Извините", ruLatin: "Izvinite", en: "Excuse me / Sorry", zh: "打扰一下 / 对不起" },
      { kk: "Сау болыңыз", kkLatin: "Sau bolynyz", ru: "До свидания", ruLatin: "Do svidaniya", en: "Goodbye", zh: "再见" },
      { kk: "Түсінбеймін", kkLatin: "Tusinbeimin", ru: "Я не понимаю", ruLatin: "Ya ne ponimayu", en: "I don't understand", zh: "我听不懂" },
      { kk: "Ағылшынша сөйлейсіз бе?", kkLatin: "Agylshynsha soileisiz be?", ru: "Вы говорите по-английски?", ruLatin: "Vy govorite po-angliyski?", en: "Do you speak English?", zh: "您会说英语吗？" },
      { kk: "Менің атым …", kkLatin: "Menin atym …", ru: "Меня зовут …", ruLatin: "Menya zovut …", en: "My name is …", zh: "我叫……" },
    ],
  },
  {
    key: "around",
    emoji: "🚕",
    phrases: [
      { kk: "… қайда?", kkLatin: "… kaida?", ru: "Где …?", ruLatin: "Gde …?", en: "Where is …?", zh: "……在哪里？" },
      { kk: "Метро қайда?", kkLatin: "Metro kaida?", ru: "Где метро?", ruLatin: "Gde metro?", en: "Where is the metro?", zh: "地铁站在哪里？" },
      { kk: "Мені осы мекенжайға апарыңызшы", kkLatin: "Meni osy mekenzhaiga aparynyzshy", ru: "Отвезите меня по этому адресу, пожалуйста", ruLatin: "Otvezite menya po etomu adresu, pozhaluysta", en: "Please take me to this address", zh: "请送我去这个地址" },
      { kk: "Осы жерде тоқтаңызшы", kkLatin: "Osy zherde toktanyzshy", ru: "Остановите здесь, пожалуйста", ruLatin: "Ostanovite zdes, pozhaluysta", en: "Stop here, please", zh: "请在这里停车" },
      { kk: "Солға / Оңға / Тура", kkLatin: "Solga / Onga / Tura", ru: "Налево / Направо / Прямо", ruLatin: "Nalevo / Napravo / Pryamo", en: "Left / Right / Straight on", zh: "左转 / 右转 / 直走" },
      { kk: "Алыс па?", kkLatin: "Alys pa?", ru: "Это далеко?", ruLatin: "Eto daleko?", en: "Is it far?", zh: "远吗？" },
      { kk: "Әуежай", kkLatin: "Auezhai", ru: "Аэропорт", ruLatin: "Aeroport", en: "Airport", zh: "机场" },
      { kk: "Теміржол вокзалы", kkLatin: "Temirzhol vokzaly", ru: "Вокзал", ruLatin: "Vokzal", en: "Train station", zh: "火车站" },
    ],
  },
  {
    key: "food",
    emoji: "🍽️",
    phrases: [
      { kk: "Қанша тұрады?", kkLatin: "Kansha turady?", ru: "Сколько стоит?", ruLatin: "Skolko stoit?", en: "How much is it?", zh: "多少钱？" },
      { kk: "Тым қымбат", kkLatin: "Tym kymbat", ru: "Слишком дорого", ruLatin: "Slishkom dorogo", en: "Too expensive", zh: "太贵了" },
      { kk: "Картамен төлеуге бола ма?", kkLatin: "Kartamen toleuge bola ma?", ru: "Можно оплатить картой?", ruLatin: "Mozhno oplatit kartoy?", en: "Can I pay by card?", zh: "可以刷卡吗？" },
      { kk: "Есепшотты әкеліңізші", kkLatin: "Esepshotty akelinizshi", ru: "Счёт, пожалуйста", ruLatin: "Schyot, pozhaluysta", en: "The bill, please", zh: "请结账" },
      { kk: "Су", kkLatin: "Su", ru: "Вода", ruLatin: "Voda", en: "Water", zh: "水" },
      { kk: "Етсіз, өтінемін", kkLatin: "Etsiz, otinemin", ru: "Без мяса, пожалуйста", ruLatin: "Bez myasa, pozhaluysta", en: "Without meat, please", zh: "请不要放肉" },
      { kk: "Өте дәмді!", kkLatin: "Ote damdi!", ru: "Очень вкусно!", ruLatin: "Ochen vkusno!", en: "Delicious!", zh: "很好吃！" },
      { kk: "Дәретхана қайда?", kkLatin: "Daretkhana kaida?", ru: "Где туалет?", ruLatin: "Gde tualet?", en: "Where is the toilet?", zh: "洗手间在哪里？" },
    ],
  },
  {
    key: "help",
    emoji: "🚨",
    phrases: [
      { kk: "Көмектесіңіз!", kkLatin: "Komektesiniz!", ru: "Помогите!", ruLatin: "Pomogite!", en: "Help!", zh: "救命！" },
      { kk: "Жедел жәрдем шақырыңыз!", kkLatin: "Zhedel zhardem shakyrynyz!", ru: "Вызовите скорую!", ruLatin: "Vyzovite skoruyu!", en: "Call an ambulance!", zh: "请叫救护车！" },
      { kk: "Полиция шақырыңыз!", kkLatin: "Politsiya shakyrynyz!", ru: "Вызовите полицию!", ruLatin: "Vyzovite politsiyu!", en: "Call the police!", zh: "请报警！" },
      { kk: "Маған дәрігер керек", kkLatin: "Magan dariger kerek", ru: "Мне нужен врач", ruLatin: "Mne nuzhen vrach", en: "I need a doctor", zh: "我需要看医生" },
      { kk: "Дәріхана", kkLatin: "Darikhana", ru: "Аптека", ruLatin: "Apteka", en: "Pharmacy", zh: "药店" },
      { kk: "Мен адасып қалдым", kkLatin: "Men adasyp kaldym", ru: "Я заблудился / заблудилась", ruLatin: "Ya zabludilsya / zabludilas", en: "I'm lost", zh: "我迷路了" },
    ],
  },
];

/** Handy for prices. */
export const NUMBERS: { n: number; kk: string; kkLatin: string; ru: string; ruLatin: string }[] = [
  { n: 1, kk: "бір", kkLatin: "bir", ru: "один", ruLatin: "odin" },
  { n: 2, kk: "екі", kkLatin: "eki", ru: "два", ruLatin: "dva" },
  { n: 3, kk: "үш", kkLatin: "ush", ru: "три", ruLatin: "tri" },
  { n: 4, kk: "төрт", kkLatin: "tort", ru: "четыре", ruLatin: "chetyre" },
  { n: 5, kk: "бес", kkLatin: "bes", ru: "пять", ruLatin: "pyat" },
  { n: 6, kk: "алты", kkLatin: "alty", ru: "шесть", ruLatin: "shest" },
  { n: 7, kk: "жеті", kkLatin: "zheti", ru: "семь", ruLatin: "sem" },
  { n: 8, kk: "сегіз", kkLatin: "segiz", ru: "восемь", ruLatin: "vosem" },
  { n: 9, kk: "тоғыз", kkLatin: "togyz", ru: "девять", ruLatin: "devyat" },
  { n: 10, kk: "он", kkLatin: "on", ru: "десять", ruLatin: "desyat" },
  { n: 100, kk: "жүз", kkLatin: "zhuz", ru: "сто", ruLatin: "sto" },
  { n: 1000, kk: "мың", kkLatin: "myn", ru: "тысяча", ruLatin: "tysyacha" },
];
