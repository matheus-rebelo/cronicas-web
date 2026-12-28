import { describe, expect, it } from "vitest";
import { getSiteUrl, resolveSiteBaseUrl } from "./site-url";

describe("canonical application site URL", () => {
  it("uses localhost only as a development fallback and requires a production setting", () => {
    expect(resolveSiteBaseUrl(undefined, "development")).toBe("http://localhost:3000");
    expect(() => resolveSiteBaseUrl(undefined, "production")).toThrow("NEXT_PUBLIC_SITE_URL must be configured outside development");
    expect(resolveSiteBaseUrl(" https://cronicas-web-seven.vercel.app/ ", "production")).toBe("https://cronicas-web-seven.vercel.app");
  });

  it("rejects paths, credentials, non-HTTP schemes, and non-local HTTP origins", () => {
    expect(() => resolveSiteBaseUrl("https://public.example.test/app", "production")).toThrow();
    expect(() => resolveSiteBaseUrl("https://user:pass@public.example.test", "production")).toThrow();
    expect(() => resolveSiteBaseUrl("javascript:alert(1)", "production")).toThrow();
    expect(() => resolveSiteBaseUrl("http://public.example.test", "development")).toThrow();
    expect(() => resolveSiteBaseUrl("http://localhost:3000", "production")).toThrow();
  });

  it("rejects open redirects and only generates URLs from NEXT_PUBLIC_SITE_URL", () => {
    const original = process.env.NEXT_PUBLIC_SITE_URL;
    try {
      process.env.NEXT_PUBLIC_SITE_URL = "https://cronicas-web-seven.vercel.app";
      expect(getSiteUrl("/auth/callback?next=/login/redefinir-senha")).toBe(
        "https://cronicas-web-seven.vercel.app/auth/callback?next=/login/redefinir-senha",
      );
      expect(() => getSiteUrl("//attacker.example/path")).toThrow();
      expect(() => getSiteUrl("https://attacker.example/path")).toThrow();
    } finally {
      if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = original;
    }
  });
});
