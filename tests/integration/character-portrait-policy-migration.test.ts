import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("character portrait RLS regression migration", () => {
  it("qualifies storage.objects.name in both USING and WITH CHECK", () => {
    const sql = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261227180000_fix_character_portraits_rls.sql"),
      "utf8",
    );
    const policy = sql.split("create policy character_portraits_access_authorized_characters")[1];
    expect(policy).toBeTruthy();

    const usingClause = policy.split("with check (")[0];
    const withCheckClause = policy.split("with check (")[1];
    expect(usingClause).toContain("c.id::text || '/portrait' = storage.objects.name");
    expect(withCheckClause).toContain("c.id::text || '/portrait' = storage.objects.name");
    expect(policy).not.toMatch(/c\.id::text\s*\|\|\s*'\/portrait'\s*=\s*name/);
  });
});
