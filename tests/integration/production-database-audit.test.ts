import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("read-only production database audit SQL", () => {
  it("reports an absent migration ledger without statically referencing it", () => {
    const sql = readFileSync(resolve(process.cwd(), "docs/auditoria-banco-producao.sql"), "utf8");
    expect(sql).toContain("select jsonb_pretty(jsonb_build_object(");
    for (const section of [
      "tables_rls_columns", "rls_policies", "effective_table_privileges",
      "effective_column_privileges", "functions_rpc_security_and_definitions",
      "triggers", "constraints_foreign_keys", "indexes", "storage", "storage_objects_rls", "migration_ledger",
    ]) {
      expect(sql).toContain(`'${section}'`);
    }
    expect(sql).toContain("to_regclass('supabase_migrations.schema_migrations') is not null");
    expect(sql).toContain("query_to_xml(");
    expect(sql).toContain("Ledger ausente; SQL manual pode não estar registrado.");
    expect(sql).not.toMatch(/\nfrom\s+supabase_migrations\.schema_migrations\b/i);
    expect(sql).not.toMatch(/^\s*(insert|update|delete|truncate|create|alter|drop|grant|revoke)\b/im);
  });
});
