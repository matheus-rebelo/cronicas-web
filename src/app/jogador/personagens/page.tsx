import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";

const navigation = [
  { href: "/jogador", label: "Painel" },
  { href: "/jogador/personagens", label: "Meus personagens" },
];

export default async function PlayerCharactersPage() {
  await requireRole("jogador");

  return (
    <AppFrame title="Meus personagens" description="A lista real dependerá de sessão válida, vínculo e políticas de acesso no banco." navigation={navigation}>
      <SectionCard title="Nenhuma ficha conectada" description="Não há dados fictícios nesta tela. A consulta será habilitada após a configuração segura do Supabase." />
    </AppFrame>
  );
}
