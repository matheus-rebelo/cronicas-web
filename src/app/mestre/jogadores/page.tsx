import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";
import { listPlayerProfiles } from "@/lib/characters/queries";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function PlayersPage() {
  await requireRole("mestre");
  const players = await listPlayerProfiles();

  return (
    <AppFrame title="Jogadores" description="Perfis autorizados a receber vínculos de personagens." navigation={navigation}>
      <SectionCard title="Contas de jogador" description="Convites e gerenciamento de contas não fazem parte deste incremento.">
        {players.length === 0 ? (
          <p className="text-sm text-[var(--muted)]">Nenhum perfil de jogador disponível.</p>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {players.map((player) => <li key={player.id} className="py-3 font-mono text-xs text-[var(--muted)]">{player.id}</li>)}
          </ul>
        )}
      </SectionCard>
    </AppFrame>
  );
}
