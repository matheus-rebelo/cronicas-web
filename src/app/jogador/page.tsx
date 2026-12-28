import { AppFrame } from "@/components/layout/app-frame";
import { PlayerCharacterCards } from "@/components/jogador/player-character-cards";
import { requireRole } from "@/lib/auth/profile";
import { listLinkedPlayerCharacterCards } from "@/lib/characters/player-dashboard";

const navigation = [
  { href: "/jogador", label: "Painel" },
  { href: "/jogador/personagens", label: "Meus personagens" },
];

export default async function PlayerDashboardPage() {
  await requireRole("jogador");
  const { data, error } = await listLinkedPlayerCharacterCards();

  return (
    <AppFrame title="Painel do jogador" description="Fichas disponibilizadas pelo mestre e vinculadas à sua conta." navigation={navigation}>
      {error ? <p role="alert" className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-red-300">Não foi possível carregar as fichas vinculadas.</p> : <PlayerCharacterCards characters={data} />}
    </AppFrame>
  );
}
