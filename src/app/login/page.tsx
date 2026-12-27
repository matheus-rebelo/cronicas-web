import Link from "next/link";
import { PreviewNotice } from "@/components/layout/preview-notice";

export default function LoginPage() {
  return (
    <>
      <PreviewNotice />
      <main className="mx-auto flex min-h-[calc(100vh-37px)] max-w-md flex-col justify-center px-5 py-12">
        <Link href="/" className="text-sm text-[var(--accent)] hover:text-amber-200">← Voltar ao início</Link>
        <section className="mt-6 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Acesso privado</p>
          <h1 className="mt-2 text-3xl font-semibold">Entrar</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            A tela de login está em construção. Nenhum dado será enviado e a autenticação ainda não está conectada ao Supabase.
          </p>

          <form className="mt-7 space-y-4" aria-label="Prévia do formulário de login">
            <label className="block text-sm">
              E-mail
              <input type="email" autoComplete="email" disabled className="mt-2 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 text-[var(--muted)] disabled:cursor-not-allowed" />
            </label>
            <label className="block text-sm">
              Senha
              <input type="password" autoComplete="current-password" disabled className="mt-2 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2.5 text-[var(--muted)] disabled:cursor-not-allowed" />
            </label>
            <button type="button" disabled className="w-full cursor-not-allowed rounded-md bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-[#17150f] opacity-50">
              Autenticação indisponível
            </button>
          </form>
        </section>
      </main>
    </>
  );
}
