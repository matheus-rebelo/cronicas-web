"use client";

import { useActionState, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { PlayerAccountSelect } from "@/components/ficha/player-account-select";
import {
  assignCharacterToPlayerAction,
  updatePlayerDisplayNameAction,
  invitePlayerAction,
  resendPlayerActivationAction,
  revokePlayerAccessAction,
  sendPlayerPasswordRecoveryAction,
} from "@/app/mestre/jogadores/actions";
import type { PlayerDirectory } from "@/lib/characters/player-directory";

const initialInviteState = { message: null, error: null };

export function PlayerManagementPanel({ players, unassignedCharacters }: PlayerDirectory) {
  const router = useRouter();
  const [inviteState, inviteFormAction, invitePending] = useActionState(invitePlayerAction, initialInviteState);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [linkTargets, setLinkTargets] = useState<Record<string, string>>({});
  const [editingNameFor, setEditingNameFor] = useState<string | null>(null);
  const [nameDraft, setNameDraft] = useState("");
  const [namePending, setNamePending] = useState(false);
  const filteredPlayers = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    if (!query) return players;
    return players.filter((player) => `${player.displayName} ${player.email ?? ""}`.toLocaleLowerCase().includes(query));
  }, [players, search]);

  async function setPlayerLink(characterId: string, playerId: string | null) {
    setBusyKey(characterId);
    setError(null);
    setMessage(null);
    try {
      const result = await assignCharacterToPlayerAction({ characterId, playerId });
      setError(result.error);
      setMessage(result.message);
      if (!result.error) router.refresh();
    } catch {
      setError("Não foi possível atualizar o vínculo. Tente novamente.");
    } finally {
      setBusyKey(null);
    }
  }

  async function revokePlayer(playerId: string, displayName: string) {
    if (!window.confirm(`Revogar o acesso de ${displayName}? A conta será removida do Supabase Auth, seus PJs serão desvinculados e as fichas/dados serão preservados. Essa ação não pode ser desfeita aqui.`)) return;
    setBusyKey(playerId);
    setError(null);
    setMessage(null);
    try {
      const result = await revokePlayerAccessAction(playerId);
      setError(result.error);
      setMessage(result.message);
      if (!result.error) router.refresh();
    } catch {
      setError("Não foi possível revogar o acesso. Tente novamente.");
    } finally {
      setBusyKey(null);
    }
  }

  async function sendAccountLink(playerId: string, kind: "activation" | "recovery") {
    setBusyKey(playerId);
    setError(null);
    setMessage(null);
    try {
      const result = kind === "activation"
        ? await resendPlayerActivationAction(playerId)
        : await sendPlayerPasswordRecoveryAction(playerId);
      setError(result.error);
      setMessage(result.message);
      if (!result.error) router.refresh();
    } catch {
      setError("Não foi possível enviar o link. Tente novamente.");
    } finally {
      setBusyKey(null);
    }
  }

  async function saveDisplayName(playerId: string) {
    setNamePending(true);
    setError(null);
    setMessage(null);
    try {
      const result = await updatePlayerDisplayNameAction({ playerId, displayName: nameDraft });
      setError(result.error);
      setMessage(result.message);
      if (!result.error) {
        setEditingNameFor(null);
        router.refresh();
      }
    } catch {
      setError("Não foi possível atualizar o nome de exibição.");
    } finally {
      setNamePending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
        <h2 className="text-lg font-semibold">Convidar jogador</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">O convite é enviado por e-mail. A conta criada pelo fluxo de convite recebe papel de jogador.</p>
        <form action={inviteFormAction} className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
          <label className="block text-sm">Nome para exibição (opcional)
            <input name="displayName" maxLength={120} autoComplete="name" className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-sm focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
          </label>
          <label className="block text-sm">E-mail
            <input name="email" type="email" autoComplete="email" required maxLength={254} className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-sm focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
          </label>
          <button type="submit" disabled={invitePending} className="min-h-11 rounded-md bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[#17150f] hover:bg-amber-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-wait disabled:opacity-60">{invitePending ? "Enviando…" : "Enviar convite"}</button>
        </form>
        {inviteState.error ? <p role="alert" className="mt-3 text-sm text-red-300">{inviteState.error}</p> : null}
        {inviteState.message ? <p role="status" className="mt-3 text-sm text-emerald-200">{inviteState.message}</p> : null}
      </section>

      {error ? <p role="alert" className="text-sm text-red-300">{error}</p> : null}
      {message ? <p role="status" className="text-sm text-emerald-200">{message}</p> : null}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Jogadores ({filteredPlayers.length})</h2>
            <p className="mt-1 text-xs text-[var(--muted)]">E-mails são exibidos somente nesta área autenticada do mestre.</p>
          </div>
          <label className="block w-full text-sm sm:max-w-sm">Pesquisar por nome ou e-mail
            <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-sm focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
          </label>
        </div>

        {filteredPlayers.length === 0 ? <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">{players.length === 0 ? "Nenhum perfil de jogador disponível." : "Nenhum jogador corresponde à pesquisa."}</div> : null}

        <div className="grid gap-4 xl:grid-cols-2">
          {filteredPlayers.map((player) => <article key={player.id} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-3">
              <div className="min-w-0">
                {editingNameFor === player.id ? (
                  <form onSubmit={(event) => { event.preventDefault(); void saveDisplayName(player.id); }} className="flex flex-wrap items-center gap-2">
                    <input value={nameDraft} onChange={(event) => setNameDraft(event.target.value)} maxLength={120} autoFocus aria-label="Nome de exibição" className="min-h-11 min-w-40 rounded-md border border-[var(--border)] bg-black/20 px-2 py-1.5 text-sm focus-visible:ring-2 focus-visible:ring-[var(--accent)]" />
                    <button type="submit" disabled={namePending} className="min-h-11 px-2 text-xs text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:opacity-50">{namePending ? "Salvando…" : "Salvar"}</button>
                    <button type="button" disabled={namePending} onClick={() => setEditingNameFor(null)} className="min-h-11 px-2 text-xs text-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">Cancelar</button>
                  </form>
                ) : (
                  <div className="flex items-center gap-2">
                    <h3 className="break-words text-base font-semibold">{player.displayName || player.email || "Conta sem nome/e-mail"}</h3>
                    <button type="button" disabled={!player.profilePresent} onClick={() => {
                      setNameDraft(player.displayName ?? "");
                      setEditingNameFor(player.id);
                      setError(null);
                      setMessage(null);
                    }} className="min-h-11 rounded px-2 py-1 text-xs text-[var(--muted)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-40" aria-label={`Editar nome de exibição de ${player.displayName || player.email || "jogador"}`} title="Editar nome de exibição">Editar nome</button>
                  </div>
                )}
                <p className="mt-1 break-all text-xs text-[var(--muted)]">{player.email ?? "E-mail indisponível"}</p>
                <p className={`mt-2 inline-flex rounded-md border px-2 py-1 text-xs ${player.status === "active" ? "border-emerald-800 text-emerald-200" : player.status === "inconsistent" ? "border-red-900 text-red-300" : "border-amber-800 text-amber-200"}`}>
                  {player.status === "active" ? "Conta ativa" : player.status === "pending" ? "Convite pendente" : player.status === "awaiting-activation" ? "Aguardando ativação" : "Cadastro inconsistente"}
                </p>
                <p className="mt-2 text-xs text-[var(--muted)]">{player.characters.length} PJ{player.characters.length === 1 ? "" : "s"} vinculado{player.characters.length === 1 ? "" : "s"}</p>
              </div>
              <div className="flex flex-wrap justify-end gap-2">
                {player.status === "active" ? (
                  <button type="button" disabled={busyKey !== null} onClick={() => void sendAccountLink(player.id, "recovery")} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Enviar recuperação</button>
                ) : (
                  <button type="button" disabled={busyKey !== null} onClick={() => void sendAccountLink(player.id, "activation")} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Enviar novo link de ativação</button>
                )}
                <button type="button" disabled={busyKey !== null} onClick={() => void revokePlayer(player.id, player.displayName || player.email || "jogador")} className="rounded-md border border-red-900/70 px-3 py-2 text-xs text-red-300 hover:bg-red-950/30 disabled:opacity-50">Revogar acesso</button>
              </div>
            </header>

            {player.characters.length > 0 ? <ul className="mt-3 space-y-2">
              {player.characters.map((character) => <li key={character.id} className="rounded-md border border-[var(--border)]/70 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">{character.name}</span>
                  <span className="text-xs text-[var(--muted)]">{character.status}</span>
                </div>
                <div className="mt-2 flex flex-wrap items-end gap-2">
                  <div className="min-w-44 flex-1">
                    <PlayerAccountSelect
                      value={linkTargets[character.id] ?? player.id}
                      options={players}
                      onChange={(value) => setLinkTargets((current) => ({ ...current, [character.id]: value }))}
                    />
                  </div>
                  <button type="button" disabled={busyKey !== null || !(linkTargets[character.id] ?? player.id) || (linkTargets[character.id] ?? player.id) === player.id} onClick={() => void setPlayerLink(character.id, linkTargets[character.id] ?? player.id)} className="rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Transferir</button>
                  <button type="button" disabled={busyKey !== null} onClick={() => void setPlayerLink(character.id, null)} className="rounded-md px-3 py-2 text-xs text-red-300 hover:bg-red-950/30 disabled:opacity-50">Desvincular</button>
                </div>
              </li>)}
            </ul> : <p className="mt-3 text-sm text-[var(--muted)]">Nenhum PJ vinculado.</p>}

            {unassignedCharacters.length > 0 ? <div className="mt-4 border-t border-[var(--border)] pt-3">
              <label className="block text-xs text-[var(--muted)]">Vincular PJ sem jogador
                <select value={linkTargets[`new:${player.id}`] ?? ""} onChange={(event) => setLinkTargets((current) => ({ ...current, [`new:${player.id}`]: event.target.value }))} className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--surface-raised)] px-2 py-2 text-xs text-[var(--foreground)]">
                  <option value="">Selecionar PJ</option>
                  {unassignedCharacters.map((character) => <option key={character.id} value={character.id}>{character.name}</option>)}
                </select>
              </label>
              <button type="button" disabled={busyKey !== null || !linkTargets[`new:${player.id}`]} onClick={() => {
                const characterId = linkTargets[`new:${player.id}`];
                if (characterId) void setPlayerLink(characterId, player.id);
              }} className="mt-2 rounded-md border border-[var(--border)] px-3 py-2 text-xs hover:border-[var(--accent)] disabled:opacity-50">Vincular PJ</button>
            </div> : null}
          </article>)}
        </div>
      </section>

      {unassignedCharacters.length > 0 ? <p className="text-xs text-[var(--muted)]">{unassignedCharacters.length} PJ{unassignedCharacters.length === 1 ? "" : "s"} sem vínculo disponível{unassignedCharacters.length === 1 ? "" : "is"} para atribuição.</p> : null}
    </div>
  );
}
