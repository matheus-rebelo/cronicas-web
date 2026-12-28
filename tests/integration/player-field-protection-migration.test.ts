import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("player field permission correction migration", () => {
  it("removes the old trigger overrides without changing RLS or table grants", () => {
    const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261228130000_restore_player_owned_field_edits.sql"), "utf8");
    expect(sql).toContain("create or replace function public.protect_player_character_resource_maxima()");
    expect(sql).toContain("return new;");
    expect(sql).not.toMatch(/new\.(pv_max|pe_max|pm_max|realm_origin|moral_current|modifiers)\s*:=\s*old\./);
    expect(sql).not.toMatch(/create\s+policy|alter\s+policy|grant\s+(select|insert|update|delete)\s+on/i);
  });
});
