import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { requireProfile } from "@/lib/auth/profile";
import Link from "next/link";

export default async function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; session_conflict?: string }>;
}) {
  const params = await searchParams;
  if (params.status === "invalid") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Recuperação de senha</p>
          <h1 className="mt-2 text-3xl font-semibold">Link inválido ou expirado</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">O link pode ter expirado ou já ter sido utilizado. Solicite uma nova mensagem e abra o link mais recente.</p>
          <Link href="/login/recuperar" className="mt-5 inline-block text-sm text-[var(--accent)] hover:text-amber-200">Solicitar novo link</Link>
        </section>
      </main>
    );
  }

  await requireProfile();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Conta autenticada</p>
        <h1 className="mt-2 text-3xl font-semibold">Definir nova senha</h1>
        {params.session_conflict === "1" ? <p role="status" className="mt-3 rounded-md border border-amber-700/50 bg-amber-950/20 p-3 text-sm text-amber-100">Este navegador estava conectado a outra conta. O link foi validado e a sessão agora corresponde à conta que solicitou a recuperação.</p> : null}
        <UpdatePasswordForm />
      </section>
    </main>
  );
}
