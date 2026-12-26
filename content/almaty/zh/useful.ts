/**
 * Simplified Chinese translation of the English file of the same name.
 * Machine-drafted: a native speaker reviews it before launch (docs/OPEN_ITEMS.md).
 */
import type { UsefulInfo } from "@/content/types";

export const USEFUL: UsefulInfo = {
  sections: [
    {
      key: "money",
      emoji: "💳",
      title: "货币与支付",
      points: [
        "货币：**坚戈**（₸，KZT）",
        "大多数咖啡馆、商店和出租车都支持 **Visa 和 Mastercard**",
        "逛市场和售货亭时请**备些现金**",
        "**Kaspi QR** 仅限本地使用（需要哈萨克斯坦银行账户）",
      ],
    },
    {
      key: "sim",
      emoji: "📱",
      title: "SIM 卡",
      points: [
        "最大的几家运营商：**Beeline、Kcell**（及其旗下品牌 Activ）**和 Tele2 / Altel**",
        "可在**机场到达大厅**、运营商营业厅或购物中心购买",
        "请携带**护照**：每张 SIM 卡都要凭护照登记",
        "也可以在出发前购买 **eSIM**",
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
      emoji: "🚕",
      title: "出租车",
      points: [
        "**Yandex Go** 下单前就会显示固定价格",
        "在 **inDrive** 上由您出价，司机可以接受或还价",
        "市中心短途约 **500–1,000 ₸**，跨城区很少超过 **2,500 ₸**",
        "路边出租车很少打表：**上车前先谈好车费**",
      ],
      links: [
        { name: "Yandex Go", url: "https://taxi.yandex.kz" },
        { name: "inDrive", url: "https://indrive.com" },
      ],
    },
    {
      key: "food",
      emoji: "🛵",
      title: "外卖",
      points: ["餐厅、咖啡馆的餐点和超市商品都能**送货上门**", "**Wolt** 和 **Glovo** 都有各自的 App", "**Yandex Eats** 集成在 Yandex Go App 内"],
      links: [
        { name: "Wolt", url: "https://wolt.com/en/kaz/almaty" },
        { name: "Glovo", url: "https://glovoapp.com" },
        { name: "Yandex Eats", url: "https://eda.yandex.kz" },
      ],
    },
    {
      key: "emergency",
      emoji: "🚨",
      title: "紧急电话",
      points: ["**112**：任何紧急情况", "**101**：火警", "**102**：警察", "**103**：急救"],
    },
    {
      key: "plugs",
      emoji: "🔌",
      title: "电源插头",
      points: ["**C 型和 F 型**，即欧标双圆脚插头", "电压 **220 V**，频率 50 Hz", "英标、美标或澳标插头请自带**转换插头**"],
      image: "plug",
    },
  ],
};
