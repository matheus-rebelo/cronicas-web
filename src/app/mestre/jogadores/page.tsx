import { AppFrame } from "@/components/layout/app-frame";
import { PlayerManagementPanel } from "@/components/mestre/player-management-panel";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";
import { getMasterPlayerDirectory } from "@/lib/characters/player-directory";
import type { PlayerDirectory } from "@/lib/characters/player-directory";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function PlayersPage() {
  await requireRole("mestre");
  let directory: PlayerDirectory | null = null;
  try {
    directory = await getMasterPlayerDirectory();
  } catch {
    directory = null;
  }

  return <AppFrame title="Jogadores" description="Convites, contas e vínculos de PJ. Operações administrativas são verificadas no servidor." navigation={navigation}>
    {directory ? <PlayerManagementPanel {...directory} /> : (
      <SectionCard title="Jogadores indisponíveis" description="Não foi possível carregar a lista agora. Tente novamente mais tarde." />
    )}
    </AppFrame>;
}
