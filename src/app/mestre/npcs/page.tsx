import { AppFrame } from "@/components/layout/app-frame";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function NpcsPage() {
  await requireRole("mestre");

  return (
    <AppFrame title="NPCs" description="Área visual preliminar para personagens não jogadores, ainda sem armazenamento ou proteção de acesso." navigation={navigation}>
      <SectionCard title="Biblioteca privada" description="A privacidade efetiva depende de autenticação e políticas RLS, ainda não configuradas." />
    </AppFrame>
  );
}
