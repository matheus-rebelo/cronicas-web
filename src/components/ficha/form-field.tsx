import { InfoHint } from "@/components/ui/info-hint";

type FormFieldProps = {
  id: string;
  label: string;
  value: string;
  onChange?: (value: string) => void;
  multiline?: boolean;
  readOnly?: boolean;
  inputMode?: "text" | "decimal";
  helpText?: string;
};

const controlClass =
  "mt-1.5 min-h-11 w-full rounded-md border border-[var(--border)] bg-black/20 px-3 py-2 text-base md:text-sm text-[var(--foreground)] outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] read-only:text-[var(--muted)] tabular-nums";

export function FormField({ id, label, value, onChange, multiline = false, readOnly = false, inputMode = "text", helpText }: FormFieldProps) {
  return (
    <label htmlFor={id} className="block text-sm text-[var(--foreground)]">
      {label}{helpText ? <InfoHint text={helpText} /> : null}
      {multiline ? (
        <textarea
          id={id}
          value={value}
          readOnly={readOnly}
          onChange={onChange ? (event) => onChange(event.target.value) : undefined}
          rows={4}
          className={`${controlClass} resize-y`}
        />
      ) : (
        <input
          id={id}
          value={value}
          readOnly={readOnly}
          inputMode={inputMode}
          onChange={onChange ? (event) => onChange(event.target.value) : undefined}
          className={`${controlClass} ${inputMode === "decimal" ? "text-base font-semibold" : ""}`}
        />
      )}
    </label>
  );
}
