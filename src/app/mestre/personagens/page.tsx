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
  const linkedPlayerLabel = (playerId: string | null) => {
    if (!playerId) return "Sem vínculo";
    const player = playersById.get(playerId);
    if (!player) return "Conta inconsistente";
    const primary = player.displayName?.trim() || player.email || "Conta sem nome/e-mail";
    return `${primary}${player.displayName && player.email ? ` · ${player.email}` : ""}`;
  };

  return (
      <AppFrame title="Personagens" description="Fichas da mesa organizadas por tipo, estado e jogador vinculado." navigation={navigation}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2 text-sm">
          <Link href="/mestre/personagens" className="rounded-md border border-[var(--border)] px-3 py-2 hover:border-[var(--accent)]">Todos</Link>
          <Link href="/mestre/personagens?tipo=pj" className="rounded-md border border-[var(--border)] px-3 py-2 hover:border-[var(--accent)]">PJs</Link>
          <Link href="/mestre/personagens?tipo=npc" className="rounded-md border border-[var(--border)] px-3 py-2 hover:border-[var(--accent)]">NPCs</Link>
        </div>
        <Link href="/mestre/personagens/novo" className="rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[#17150f] hover:bg-amber-300">Criar personagem</Link>
      </div>
      {error ? (
        <SectionCard title="Não foi possível carregar" description="A biblioteca de personagens está temporariamente indisponível. Tente novamente." />
      ) : data.length === 0 ? (
        <SectionCard title="Biblioteca vazia" description="Ainda não há personagens cadastrados para este filtro." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <div className="divide-y divide-[var(--border)] sm:hidden">
            {data.map((character) => (
              <article key={character.id} className="space-y-2 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 break-words text-base font-semibold">{character.name || "Sem nome"}</h2>
                  <span className="shrink-0 rounded-md border border-[var(--border)] px-2 py-1 text-xs text-[var(--muted)]">{character.character_type.toUpperCase()}</span>
                </div>
                <p className="text-xs text-[var(--muted)]">Estado · {character.status}</p>
                <p className="break-words text-xs text-[var(--muted)]">Jogador · {linkedPlayerLabel(character.player_id)}</p>
                <Link href={`/mestre/personagens/${character.id}`} className="inline-flex min-h-11 items-center text-sm text-[var(--accent)] hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Abrir ficha</Link>
              </article>
            ))}
          </div>
          <div className="hidden overflow-x-auto sm:block">
          <table className="min-w-[680px] w-full text-left text-sm">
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
                    {character.player_id ? <span className="block truncate" title={linkedPlayerLabel(character.player_id)}>{linkedPlayerLabel(character.player_id)}</span> : "Sem vínculo"}
                  </td>
                  <td className="px-4 py-3 text-right"><Link href={`/mestre/personagens/${character.id}`} className="text-[var(--accent)] hover:text-amber-200">Abrir</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}
      <div className="mt-5">
        <Link href="/mestre" className="text-sm text-[var(--accent)] hover:text-amber-200">← Painel do mestre</Link>
      </div>
    </AppFrame>
  );
}
