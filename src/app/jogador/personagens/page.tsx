import Link from "next/link";
import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";
import { listLinkedCharacters } from "@/lib/characters/queries";

const navigation = [
  { href: "/jogador", label: "Painel" },
  { href: "/jogador/personagens", label: "Meus personagens" },
];

export default async function PlayerCharactersPage() {
  await requireRole("jogador");
  const { data, error } = await listLinkedCharacters();

  return (
    <AppFrame title="Meus personagens" description="Somente fichas PJ vinculadas à sua conta são consultadas." navigation={navigation}>
      {error ? (
        <SectionCard title="Falha ao carregar" description="Não foi possível consultar suas fichas. Tente novamente." />
      ) : data.length === 0 ? (
        <SectionCard title="Nenhuma ficha vinculada" description="Quando o mestre vincular uma ficha à sua conta, ela aparecerá aqui." />
      ) : (
        <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--border)] text-xs uppercase tracking-wide text-[var(--muted)]">
              <tr><th className="px-4 py-3">Personagem</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3" /></tr>
            </thead>
            <tbody>{data.map((character) => (
              <tr key={character.id} className="border-b border-[var(--border)] last:border-0">
                <td className="px-4 py-3 font-medium">{character.name || "Sem nome"}</td>
                <td className="px-4 py-3 text-[var(--muted)]">{character.status}</td>
                <td className="px-4 py-3 text-right"><Link href={`/jogador/personagens/${character.id}`} className="text-[var(--accent)] hover:text-amber-200">Abrir</Link></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}
    </AppFrame>
  );
}
