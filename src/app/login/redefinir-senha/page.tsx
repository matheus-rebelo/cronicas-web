import { UpdatePasswordForm } from "@/components/auth/update-password-form";
import { requireProfile } from "@/lib/auth/profile";

export default async function UpdatePasswordPage() {
  await requireProfile();

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Conta autenticada</p>
        <h1 className="mt-2 text-3xl font-semibold">Definir nova senha</h1>
        <UpdatePasswordForm />
      </section>
    </main>
  );
}
