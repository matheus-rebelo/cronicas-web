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

export default async function MasterCharactersPage() {
  await requireRole("mestre");

  return (
    <AppFrame title="Personagens" description="Biblioteca preliminar do mestre. Os dados serão preenchidos manualmente e conectados ao Supabase em etapa posterior." navigation={navigation}>
      <SectionCard title="Biblioteca vazia" description="Ainda não existem fichas conectadas a esta interface.">
        <Link href="/mestre" className="text-sm text-[var(--accent)] hover:text-amber-200">Voltar ao painel →</Link>
      </SectionCard>
    </AppFrame>
  );
}
