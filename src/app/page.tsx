import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionCard } from "@/components/ui/section-card";
import { dashboardForRole, getCurrentProfile } from "@/lib/auth/profile";

export default async function HomePage() {
  const profile = await getCurrentProfile();
  if (profile) redirect(dashboardForRole(profile.role));

  return (
    <>
      <main className="mx-auto flex min-h-screen max-w-6xl flex-col px-5 py-8 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
          <Link href="/" className="text-sm font-semibold tracking-wide">
            Crônicas <span className="text-[var(--accent)]">de Erberus</span>
          </Link>
          <Link href="/login" className="inline-flex min-h-11 items-center rounded-md border border-[var(--border)] px-4 py-2 text-sm hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
            Acessar
          </Link>
        </header>

        <section className="grid flex-1 items-center gap-10 py-14 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[var(--accent)]">Sistema das Crônicas</p>
            <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              Personagens e histórias, reunidos em um só lugar.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-[var(--muted)]">
              Um espaço privado para organizar fichas e apoiar as sessões de Crônicas de Erberus. O preenchimento e a aplicação das regras continuam nas mãos dos jogadores e do mestre.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/login" className="rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[#17150f] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
                Entrar na aplicação
              </Link>
            </div>
            <p className="mt-4 text-xs text-[var(--muted)]">Acesso privado. Novos jogadores recebem um convite do mestre.</p>
          </div>

          <div className="grid gap-4">
            <SectionCard title="Painel do mestre" description="Gerencie personagens, jogadores, convites e vínculos de fichas.">
              <p className="text-sm text-[var(--muted)]">Criação e manutenção de PJs e NPCs.</p>
            </SectionCard>
            <SectionCard title="Painel do jogador" description="Acesse personagens disponibilizados pelo mestre e atualize os campos autorizados.">
              <p className="text-sm text-[var(--muted)]">As fichas ficam restritas às contas vinculadas.</p>
            </SectionCard>
          </div>
        </section>

        <footer className="border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
          Fichas, personagens e histórias em um espaço privado para a mesa.
        </footer>
      </main>
    </>
  );
}
