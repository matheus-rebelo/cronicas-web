import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("player field protection migration", () => {
  it("keeps maximums, formation realm, moral, and modifiers under master control without changing RLS", () => {
    const sql = readFileSync(resolve(process.cwd(), "supabase/migrations/20261228120000_protect_player_character_fields.sql"), "utf8");
    expect(sql).toContain("create or replace function public.protect_player_character_resource_maxima()");
    for (const field of ["pv_max", "pe_max", "pm_max", "realm_origin", "moral_current", "modifiers"]) {
      expect(sql).toContain(`new.${field} := old.${field};`);
    }
    expect(sql).not.toMatch(/create\s+policy|alter\s+policy|grant\s+(select|insert|update|delete)\s+on/i);
  });
});
