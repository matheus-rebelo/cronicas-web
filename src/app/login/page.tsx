import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentProfile, dashboardForRole } from "@/lib/auth/profile";

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ auth_error?: string }> }) {
  const params = await searchParams;
  const profile = await getCurrentProfile();
  if (profile && params.auth_error !== "callback") redirect(dashboardForRole(profile.role));

  if (profile) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Acesso privado</p>
          <h1 className="mt-2 text-3xl font-semibold">Não foi possível validar o link</h1>
          <p role="alert" className="mt-3 text-sm leading-6 text-[var(--muted)]">O link de autenticação não trouxe uma credencial válida. Solicite uma nova mensagem ou continue para seu painel.</p>
          <Link href={dashboardForRole(profile.role)} className="mt-5 inline-block text-sm text-[var(--accent)] hover:text-amber-200">Ir ao painel</Link>
        </section>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <Link href="/" className="text-sm text-[var(--accent)] hover:text-amber-200">← Voltar ao início</Link>
      <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Acesso privado</p>
        <h1 className="mt-2 text-3xl font-semibold">Entrar</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Acesso somente por conta criada ou convidada pelo responsável. Não há cadastro público.
        </p>
        {params.auth_error === "callback" ? <p role="alert" className="mt-4 rounded-md border border-red-900/70 bg-red-950/20 p-3 text-sm text-red-200">Não foi possível validar o link. Solicite uma nova mensagem ao mestre ou abra o link de recuperação mais recente.</p> : null}
        <LoginForm />
      </section>
    </main>
  );
}
