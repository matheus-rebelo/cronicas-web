import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("optimistic character concurrency migration", () => {
  it("versions character and related-row writes and rejects stale bundle RPC calls atomically", () => {
    const sql = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261228150000_add_character_optimistic_concurrency.sql"),
      "utf8",
    );
    expect(sql).toContain("add column version integer not null default 1");
    expect(sql).toContain("new.version := old.version + 1");
    for (const table of ["character_player_data", "character_items", "character_conditions", "gm_notes"]) {
      expect(sql).toContain(`on public.${table}`);
    }
    expect(sql).toContain("drop function public.save_character_bundle(uuid, jsonb, jsonb, jsonb, jsonb, jsonb)");
    expect(sql).toContain("and version = p_expected_version");
    expect(sql).toContain("using errcode = '40001'");
    expect(sql).toContain("security invoker");
    expect(sql).toContain("grant execute on function public.save_character_bundle(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, integer)");
    expect(sql).toContain("returns table (character_id uuid, version integer)");
    expect(sql).toContain("p_expected_version integer default -1");
    expect(sql).toContain("Initial character version marker is required");
    expect(sql).toContain("pg_trigger_depth() > 1");
  });

  it("resolves output-variable/table-column ambiguity without changing the RPC signature", () => {
    const sql = readFileSync(
      resolve(process.cwd(), "supabase/migrations/20261228160000_fix_character_concurrency_rpc_ambiguity.sql"),
      "utf8",
    );
    expect(sql).toContain("save_character_bundle(uuid,jsonb,jsonb,jsonb,jsonb,jsonb,integer)");
    expect(sql).toContain("#variable_conflict use_column");
    expect(sql).toContain("pg_get_functiondef");
    expect(sql).toContain("execute v_fixed_definition");
    expect(sql).not.toMatch(/\b(insert|update|delete|truncate)\s+public\.(characters|character_items|character_conditions|character_player_data|gm_notes)\b/i);
  });
});
