import { AppFrame } from "@/components/layout/app-frame";
import { CharacterEditor } from "@/components/ficha/character-editor";
import { requireRole } from "@/lib/auth/profile";
import { listPlayerProfiles } from "@/lib/characters/queries";
import { emptyCharacterEditorValue } from "@/types/characters";

const navigation = [
  { href: "/mestre", label: "Painel" },
  { href: "/mestre/jogadores", label: "Jogadores" },
  { href: "/mestre/personagens", label: "Personagens" },
  { href: "/mestre/npcs", label: "NPCs" },
];

export default async function NewCharacterPage() {
  await requireRole("mestre");
  const playerOptions = await listPlayerProfiles();

  return (
    <AppFrame title="Criar personagem" description="Preencha os valores manualmente. Mecânicas e compatibilidades não são calculadas nem validadas." navigation={navigation}>
      <CharacterEditor initial={emptyCharacterEditorValue} mode="mestre" playerOptions={playerOptions} />
    </AppFrame>
  );
}
