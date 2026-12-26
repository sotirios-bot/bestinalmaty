/**
 * Simplified Chinese translation of the English file of the same name.
 * Machine-drafted: a native speaker reviews it before launch (docs/OPEN_ITEMS.md).
 */
import type { CityFacts } from "@/content/types";

export const FACTS: CityFacts = {
  population: {
    value: "239 万",
    asOf: "2026年10月1日",
    source: "https://stat.gov.kz/en/region/almaty/",
  },
  area: {
    value: "683.5 平方公里",
    source: "https://www.gov.kz/org/almaty/activities/27965?lang=en",
  },
  costOfLiving: {
    usd: 696,
    note: "单人，不含房租",
    sourceLabel: "Wise, 2026",
    source: "https://wise.com/us/cost-of-living/kazakhstan/almaty",
  },
  languages: {
    value: "哈萨克语和俄语",
    note: "许多酒店和市中心的咖啡馆可以用英语交流",
  },
  timeline: [
    { year: "1854", emoji: "🏰", title: "维尔内要塞", text: "俄国人在外伊犁阿拉套山脚下修建了一座要塞，名为**维尔内**。古老的**丝绸之路**曾从这片土地经过。", photo: "history-verny" },
    { year: "1887 · 1911", emoji: "🌍", title: "两次大地震", text: "强烈地震两次袭击这座小城。城市随后重建：**楼房低矮，街道宽阔、绿树成荫，呈棋盘式布局**。这就是您今天漫步的老城中心。", photo: "history-cathedral" },
    { year: "1921", emoji: "🍎", title: "阿拉木图（Alma-Ata）", text: "维尔内更名为 **Alma-Ata**（阿拉木图）。这个名字与哈萨克语 **alma**（苹果）有关：山麓一带生长着**野苹果**，它是今天各种苹果的祖先。" },
    { year: "1929", emoji: "🏛️", title: "成为首都", text: "阿拉木图成为**苏联时期哈萨克斯坦的首都**。" },
    { year: "1993", emoji: "✍️", title: "阿拉木图（Almaty）", text: "城市改用 **Almaty** 这个名字，一直沿用至今。" },
    { year: "1997", emoji: "🧳", title: "迁都", text: "首都迁往**阿克莫拉**（1998年更名为阿斯塔纳）。阿拉木图仍是全国**最大的城市**。" },
    { year: "今天", emoji: "🏔️", title: "今天的阿拉木图", text: "哈萨克斯坦的**商业和文化中心**。从市中心出发，**不到一小时**就能到达群山、雪道和湖泊。", photo: "history-today" },
  ],
};
