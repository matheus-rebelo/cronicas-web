import { FormField } from "@/components/ficha/form-field";

export type CatalogOption = { value: string; label: string; description?: string };

export function CatalogSelectField({
  id,
  label,
  value,
  options,
  onChange,
  helpText,
  fallbackLabel = "Valor manual",
  readOnly = false,
}: {
  id: string;
  label: string;
  value: string;
  options: readonly CatalogOption[];
  onChange?: (value: string) => void;
  helpText?: string;
  fallbackLabel?: string;
  readOnly?: boolean;
}) {
  const selected = options.find((option) => option.value === value);

  return (
    <div className="space-y-2">
      <label htmlFor={`${id}-catalog`} className="block text-sm">
        Sugestões do catálogo{helpText ? <span title={helpText} aria-label={helpText} className="ml-1 inline-grid h-4 w-4 place-items-center rounded-full border border-[var(--border)] text-[10px] text-[var(--accent)]">i</span> : null}
        <select
          id={`${id}-catalog`}
          value={selected?.value ?? "__manual__"}
          disabled={readOnly}
          onChange={onChange ? (event) => { if (event.target.value !== "__manual__") onChange(event.target.value); } : undefined}
          className="mt-1.5 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)] disabled:opacity-60"
        >
          <option value="__manual__">{options.length ? fallbackLabel : "Catálogo sem entradas documentadas"}</option>
          {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <FormField id={id} label={label} value={value} onChange={readOnly ? undefined : onChange} readOnly={readOnly} />
      {selected?.description ? <p className="text-xs leading-5 text-[var(--muted)]">{selected.description}</p> : null}
    </div>
  );
}
