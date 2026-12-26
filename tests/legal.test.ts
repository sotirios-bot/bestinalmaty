import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import almaty from "@/config/cities/almaty";
import { fillTemplate, legalVariables, prepareLegal } from "@/lib/legal/prepare";

const DOCS = ["terms", "privacy"] as const;
const read = (doc: string) => readFileSync(`content/legal/en/${doc}.md`, "utf8");

describe("legal drafts", () => {
  it("only use known placeholders and name the legal entity", () => {
    for (const doc of DOCS) {
      const { title, body } = prepareLegal(read(doc), almaty, doc);
      expect(title).toBeTruthy();
      expect(body).not.toMatch(/\{\{/);
      expect(body).toContain("MYTHEON TECHNOLOGIES LLP");
    }
  });

  it("show TBD values clearly instead of inventing them", () => {
    expect(legalVariables({ ...almaty, whatsapp: null }).whatsapp).toMatch(/to be confirmed/);
    expect(legalVariables({ ...almaty, whatsapp: "77012345678" }).whatsapp).toBe("+7 701 234 56 78");
  });

  it("give WhatsApp as the only way to reach us, with no email", () => {
    for (const doc of DOCS) {
      const { body } = prepareLegal(read(doc), almaty, doc);
      expect(body).toContain("WhatsApp");
      expect(body).not.toMatch(/e-?mail/i);
    }
  });

  it("fail loudly on unknown placeholders", () => {
    expect(() => fillTemplate("{{nope}}", {})).toThrow(/Unknown legal placeholder/);
  });

  it("block publishing approved texts that still hold lawyer notes", () => {
    expect(() => prepareLegal(read("privacy"), { ...almaty, legalDraft: false }, "privacy")).toThrow(/lawyer notes/);
    expect(() => prepareLegal("# T\n\nClean text.", { ...almaty, legalDraft: false }, "x")).not.toThrow();
  });

  it("privacy policy covers cookies, with an anchor the banner links to", () => {
    const html = read("privacy");
    expect(html).toContain('<h2 id="cookies">');
    expect(html).toContain("bia_consent");
  });

  it("privacy policy cites the Kazakh personal data law", () => {
    expect(read("privacy")).toContain("On Personal Data and Their Protection");
  });
});
