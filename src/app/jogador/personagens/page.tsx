import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";

const navigation = [
  { href: "/jogador", label: "Painel" },
  { href: "/jogador/personagens", label: "Meus personagens" },
];

export default function PlayerCharactersPage() {
  return (
    <AppFrame title="Meus personagens" description="A lista real dependerá de sessão válida, vínculo e políticas de acesso no banco." navigation={navigation}>
      <SectionCard title="Nenhuma ficha conectada" description="Não há dados fictícios nesta tela. A consulta será habilitada após a configuração segura do Supabase." />
    </AppFrame>
  );
}
