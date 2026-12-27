import Link from "next/link";
import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";

const navigation = [
  { href: "/jogador", label: "Painel" },
  { href: "/jogador/personagens", label: "Meus personagens" },
];

export default async function PlayerDashboardPage() {
  await requireRole("jogador");

  return (
    <AppFrame title="Painel do jogador" description="Prévia da área de consulta. Esta rota não é autenticada nem protegida." navigation={navigation}>
      <SectionCard title="Personagens vinculados" description="Nenhuma ficha está conectada nesta versão inicial.">
        <Link href="/jogador/personagens" className="text-sm text-[var(--accent)] hover:text-amber-200">Ver personagens →</Link>
      </SectionCard>
    </AppFrame>
  );
}
