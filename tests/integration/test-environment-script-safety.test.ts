import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("dedicated test environment script guards", () => {
  it("rejects project URLs with paths, query strings, or fragments before requests", () => {
    const powershell = readFileSync(resolve(process.cwd(), "scripts/test-supabase-integration.ps1"), "utf8");
    const migrations = readFileSync(resolve(process.cwd(), "scripts/apply-test-migrations.ps1"), "utf8");
    const accounts = readFileSync(resolve(process.cwd(), "scripts/prepare-supabase-test-accounts.mjs"), "utf8");
    const cleanup = readFileSync(resolve(process.cwd(), "scripts/cleanup-supabase-test-accounts.mjs"), "utf8");
    const apiCheck = readFileSync(resolve(process.cwd(), "scripts/check-test-apis.ps1"), "utf8");

    expect(powershell).toContain("$uri.AbsolutePath -ne \"/\"");
    expect(powershell).toContain("$uri.Query -or $uri.Fragment");
    expect(migrations).toContain("$testUri.AbsolutePath -ne \"/\"");
    for (const script of [accounts, cleanup]) {
      expect(script).toContain("testUrl.pathname !== \"/\"");
      expect(script).toContain("testUrl.search || testUrl.hash");
    }
    expect(apiCheck).toContain("$url.AbsolutePath -ne \"/\"");
    expect(apiCheck).toContain("$url.Query -or $url.Fragment");
  });
});
