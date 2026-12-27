import Link from "next/link";
import { redirect } from "next/navigation";
import { SectionCard } from "@/components/ui/section-card";
import { dashboardForRole, getCurrentProfile } from "@/lib/auth/profile";

export default async function HomePage() {
  const profile = await getCurrentProfile();
  if (profile) redirect(dashboardForRole(profile.role));

  return (
    <>
      <main className="mx-auto flex min-h-[calc(100vh-37px)] max-w-6xl flex-col px-5 py-8 sm:px-8 lg:px-12">
        <header className="flex items-center justify-between border-b border-[var(--border)] pb-5">
          <Link href="/" className="text-sm font-semibold tracking-wide">
            Crônicas <span className="text-[var(--accent)]">de Erberus</span>
          </Link>
          <Link href="/login" className="rounded-md border border-[var(--border)] px-4 py-2 text-sm hover:border-[var(--accent)]">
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
              <Link href="/login" className="rounded-md bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-[#17150f] hover:bg-amber-300">
                Ir para login
              </Link>
              <Link href="/mestre" className="rounded-md border border-[var(--border)] px-5 py-3 text-sm hover:border-[var(--accent)]">
                Prévia do mestre
              </Link>
              <Link href="/jogador" className="rounded-md border border-[var(--border)] px-5 py-3 text-sm hover:border-[var(--accent)]">
                Prévia do jogador
              </Link>
            </div>
            <p className="mt-4 text-xs text-[var(--muted)]">Os painéis são demonstrações sem autenticação nem dados reais.</p>
          </div>

          <div className="grid gap-4">
            <SectionCard title="Área do mestre" description="Organização de fichas e informações privadas. O acesso ainda não está protegido.">
              <p className="text-xs uppercase tracking-wider text-[var(--accent)]">Em preparação</p>
            </SectionCard>
            <SectionCard title="Área do jogador" description="Consulta de personagens vinculados, conforme permissões a serem aprovadas.">
              <p className="text-xs uppercase tracking-wider text-[var(--accent)]">Em preparação</p>
            </SectionCard>
          </div>
        </section>

        <footer className="border-t border-[var(--border)] pt-4 text-xs text-[var(--muted)]">
          Interface inicial · dados e autenticação ainda não conectados
        </footer>
      </main>
    </>
  );
}
