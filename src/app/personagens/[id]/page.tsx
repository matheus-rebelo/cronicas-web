import Link from "next/link";
import { notFound } from "next/navigation";
import { AppFrame } from "@/components/layout/app-frame";
import { SheetSection } from "@/components/ficha/sheet-section";
import { requireProfile } from "@/lib/auth/profile";

const navigation = [
  { href: "/mestre", label: "Área do mestre" },
  { href: "/jogador", label: "Área do jogador" },
];

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  // The characters table is not part of this migration yet. Until ownership can
  // be checked in RLS, player access to an arbitrary character id is denied.
  if (profile.role !== "mestre") notFound();

  const { id } = await params;

  return (
    <AppFrame title="Ficha de personagem" description={`Rota demonstrativa para o identificador ${id}. Nenhum registro foi carregado.`} navigation={navigation}>
      <div className="mb-5">
        <Link href="/" className="text-sm text-[var(--accent)] hover:text-amber-200">← Início</Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <SheetSection title="Identidade e narrativa" description="Campos de texto preenchidos manualmente, conforme autorização." />
        <SheetSection title="Características" description="Valores inseridos manualmente; nenhum cálculo ou associação automática." />
        <SheetSection title="Recursos e condições" description="Informações sem aplicação automática de efeitos ou limites mecânicos." />
        <SheetSection title="Inventário" description="Itens e equipamentos serão registrados manualmente." />
      </div>
    </AppFrame>
  );
}
