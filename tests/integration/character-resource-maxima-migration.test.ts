import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("player resource permission migration history", () => {
  it("records the old protection and verifies that the later correction removes it", () => {
    const original = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261227190000_protect_character_resource_maxima.sql"),
      "utf8",
    );
    const correction = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261228130000_restore_player_owned_field_edits.sql"),
      "utf8",
    );
    expect(original).toContain("before insert or update on public.character_player_data");
    expect(original).toContain("new.pv_max := old.pv_max");
    expect(original).toContain("new.pe_max := old.pe_max");
    expect(original).toContain("new.pm_max := old.pm_max");
    expect(correction).toContain("return new;");
    expect(correction).not.toMatch(/new\.(pv_max|pe_max|pm_max|realm_origin|moral_current|modifiers)\s*:=/);
  });
});
