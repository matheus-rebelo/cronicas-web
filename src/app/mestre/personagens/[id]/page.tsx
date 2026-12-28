import { notFound } from "next/navigation";
import { AppFrame } from "@/components/layout/app-frame";
import { CharacterEditor } from "@/components/ficha/character-editor";
import { SectionCard } from "@/components/ui/section-card";
import { requireRole } from "@/lib/auth/profile";
import { getCharacterEditorData, listPlayerProfiles } from "@/lib/characters/queries";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function MasterCharacterPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("mestre");
  const { id } = await params;
  const [result, playerOptions] = await Promise.all([
    getCharacterEditorData(id, "mestre"),
    listPlayerProfiles(),
  ]);

  if (!result.data && !result.error) notFound();

  return (
    <AppFrame title={result.data?.name || "Ficha de personagem"} description="Dados manuais; nenhum cálculo ou compatibilidade mecânica é aplicado." navigation={navigation}>
      {result.error || !result.data ? (
        <SectionCard title="Falha ao carregar" description="Não foi possível carregar a ficha. Confirme se as migrations estão aplicadas e tente novamente." />
      ) : (
        <CharacterEditor key={result.data.id} initial={result.data} mode="mestre" playerOptions={playerOptions} />
      )}
    </AppFrame>
  );
}
