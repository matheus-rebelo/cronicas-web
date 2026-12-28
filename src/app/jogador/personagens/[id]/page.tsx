import { notFound } from "next/navigation";
import { AppFrame } from "@/components/layout/app-frame";
import { CharacterEditor } from "@/components/ficha/character-editor";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";
import { getCharacterEditorData } from "@/lib/characters/queries";

const navigation = [
  { href: "/jogador", label: "Painel" },
  { href: "/jogador/personagens", label: "Meus personagens" },
];

export default async function PlayerCharacterPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("jogador");
  const { id } = await params;
  const result = await getCharacterEditorData(id, "jogador");
  if (!result.data && !result.error) notFound();

  return (
    <AppFrame title={result.data?.name || "Ficha de personagem"} description="Campos narrativos, recursos, inventário e condições autorizados para esta ficha." navigation={navigation}>
      {result.error || !result.data ? (
        <SectionCard title="Ficha indisponível" description="Não foi possível carregar uma ficha vinculada à sua conta." />
      ) : (
        <CharacterEditor key={result.data.id} initial={result.data} mode="jogador" />
      )}
    </AppFrame>
  );
}
