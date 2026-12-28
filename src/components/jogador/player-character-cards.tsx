import Link from "next/link";
import type { PlayerCharacterCard } from "@/lib/characters/player-dashboard";

export function PlayerCharacterCards({ characters }: { characters: readonly PlayerCharacterCard[] }) {
  if (characters.length === 0) {
    return <p className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5 text-sm text-[var(--muted)]">O mestre ainda não disponibilizou uma ficha para esta conta.</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {characters.map((character) => <article key={character.id} className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
        <Link href={`/jogador/personagens/${character.id}`} className="group block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]">
          <div className="grid aspect-[3/4] max-h-[28rem] w-full place-items-center overflow-hidden bg-black/20">
            {character.signedUrl ? (
              // Private portraits use short-lived signed URLs; their Storage policy still checks access.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={character.signedUrl} alt={`Retrato de ${character.name}`} className="h-full w-full object-contain" />
            ) : <span className="px-4 text-center font-[var(--font-cinzel)] text-lg text-[var(--muted)]">Sem retrato</span>}
          </div>
          <div className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-3">
              <h2 className="min-w-0 break-words font-[var(--font-cinzel)] text-xl font-semibold group-hover:text-[var(--accent)]">{character.name}</h2>
              <span className="shrink-0 rounded-md border border-[var(--border)] px-2 py-1 text-xs tabular-nums text-[var(--muted)]">Nível {character.level || "—"}</span>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2">
              {([ ["Etnia", character.ethnicity], ["Origem", character.origin], ["Perfil", character.profile] ] as const).map(([label, value]) => <div key={label} className="min-w-0">
                <dt className="text-xs text-[var(--muted)]">{label}</dt>
                <dd className="break-words">{value || "—"}</dd>
              </div>)}
            </dl>
            <p className="border-t border-[var(--border)] pt-3 text-sm text-[var(--accent)]">Abrir ficha →</p>
          </div>
        </Link>
      </article>)}
    </div>
  );
}
