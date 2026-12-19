import { describe, expect, it } from "vitest";
import { parseNbkRates } from "@/lib/data/rates";

const XML = `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel>
<item><fullname>ДОЛЛАР США</fullname><title>USD</title><pubDate>19.12.2026</pubDate><description>512.34</description><quant>1</quant><index>UP</index><change>+1.20</change></item>
<item><fullname>ЕВРО</fullname><title>EUR</title><pubDate>19.12.2026</pubDate><description>590.10</description><quant>1</quant><index>DOWN</index><change>-0.40</change></item>
<item><fullname>ВОНА</fullname><title>KRW</title><pubDate>19.12.2026</pubDate><description>35.6</description><quant>100</quant></item>
</channel></rss>`;

describe("National Bank rates feed", () => {
  it("reads USD and EUR per unit", () => {
    expect(parseNbkRates(XML)).toEqual({ USD: 512.34, EUR: 590.1, date: "19.12.2026" });
  });
  it("returns null when a currency is missing", () => {
    expect(parseNbkRates("<rss></rss>")).toBeNull();
  });
});
