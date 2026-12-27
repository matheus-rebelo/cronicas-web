import Link from "next/link";
import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";
import { listMasterCharacters, listPlayerProfiles } from "@/lib/characters/queries";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function MasterDashboardPage() {
  await requireRole("mestre");
  const [characters, players] = await Promise.all([listMasterCharacters(), listPlayerProfiles()]);


  return (
    <AppFrame title="Painel do mestre" description="Uma visão inicial das áreas de administração. Esta prévia não carrega nem protege dados." navigation={navigation}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SectionCard title="Jogadores" description={`${players.length} perfis de jogador disponíveis para vínculo. Convites não fazem parte deste incremento.`}>
          <Link href="/mestre/jogadores" className="text-sm text-[var(--accent)] hover:text-amber-200">Abrir área →</Link>
        </SectionCard>
        <SectionCard title="Personagens" description={`${characters.data?.length ?? 0} fichas na biblioteca.`}>
          <Link href="/mestre/personagens" className="text-sm text-[var(--accent)] hover:text-amber-200">Abrir biblioteca →</Link>
        </SectionCard>
        <SectionCard title="NPCs privados" description="Fichas NPC são filtradas do restante da biblioteca e não aparecem na área do jogador.">
          <Link href="/mestre/npcs" className="text-sm text-[var(--accent)] hover:text-amber-200">Abrir biblioteca →</Link>
        </SectionCard>
      </div>
    </AppFrame>
  );
}
