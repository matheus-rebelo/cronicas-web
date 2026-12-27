import {
  ATTRIBUTE_CATALOG,
  DIE_CATALOG,
  DEFENSE_AND_MOVEMENT_BY_AGILITY,
  INITIAL_EQUIPMENT_GUIDE,
  INITIAL_ATTRIBUTE_DICE,
  LEARNING_DICE_BY_MIND,
  PROFILE_CATALOG,
} from "@/data/rpg-catalogs";

export function CreationGuide({ onClose }: { onClose: () => void }) {
  return (
    <aside aria-labelledby="creation-guide-title" className="rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-raised)] p-5 shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Referência</p>
          <h2 id="creation-guide-title" className="mt-1 text-xl font-semibold">Guia de Criação</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar guia de criação" className="rounded-md border border-[var(--border)] px-2.5 py-1 text-sm hover:border-[var(--accent)]">Fechar</button>
      </div>

      <div className="mt-5 max-h-[70vh] space-y-5 overflow-y-auto pr-2 text-sm leading-6">
        <section>
          <h3 className="font-semibold text-[var(--accent)]">Sistema das Crônicas · Nível 1</h3>
          <p>Use as etapas como orientação. O preenchimento permanece manual e pode ser ajustado pelo mestre.</p>
        </section>

        <section><h3 className="font-semibold">1. Conceito</h3><p>Defina nome, idade, aparência, personalidade, procedência, histórico, motivações e objetivos.</p></section>

        <section>
          <h3 className="font-semibold">2. Atributos</h3>
          <p>Distribua cada dado inicial uma vez entre os atributos documentados:</p>
          <p className="mt-1">{ATTRIBUTE_CATALOG.map((attribute) => attribute.label).join(", ")}</p>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="border-b border-[var(--border)] text-[var(--muted)]"><th className="py-1">Dado</th><th>Classificação</th></tr></thead>
            <tbody>{INITIAL_ATTRIBUTE_DICE.map((value) => {
              const classification = DIE_CATALOG.find((die) => die.value === value)?.classification;
              return <tr key={value} className="border-b border-[var(--border)]/60"><td className="py-1 font-semibold tabular-nums">{value}</td><td>{classification}</td></tr>;
            })}</tbody>
          </table>
        </section>

        <section><h3 className="font-semibold">3. Etnia</h3><p>Escolha uma etnia, registre o talento correspondente e faça escolhas adicionais exigidas pelo talento, quando houver. Catálogo de etnias e talentos ainda não consta no documento de regras disponível.</p></section>

        <section>
          <h3 className="font-semibold">4. Origem</h3>
          <p>Escolha uma origem e o reino de formação. Entre as quatro perícias disponibilizadas pela origem, atribua d10 a uma e d8 a outra. A lista de origens/perícias ainda não está transcrita no catálogo disponível.</p>
        </section>

        <section>
          <h3 className="font-semibold">5. Perícias de aprendizado</h3>
          <p>Use esta distribuição como referência conforme Mente; não modifica entradas já preenchidas.</p>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="border-b border-[var(--border)] text-[var(--muted)]"><th className="py-1">Mente</th><th>Dados disponíveis</th></tr></thead>
            <tbody>{Object.entries(LEARNING_DICE_BY_MIND).map(([mind, dice]) => <tr key={mind} className="border-b border-[var(--border)]/60"><td className="py-1 font-semibold tabular-nums">{mind}</td><td className="tabular-nums">{dice.join(", ")}</td></tr>)}</tbody>
          </table>
          <p className="mt-2">Perícias não treinadas usam d4. Ofício e Artes identificam a especialidade no nome.</p>
        </section>

        <section>
          <h3 className="font-semibold">6. Perfil</h3>
          <p>O perfil informa habilidade e PE inicial como referência; selecionar o perfil não altera valores automaticamente.</p>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="border-b border-[var(--border)] text-[var(--muted)]"><th className="py-1">Perfil</th><th>Habilidade</th><th>PE</th></tr></thead>
            <tbody>{PROFILE_CATALOG.map((profile) => <tr key={profile.name} className="border-b border-[var(--border)]/60"><td className="py-1">{profile.name}</td><td>{profile.ability}</td><td className="tabular-nums">{profile.initialEssence}</td></tr>)}</tbody>
          </table>
        </section>

        <section><h3 className="font-semibold">7. Treinamento</h3><p>Escolha três habilidades entre as trilhas. Podem pertencer a trilhas diferentes e são independentes da habilidade de perfil. A lista de trilhas/habilidades ainda não está transcrita.</p></section>
        <section><h3 className="font-semibold">8. Crenças e princípios</h3><p>Registre crenças religiosas, valores e princípios que orientam as decisões do personagem.</p></section>

        <section>
          <h3 className="font-semibold">9. Características secundárias</h3>
          <p>Referências; não são aplicadas automaticamente. Use o maior valor do dado de atributo ao consultar uma fórmula.</p>
          <ul className="mt-1 list-inside list-disc text-xs">
            <li>PV: Físico × 3 + Alma.</li>
            <li>PE: conforme perfil.</li>
            <li>PM: 10 + Alma + eventuais bônus.</li>
            <li>DA: 3 por rodada.</li>
          </ul>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="border-b border-[var(--border)] text-[var(--muted)]"><th className="py-1">Agilidade</th><th>Defesa</th><th>Deslocamento</th></tr></thead>
            <tbody>{Object.entries(DEFENSE_AND_MOVEMENT_BY_AGILITY).map(([agility, values]) => <tr key={agility} className="border-b border-[var(--border)]/60"><td className="py-1 tabular-nums">{agility}</td><td className="tabular-nums">{values.defense}</td><td className="tabular-nums">{values.movement}</td></tr>)}</tbody>
          </table>
        </section>

        <section>
          <h3 className="font-semibold">10. Equipamentos</h3>
          <p>{INITIAL_EQUIPMENT_GUIDE.startingWealth} de Patrimônio Inicial para adquirir pertences; {INITIAL_EQUIPMENT_GUIDE.unspentWealth.toLowerCase()} Dinheiro Inicial: {INITIAL_EQUIPMENT_GUIDE.startingMoney}, {INITIAL_EQUIPMENT_GUIDE.moneyRestriction.toLowerCase()}</p>
          <p className="mt-1">Conversão: {INITIAL_EQUIPMENT_GUIDE.conversion}. O mestre pode ajustar os valores conforme a campanha.</p>
        </section>

        <section><h3 className="font-semibold">11. Revisão</h3><p>Confira atributos, perícias, talentos, habilidades, características secundárias, equipamentos e informações narrativas antes de concluir a ficha.</p></section>
      </div>
    </aside>
  );
}
