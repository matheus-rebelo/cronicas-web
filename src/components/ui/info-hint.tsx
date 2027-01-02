export function InfoHint({ text }: { text: string }) {
  return (
    <span className="group relative inline-flex align-middle">
      <button
        type="button"
        aria-label={`Informação: ${text}`}
        title={text}
        className="ml-1 inline-grid min-h-11 min-w-11 place-items-center rounded-full border border-[var(--border)] text-[11px] text-[var(--accent)] hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
      >
        i
      </button>
      <span role="tooltip" className="pointer-events-none absolute bottom-full left-0 z-20 mb-2 hidden w-60 rounded-md border border-[var(--border)] bg-[var(--surface-raised)] p-2 text-xs leading-5 text-[var(--foreground)] shadow-lg group-hover:block group-focus-within:block">
        {text}
      </span>
    </span>
  );
}
