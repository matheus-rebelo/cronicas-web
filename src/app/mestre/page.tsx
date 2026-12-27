import Link from "next/link";
import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function MasterDashboardPage() {
  await requireRole("mestre");

  return (
    <AppFrame title="Painel do mestre" description="Uma visão inicial das áreas de administração. Esta prévia não carrega nem protege dados." navigation={navigation}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <SectionCard title="Jogadores" description="Convites e permissões ainda não estão conectados.">
          <Link href="/mestre/jogadores" className="text-sm text-[var(--accent)] hover:text-amber-200">Abrir área →</Link>
        </SectionCard>
        <SectionCard title="Personagens" description="A biblioteca será preenchida após a implementação de persistência.">
          <Link href="/mestre/personagens" className="text-sm text-[var(--accent)] hover:text-amber-200">Abrir biblioteca →</Link>
        </SectionCard>
        <SectionCard title="NPCs privados" description="Os registros ainda não estão conectados ao banco de dados.">
          <Link href="/mestre/npcs" className="text-sm text-[var(--accent)] hover:text-amber-200">Abrir biblioteca →</Link>
        </SectionCard>
      </div>
    </AppFrame>
  );
}
