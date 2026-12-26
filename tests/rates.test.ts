import { describe, expect, it } from "vitest";
import { parseNbkRates } from "@/lib/data/rates";

const XML = `<?xml version="1.0" encoding="utf-8"?><rss version="2.0"><channel>
<item><fullname>ДОЛЛАР США</fullname><title>USD</title><pubDate>19.12.2026</pubDate><description>512.34</description><quant>1</quant><index>UP</index><change>+1.20</change></item>
<item><fullname>ЕВРО</fullname><title>EUR</title><pubDate>19.12.2026</pubDate><description>590.10</description><quant>1</quant></item>
<item><fullname>РОССИЙСКИЙ РУБЛЬ</fullname><title>RUB</title><pubDate>19.12.2026</pubDate><description>6.45</description><quant>1</quant></item>
<item><fullname>ЮАНЬ</fullname><title>CNY</title><pubDate>19.12.2026</pubDate><description>70.2</description><quant>1</quant></item>
<item><fullname>ВОНА</fullname><title>KRW</title><pubDate>19.12.2026</pubDate><description>35.6</description><quant>100</quant></item>
<item><fullname>СДР</fullname><title>XDR</title><pubDate>19.12.2026</pubDate><description>690.5</description><quant>1</quant></item>
<item><fullname>ФУНТ</fullname><title>GBP</title><pubDate>19.12.2026</pubDate><description>n/a</description><quant>1</quant></item>
</channel></rss>`;

describe("National Bank rates feed", () => {
  it("reads the tenge for 1 unit of each currency we offer, with the day", () => {
    const r = parseNbkRates(XML)!;
    expect(r.date).toBe("2026-12-19");
    expect(Object.keys(r.rates)).toEqual(["USD", "EUR", "RUB", "CNY", "KRW"]);
    expect(r.rates.USD).toBe(512.34);
    expect(r.rates.KRW).toBeCloseTo(0.356);
  });

  it("leaves out currencies we don't offer and broken values", () => {
    const r = parseNbkRates(XML)!;
    expect(r.rates).not.toHaveProperty("XDR");
    expect(r.rates).not.toHaveProperty("GBP");
  });

  it("returns null without the dollar rate", () => {
    expect(parseNbkRates("<rss></rss>")).toBeNull();
    expect(parseNbkRates(XML.replace(/<item><fullname>ДОЛЛАР США[\s\S]*?<\/item>/, ""))).toBeNull();
  });
});
