import Link from "next/link";
import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";
import { listMasterCharacters, listPlayerProfiles } from "@/lib/characters/queries";
import type { CharacterType } from "@/types/characters";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function MasterCharactersPage({ searchParams }: { searchParams: Promise<{ tipo?: string }> }) {
  await requireRole("mestre");
  const params = await searchParams;
  const characterType: CharacterType | undefined = params.tipo === "npc" ? "npc" : params.tipo === "pj" ? "pj" : undefined;
  const [result, playerProfiles] = await Promise.all([listMasterCharacters(characterType), listPlayerProfiles()]);
  const { data, error } = result;
  const playersById = new Map(playerProfiles.map((player) => [player.id, player]));

  return (
    <AppFrame title="Personagens" description="Biblioteca de fichas conectada ao banco, com valores preenchidos manualmente." navigation={navigation}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 text-sm">
          <Link href="/mestre/personagens" className="rounded-md border border-[var(--border)] px-3 py-2 hover:border-[var(--accent)]">Todos</Link>
          <Link href="/mestre/personagens?tipo=pj" className="rounded-md border border-[var(--border)] px-3 py-2 hover:border-[var(--accent)]">PJs</Link>
          <Link href="/mestre/personagens?tipo=npc" className="rounded-md border border-[var(--border)] px-3 py-2 hover:border-[var(--accent)]">NPCs</Link>
        </div>
        <Link href="/mestre/personagens/novo" className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[#17150f] hover:bg-amber-300">Criar personagem</Link>
      </div>
      {error ? (
        <SectionCard title="Falha ao carregar" description="Não foi possível consultar a biblioteca. Confirme que a migration de personagens foi aplicada e tente novamente." />
      ) : data.length === 0 ? (
        <SectionCard title="Biblioteca vazia" description="Ainda não há personagens cadastrados para este filtro." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Tipo</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3">Jogador vinculado</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody>
              {data.map((character) => (
                <tr key={character.id} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-4 py-3 font-medium">{character.name || "Sem nome"}</td>
                  <td className="px-4 py-3 text-[var(--muted)]">{character.character_type.toUpperCase()}</td>
                  <td className="px-4 py-3 text-[var(--muted)]">{character.status}</td>
                  <td className="max-w-64 px-4 py-3 text-xs text-[var(--muted)]">
                    {character.player_id ? (() => {
                      const player = playersById.get(character.player_id);
                      if (!player) return "Conta inconsistente";
                      const primary = player.displayName?.trim() || player.email || "Conta sem nome/e-mail";
                      return <span className="block truncate" title={`${primary}${player.displayName && player.email ? ` · ${player.email}` : ""} · ${player.status}`}>{primary}{player.displayName && player.email ? ` · ${player.email}` : ""}</span>;
                    })() : "Sem vínculo"}
                  </td>
                  <td className="px-4 py-3 text-right"><Link href={`/mestre/personagens/${character.id}`} className="text-[var(--accent)] hover:text-amber-200">Abrir</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div className="mt-5">
        <Link href="/mestre" className="text-sm text-[var(--accent)] hover:text-amber-200">← Painel do mestre</Link>
      </div>
    </AppFrame>
  );
}
