import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/login-form";
import { getCurrentProfile, dashboardForRole } from "@/lib/auth/profile";

export default async function LoginPage() {
  const profile = await getCurrentProfile();
  if (profile) redirect(dashboardForRole(profile.role));

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <Link href="/" className="text-sm text-[var(--accent)] hover:text-amber-200">← Voltar ao início</Link>
      <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Acesso privado</p>
        <h1 className="mt-2 text-3xl font-semibold">Entrar</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Acesso somente por conta criada ou convidada pelo responsável. Não há cadastro público.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
