import { describe, expect, it, vi } from "vitest";
import { createEmailProvider } from "@/lib/email";
import { ConsoleEmailProvider, redact } from "@/lib/email/providers/console";

describe("email provider", () => {
  it("uses the console provider outside production", async () => {
    const provider = createEmailProvider({ NODE_ENV: "test" } as NodeJS.ProcessEnv);
    expect(provider.name).toBe("console");
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const result = await provider.send({ to: "aru@example.com", subject: "Your code", text: "123456" });
    expect(result.provider).toBe("console");
    expect(spy.mock.calls[0][0]).toContain("a***@example.com");
    expect(spy.mock.calls[0][0]).not.toContain("aru@example.com");
    spy.mockRestore();
    expect((provider as ConsoleEmailProvider).sent).toHaveLength(1);
  });

  it("refuses the console provider in production and unknown providers", () => {
    expect(() => createEmailProvider({ VERCEL_ENV: "production" } as unknown as NodeJS.ProcessEnv)).toThrow(/not allowed/);
    expect(() => createEmailProvider({ EMAIL_PROVIDER: "pigeon" } as unknown as NodeJS.ProcessEnv)).toThrow(/Unknown/);
  });

  it("redacts addresses for logs", () => {
    expect(redact("someone@example.com")).toBe("s***@example.com");
    expect(redact("broken")).toBe("***");
  });
});
