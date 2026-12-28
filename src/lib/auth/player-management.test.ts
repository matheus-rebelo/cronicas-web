import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { playerInviteRedirect, readPlayerDisplayName, validatePlayerInvite } from "./player-management";

describe("player invitation validation and minimal Auth metadata", () => {
  it("normalizes email/name and does not accept a role field", () => {
    const result = validatePlayerInvite(" New.Player@Example.test ", "  Liora Vento  ");
    expect(result).toEqual({ ok: true, value: { email: "new.player@example.test", displayName: "Liora Vento" } });
    if (result.ok) expect(Object.keys(result.value)).toEqual(["email", "displayName"]);
  });

  it("rejects malformed e-mail and names over the limit", () => {
    expect(validatePlayerInvite("not-an-email", "Jogador").ok).toBe(false);
    expect(validatePlayerInvite("p@example.test", "x".repeat(121))).toEqual({ ok: false, error: "O nome deve ter até 120 caracteres." });
  });

  it("uses a fixed same-site password setup callback and reads only a safe display name", () => {
    const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
    try {
      process.env.NEXT_PUBLIC_SITE_URL = "https://cronicas-web-seven.vercel.app";
      expect(playerInviteRedirect()).toBe("https://cronicas-web-seven.vercel.app/auth/callback?next=/login/ativar");
    } finally {
      if (originalSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
      else process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }
    expect(readPlayerDisplayName({ display_name: " Jogador Convidado ", name: "Não deve substituir" })).toBe("Jogador Convidado");
    expect(readPlayerDisplayName({ name: "Nome disponível" })).toBe("Nome disponível");
    expect(readPlayerDisplayName({ display_name: { role: "mestre" } })).toBeNull();
  });

  it("keeps the existing default-player Auth trigger and confines admin credentials to server code", () => {
    const migration = readFileSync(resolve(process.cwd(), "supabase/migrations/20261227150000_create_profiles.sql"), "utf8");
    const adminClient = readFileSync(resolve(process.cwd(), "src/lib/supabase/admin.ts"), "utf8");
    const actions = readFileSync(resolve(process.cwd(), "src/app/mestre/jogadores/actions.ts"), "utf8");
    expect(migration).toContain("role text not null default 'jogador'");
    expect(migration).toContain("values (new.id, 'jogador')");
    expect(adminClient).toContain('import "server-only"');
    expect(adminClient).toContain("process.env.SUPABASE_SERVICE_ROLE_KEY");
    expect(adminClient).not.toContain("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY");
    expect(actions.match(/await requireRole\("mestre"\)/g)?.length).toBe(6);
  });

  it("retains the default-player Auth trigger and server-only admin operations", () => {
    const profileMigration = readFileSync(resolve(process.cwd(), "supabase/migrations/20261227150000_create_profiles.sql"), "utf8");
    const characterMigration = readFileSync(resolve(process.cwd(), "supabase/migrations/20261227160000_characters_and_sheet_data.sql"), "utf8");
    const adminClient = readFileSync(resolve(process.cwd(), "src/lib/supabase/admin.ts"), "utf8");
    const actions = readFileSync(resolve(process.cwd(), "src/app/mestre/jogadores/actions.ts"), "utf8");
    const directory = readFileSync(resolve(process.cwd(), "src/lib/characters/player-directory.ts"), "utf8");
    const accounts = readFileSync(resolve(process.cwd(), "src/lib/auth/player-accounts.ts"), "utf8");
    expect(profileMigration).toContain("role text not null default 'jogador'");
    expect(profileMigration).toContain("values (new.id, 'jogador')");
    expect(characterMigration).toContain("player_id uuid references public.profiles (id) on delete set null");
    expect(adminClient).toContain('import "server-only"');
    expect(adminClient).toContain("process.env.SUPABASE_SERVICE_ROLE_KEY");
    expect(adminClient).not.toContain("NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY");
    expect(actions.match(/await requireRole\("mestre"\)/g)?.length).toBe(6);
    expect(actions).toContain("admin.auth.admin.deleteUser(playerId)");
    expect(actions).toContain("update({ player_id: playerId, updated_at:");
    expect(directory).toContain("listMasterPlayerAccounts()");
    expect(accounts).toContain('import { createClient } from "@/lib/supabase/server"');
    expect(accounts).toContain("authenticated.from(\"profiles\")");
    expect(accounts).toContain("admin.auth.admin.listUsers");
  });
});
