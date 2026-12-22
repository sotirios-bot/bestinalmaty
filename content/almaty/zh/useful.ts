/**
 * Simplified Chinese translation of the English file of the same name.
 * Machine-drafted: a native speaker reviews it before launch (docs/OPEN_ITEMS.md).
 */
import type { UsefulInfo } from "@/content/types";

export const USEFUL: UsefulInfo = {
  sections: [
    {
      key: "sim",
      title: "SIM 卡",
      points: [
        "最大的几家运营商：Beeline、Kcell（及其旗下品牌 Activ）、Tele2 / Altel",
        "可在机场到达大厅、运营商营业厅或购物中心购买",
        "请携带护照：每张 SIM 卡都需凭护照登记",
        "也可以在出发前购买 eSIM",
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
      title: "打车 App",
      points: [
        "Yandex Go：下单前即可看到固定价格",
        "inDrive：由您出价，司机可以接受或还价",
        "两款 App 都全天 24 小时可用",
        "路边招手的出租车很少打表：上车前请先谈好车费",
      ],
      links: [
        { name: "Yandex Go", url: "https://taxi.yandex.kz" },
        { name: "inDrive", url: "https://indrive.com" },
      ],
    },
    {
      key: "fare",
      title: "打车费用参考",
      points: [
        "市中心短途：约 500–1,000 ₸",
        "跨城区：很少超过 2,500 ₸",
        "高峰期、恶劣天气和深夜会更贵",
        "请务必以 App 内显示的价格为准",
      ],
      source: { label: "kazakhstantourism.org, 2026", url: "https://www.kazakhstantourism.org/taxis-in-kazakhstan-yandex-go/" },
    },
    {
      key: "food",
      title: "外卖",
      points: ["餐厅、咖啡馆的餐点和超市商品都能送货上门", "Wolt 和 Glovo 都有各自的 App", "Yandex Eats 集成在 Yandex Go App 内"],
      links: [
        { name: "Wolt", url: "https://wolt.com/en/kaz/almaty" },
        { name: "Glovo", url: "https://glovoapp.com" },
        { name: "Yandex Eats", url: "https://eda.yandex.kz" },
      ],
    },
    {
      key: "money",
      title: "货币与支付",
      points: [
        "货币：坚戈（₸，KZT）",
        "大多数咖啡馆、商店和出租车都支持 Visa 和 Mastercard",
        "逛市场和售货亭时请备些现金",
        "Kaspi QR 仅限本地使用（需要哈萨克斯坦银行账户）",
      ],
    },
    {
      key: "transport",
      title: "地铁和公交",
      points: ["一条地铁线路贯穿市中心", "公交网络覆盖全城", "使用 Onay 卡（地铁站、售货亭有售）或 Onay App 支付"],
      links: [{ name: "Onay", url: "https://onay.kz" }],
    },
    {
      key: "emergency",
      title: "紧急电话",
      points: ["112：任何紧急情况", "101：火警", "102：警察", "103：急救"],
    },
    {
      key: "plugs",
      title: "电源插头",
      points: ["C 型和 F 型（欧标双圆脚插头）", "电压 220 V，频率 50 Hz", "如果您使用英标、美标或澳标插头，请自带转换插头"],
      image: "plug",
    },
  ],
};
