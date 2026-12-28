import Link from "next/link";
import { signOutAction } from "@/app/auth/actions";

type NavigationItem = {
  href: string;
  label: string;
};

type AppFrameProps = {
  title: string;
  description: string;
  navigation?: NavigationItem[];
  children: React.ReactNode;
};

export function AppFrame({ title, description, navigation = [{ href: "/", label: "Início" }], children }: AppFrameProps) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[250px_1fr]">
      <aside className="border-b border-[var(--border)] bg-[var(--surface)] px-5 py-6 md:min-h-screen md:border-b-0 md:border-r">
        <Link href="/" className="block">
          <p className="text-xs uppercase tracking-[0.24em] text-[var(--accent)]">Crônicas</p>
          <p className="mt-1 text-xl font-semibold">de Erberus</p>
        </Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">Navegação</p>
        <nav aria-label="Navegação principal" className="mt-3 flex gap-2 overflow-x-auto md:flex-col">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center whitespace-nowrap rounded-md px-3 py-2 text-sm text-[var(--muted)] transition hover:bg-white/5 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <form action={signOutAction} className="mt-7">
          <button type="submit" className="inline-flex min-h-11 items-center rounded-md px-3 text-sm text-[var(--accent)] hover:bg-white/5 hover:text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
            Encerrar sessão
          </button>
        </form>
      </aside>

      <main className="min-w-0 px-5 py-8 sm:px-8 lg:px-12">
        <header className="mb-8 border-b border-[var(--border)] pb-6">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Crônicas de Erberus</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">{description}</p>
        </header>
        {children}
      </main>
    </div>
  );
}
