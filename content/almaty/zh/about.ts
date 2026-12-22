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
  history: [
    {
      title: "起源",
      text: "阿拉木图始建于1854年，最初是俄国的维尔内（Verny）要塞，坐落在外伊犁阿拉套山脚下，古丝绸之路的商路曾从这片土地经过。1887年和1911年的强烈地震之后，城市进行了重建，因此老城中心大多是低层建筑，街道呈宽阔、绿树成荫的棋盘式布局。",
    },
    {
      title: "城名由来（Alma-Ata）",
      text: "1921年，维尔内更名为 Alma-Ata，1929年成为苏维埃哈萨克斯坦的首都。自1993年起，城市开始使用 Almaty 这一名称。这个名字与哈萨克语中意为“苹果”的 alma 一词有关：城市周边的山麓是野苹果的故乡，而野苹果正是我们今天所吃苹果的祖先。",
    },
    {
      title: "今日阿拉木图",
      text: "在1997年政府迁往阿斯塔纳之前，阿拉木图一直是独立后哈萨克斯坦的首都。如今，它仍是全国最大的城市和商业、文化中心，离市中心不到一小时的地方就有群山、滑雪场和湖泊。",
    },
  ],
};
