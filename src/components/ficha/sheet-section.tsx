import { SectionCard } from "@/components/ui/section-card";

type SheetSectionProps = {
  title: string;
  description: string;
};

export function SheetSection({ title, description }: SheetSectionProps) {
  return (
    <SectionCard title={title}>
      <p className="text-sm leading-6 text-[var(--muted)]">{description}</p>
      <p className="mt-3 rounded-md border border-dashed border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)]">
        Conteúdo indisponível: ainda não há dados conectados.
      </p>
    </SectionCard>
  );
}
