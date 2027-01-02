"use client";

import { useEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent } from "react";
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

function SearchableCatalogField({
  id,
  label,
  value,
  displayValue,
  selected,
  options,
  onChange,
  helpText,
  readOnly,
}: {
  id: string;
  label: string;
  value: string;
  displayValue: string;
  selected?: CatalogOption;
  options: readonly CatalogOption[];
  onChange?: (value: string) => void;
  helpText?: string;
  readOnly: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lastCommittedValue = useRef(value);
  const [inputValue, setInputValue] = useState(displayValue);
  const [filter, setFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [placement, setPlacement] = useState<"above" | "below">("below");
  const listId = `${id}-catalog-listbox`;
  const filtered = useMemo(() => {
    const term = filter.trim().toLocaleLowerCase();
    if (!term) return options;
    return options.filter((option) => [option.label, option.value, option.group ?? "", ...(option.aliases ?? []), option.description ?? ""]
      .some((candidate) => candidate.toLocaleLowerCase().includes(term)));
  }, [filter, options]);

  useEffect(() => {
    if (lastCommittedValue.current === value) return;
    lastCommittedValue.current = value;
    setInputValue(displayValue);
    setFilter("");
    setActiveIndex(-1);
    setOpen(false);
  }, [displayValue, value]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;
    document.getElementById(`${listId}-option-${activeIndex}`)?.scrollIntoView?.({ block: "nearest" });
  }, [activeIndex, listId, open]);

  function choose(option: CatalogOption) {
    lastCommittedValue.current = option.value;
    setInputValue(option.label);
    setFilter("");
    setActiveIndex(-1);
    setOpen(false);
    onChange?.(option.value);
  }

  function resetAndOpen() {
    const bounds = rootRef.current?.getBoundingClientRect();
    if (bounds) {
      const spaceBelow = window.innerHeight - bounds.bottom;
      const spaceAbove = bounds.top;
      setPlacement(spaceBelow < Math.min(window.innerHeight * 0.6, 416) && spaceAbove > spaceBelow ? "above" : "below");
    }
    setFilter("");
    setActiveIndex(-1);
    setOpen(true);
  }

  function handleChange(next: string) {
    const match = options.find((option) => option.label === next || option.value === next || option.aliases?.includes(next));
    const nextValue = match?.value ?? next;
    lastCommittedValue.current = nextValue;
    setInputValue(next);
    setFilter(next);
    setActiveIndex(next ? 0 : -1);
    setOpen(true);
    onChange?.(nextValue);
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.relatedTarget instanceof Node && event.currentTarget.contains(event.relatedTarget)) return;
    window.setTimeout(() => {
      if (!rootRef.current?.contains(document.activeElement)) setOpen(false);
    }, 120);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => filtered.length === 0 ? -1 : Math.min(current + 1, filtered.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((current) => filtered.length === 0 ? -1 : current <= 0 ? filtered.length - 1 : current - 1);
    } else if (event.key === "Enter" && open) {
      event.preventDefault();
      if (activeIndex >= 0 && filtered[activeIndex]) choose(filtered[activeIndex]);
      else setOpen(false);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className="relative min-w-0" onBlur={handleBlur}>
      <label htmlFor={id} className="block text-sm text-[var(--foreground)]">
        {label}{helpText ? <span title={helpText} aria-label={helpText} className="ml-1 inline-grid h-5 w-5 place-items-center rounded-full border border-[var(--border)] text-[11px] text-[var(--accent)]">i</span> : null}
        <input
          id={id}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={open && activeIndex >= 0 && filtered[activeIndex] ? `${listId}-option-${activeIndex}` : undefined}
          value={inputValue}
          readOnly={readOnly}
          autoComplete="off"
          spellCheck={false}
          onFocus={() => {
            if (readOnly) return;
            // Opening always starts from the full eligible option set, not stale text/filter state.
            resetAndOpen();
          }}
          onClick={() => {
            if (readOnly || open) return;
            // Focus does not fire again after selecting an option while the input stays focused.
            resetAndOpen();
          }}
          onChange={readOnly ? undefined : (event) => handleChange(event.currentTarget.value)}
          onKeyDown={handleKeyDown}
          className="mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] read-only:text-[var(--muted)]"
        />
      </label>
      {open && !readOnly ? <div style={{ maxHeight: "min(60dvh, 26rem)" }} className={`absolute inset-x-0 z-40 max-h-[60vh] overflow-y-auto overscroll-contain rounded-md border border-[var(--border)] bg-[var(--surface-raised)] py-1 shadow-xl ${placement === "above" ? "bottom-full mb-1" : "top-full mt-1"}`}>
        <p role="status" className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--surface-raised)] px-3 py-1 text-[11px] text-[var(--muted)]">{filtered.length ? `${filtered.length} opções · role para ver a lista completa` : "Nenhuma opção encontrada. O valor digitado pode ser mantido manualmente."}</p>
        <div id={listId} role="listbox" aria-label={`${label} — ${filtered.length} opções do catálogo`}>
          {filtered.map((option, index) => (
            <div
              id={`${listId}-option-${index}`}
              key={option.value}
              role="option"
              aria-selected={option.value === selected?.value}
              onPointerDown={(event: PointerEvent<HTMLDivElement>) => { if (event.pointerType === "mouse") event.preventDefault(); }}
              onClick={() => choose(option)}
              className={`min-h-11 cursor-pointer px-3 py-2 text-sm ${index === activeIndex ? "bg-[var(--accent)]/15 text-[var(--foreground)]" : "text-[var(--muted)] hover:bg-white/5 hover:text-[var(--foreground)]"}`}
            >
              <span className="block">{option.label}</span>
              {option.group ? <span className="mt-0.5 block text-xs text-[var(--muted)]">{option.group}</span> : null}
            </div>
          ))}
        </div>
      </div> : null}
    </div>
  );
}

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
        <SearchableCatalogField
          id={id}
          label={label}
          value={value}
          displayValue={displayValue}
          selected={selected}
          options={options}
          onChange={readOnly ? undefined : onFieldChange}
          helpText={helpText}
          readOnly={readOnly}
        />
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
