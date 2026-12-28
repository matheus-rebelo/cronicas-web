import { FormField } from "@/components/ficha/form-field";

export type CatalogOption = {
  value: string;
  label: string;
  description?: string;
  aliases?: readonly string[];
  group?: string;
  trackId?: string;
  level?: number;
  cost?: string;
  type?: string;
};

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
  const selected = options.find((option) => option.value === value || option.aliases?.includes(value));
  const selectedValue = selected?.value ?? "__manual__";
  const displayValue = selected?.label ?? value;
  const onFieldChange = (next: string) => {
    const match = options.find((option) => option.label === next || option.aliases?.includes(next));
    onChange?.(match?.value ?? next);
  };

  return (
    <div className="space-y-2">
      {options.length > 12 ? (
        <label htmlFor={id} className="block text-sm text-[var(--foreground)]">
          {label}{helpText ? <span title={helpText} aria-label={helpText} className="ml-1 inline-grid h-4 w-4 place-items-center rounded-full border border-[var(--border)] text-[10px] text-[var(--accent)]">i</span> : null}
          <input
            id={id}
            list={`${id}-catalog-options`}
            value={displayValue}
            readOnly={readOnly}
            onChange={readOnly ? undefined : (event) => onFieldChange(event.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] read-only:text-[var(--muted)]"
          />
          <datalist id={`${id}-catalog-options`}>
            {options.map((option) => <option key={option.value} value={option.label} label={[option.group, option.description].filter(Boolean).join(" · ")} />)}
          </datalist>
        </label>
      ) : (
        <>
          <label htmlFor={`${id}-catalog`} className="block text-sm">
            Sugestões do catálogo{helpText ? <span title={helpText} aria-label={helpText} className="ml-1 inline-grid h-4 w-4 place-items-center rounded-full border border-[var(--border)] text-[10px] text-[var(--accent)]">i</span> : null}
            <select
              id={`${id}-catalog`}
              value={selectedValue}
              disabled={readOnly}
              onChange={onChange ? (event) => { if (event.target.value !== "__manual__") onChange(event.target.value); } : undefined}
              className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] disabled:opacity-60"
            >
              <option value="__manual__">{options.length ? fallbackLabel : "Catálogo sem entradas documentadas"}</option>
              {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          </label>
          <FormField id={id} label={label} value={displayValue} onChange={readOnly ? undefined : onFieldChange} readOnly={readOnly} />
        </>
      )}
      {selected?.group ? <p className="text-xs text-[var(--muted)]">{selected.group}</p> : null}
      {selected?.description ? <details className="text-xs text-[var(--muted)]"><summary className="cursor-pointer">Consultar descrição</summary><p className="mt-1 leading-5">{selected.description}</p></details> : null}
    </div>
  );
}
