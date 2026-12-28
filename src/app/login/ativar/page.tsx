import Link from "next/link";
import { redirect } from "next/navigation";
import { ActivateAccountForm } from "@/components/auth/activate-account-form";
import { hasRecentAccountActivationVerification, readAccountActivationStatus } from "@/lib/auth/account-activation";
import { readPlayerDisplayName } from "@/lib/auth/player-management";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentProfile } from "@/lib/auth/profile";

export default async function ActivateAccountPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; session_conflict?: string }>;
}) {
  const params = await searchParams;
  const profile = await getCurrentProfile();

  if (params.status === "invalid" || params.status === "setup-error") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Ativação de conta</p>
          <h1 className="mt-2 text-3xl font-semibold">{params.status === "invalid" ? "Link inválido ou expirado" : "Ativação não concluída"}</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            {params.status === "invalid"
              ? "Este link não pôde ser validado ou já foi utilizado. Peça ao mestre para enviar um novo link seguro."
              : "A identidade ou o estado da conta não pôde ser confirmado. Peça ao mestre para revisar o cadastro ou enviar um novo link de ativação."}
          </p>
          <Link href="/login" className="mt-5 inline-block text-sm text-[var(--accent)] hover:text-amber-200">Voltar ao login</Link>
        </section>
      </main>
    );
  }

  if (profile?.role === "mestre") redirect("/mestre");

  if (!profile) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Ativação de conta</p>
          <h1 className="mt-2 text-3xl font-semibold">Valide seu convite</h1>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            Abra o link de convite recebido por e-mail neste navegador para validar a conta antes de definir a senha.
          </p>
          <Link href="/login" className="mt-5 inline-block text-sm text-[var(--accent)] hover:text-amber-200">Voltar ao login</Link>
        </section>
      </main>
    );
  }

  if (profile.role !== "jogador") redirect("/mestre");

  let activationStatus: "pending" | "active" | "inconsistent" = "inconsistent";
  let initialDisplayName = "";
  let activationVerified = false;
  try {
    const result = await createAdminClient().auth.admin.getUserById(profile.id);
    if (!result.error && result.data.user?.id.toLowerCase() === profile.id.toLowerCase()) {
      activationStatus = readAccountActivationStatus(result.data.user.app_metadata);
      activationVerified = hasRecentAccountActivationVerification(result.data.user.app_metadata);
      initialDisplayName = readPlayerDisplayName(result.data.user.user_metadata) ?? "";
    }
  } catch {
    activationStatus = "inconsistent";
  }

  if (activationStatus === "active") redirect("/jogador");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent)]">Ativação de conta</p>
        <h1 className="mt-2 text-3xl font-semibold">Configuração inicial</h1>
        {activationStatus === "pending" && activationVerified ? (
          <>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">Confirme seu nome de exibição e defina uma senha. Sua conta existente será ativada; nenhum usuário novo será criado.</p>
            <ActivateAccountForm initialDisplayName={initialDisplayName} sessionConflict={params.session_conflict === "1"} />
          </>
        ) : (
          <>
          <p className="mt-3 text-sm leading-6 text-amber-100">
            {activationStatus === "pending"
              ? "Abra o link de ativação mais recente recebido por e-mail neste navegador. A sessão, sozinha, não valida o convite."
              : "O perfil existe, mas o estado da conta não pôde ser confirmado. Peça ao mestre para reenviar um link de ativação ou revisar o cadastro."}
          </p>
            <Link href="/login" className="mt-5 inline-block text-sm text-[var(--accent)] hover:text-amber-200">Voltar ao login</Link>
          </>
        )}
      </section>
    </main>
  );
}
