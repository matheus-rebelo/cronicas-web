import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function PlayersPage() {
  await requireRole("mestre");

  return (
    <AppFrame title="Jogadores" description="Gerenciamento de acesso reservado ao mestre após configuração de autenticação." navigation={navigation}>
      <SectionCard title="Nenhum dado conectado" description="A lista de usuários e os convites ainda não estão disponíveis nesta prévia." />
    </AppFrame>
  );
}
