import { redirect } from "next/navigation";
import { requireProfile } from "@/lib/auth/profile";

export default async function CharacterPage({ params }: { params: Promise<{ id: string }> }) {
  const profile = await requireProfile();
  const { id } = await params;
  redirect(profile.role === "mestre" ? `/mestre/personagens/${id}` : `/jogador/personagens/${id}`);
}
