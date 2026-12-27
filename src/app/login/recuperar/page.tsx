import Link from "next/link";
import { RecoveryForm } from "@/components/auth/recovery-form";

export default function RecoverAccessPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <Link href="/login" className="text-sm text-[var(--accent)] hover:text-amber-200">← Voltar ao login</Link>
      <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Acesso privado</p>
        <h1 className="mt-2 text-3xl font-semibold">Recuperar senha</h1>
        <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
          Se o e-mail corresponder a uma conta, enviaremos instruções para redefinir a senha.
        </p>
        <RecoveryForm />
      </section>
    </main>
  );
}
