import {
  ATTRIBUTE_CATALOG,
  DIE_CATALOG,
  DEFENSE_AND_MOVEMENT_BY_AGILITY,
  ADDITIONAL_LANGUAGES_BY_MIND,
  DIALECT_CATALOG,
  ETHNIC_GROUP_CATALOG,
  ETHNICITY_CATALOG,
  ETHNIC_TALENT_CATALOG,
  INITIAL_EQUIPMENT_GUIDE,
  INITIAL_ATTRIBUTE_DICE,
  LEARNING_DICE_BY_MIND,
  ORIGIN_CATALOG,
  PROFILE_CATALOG,
  REALM_CATALOG,
  SKILL_CATALOG,
  TRAINING_ABILITY_CATALOG,
  TRAINING_CATALOG,
} from "@/data/rpg-catalogs";

export function CreationGuide({ onClose }: { onClose: () => void }) {
  return (
    <aside aria-labelledby="creation-guide-title" className="rounded-xl border border-[var(--accent)]/40 bg-[var(--surface-raised)] p-5 shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--accent)]">Referência</p>
          <h2 id="creation-guide-title" className="mt-1 text-xl font-semibold">Guia de Criação</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar guia de criação" className="min-h-11 min-w-11 rounded-md border border-[var(--border)] px-3 py-2 text-sm hover:border-[var(--accent)]">Fechar</button>
      </div>

      <div className="mt-5 max-h-[70vh] max-h-[70dvh] space-y-5 overflow-y-auto overscroll-contain pr-2 text-sm leading-6">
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

        <section>
          <h3 className="font-semibold">3. Etnia</h3>
          <p>Escolha uma etnia ou ramificação e registre manualmente o talento documentado. A seleção não concede nem preenche talentos automaticamente.</p>
          <p className="mt-1 text-xs">Grupos: {ETHNIC_GROUP_CATALOG.map((group) => `${group.name} (${ETHNICITY_CATALOG.filter((entry) => entry.groupId === group.id).map((entry) => entry.name).join(", ")})`).join("; ")}. Mestiço permanece como classificação própria.</p>
          <p className="mt-1 text-xs">{ETHNIC_TALENT_CATALOG.length} talentos étnicos têm descrição consultável diretamente na ficha.</p>
        </section>

        <section>
          <h3 className="font-semibold">4. Origem</h3>
          <p>Escolha uma origem e o reino no qual o personagem cresceu e recebeu formação. Entre as quatro opções da origem, escolha duas: uma com d10 (Ótimo) e outra com d8 (Bom). As perícias não são concedidas automaticamente.</p>
          <p className="mt-1 text-xs">Origens documentadas: {ORIGIN_CATALOG.map((entry) => entry.name).join(", ")}.</p>
          <p className="mt-1 text-xs">Reinos disponíveis: {REALM_CATALOG.map((entry) => entry.name).join(", ")}. O campo também aceita entrada manual.</p>
        </section>

        <section>
          <h3 className="font-semibold">Idiomas</h3>
          <p>Como orientação de criação, personagens provenientes do Império recebem conhecimento da Língua Imperial e de um dialeto nativo determinado pela formação cultural. Esses conhecimentos devem ser registrados manualmente; não são inferidos por etnia ou reino.</p>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="border-b border-[var(--border)] text-[var(--muted)]"><th className="py-1">Mente</th><th>Idiomas adicionais de referência</th></tr></thead>
            <tbody>{Object.entries(ADDITIONAL_LANGUAGES_BY_MIND).map(([mind, count]) => <tr key={mind} className="border-b border-[var(--border)]/60"><td className="py-1 font-semibold tabular-nums">{mind}</td><td className="tabular-nums">{count}</td></tr>)}</tbody>
          </table>
          <p className="mt-2">Língua Imperial; famílias Goëdrim ({DIALECT_CATALOG.filter((dialect) => dialect.languageId === "goedrim").map((dialect) => dialect.name).join(", ")}) e Fanari ({DIALECT_CATALOG.filter((dialect) => dialect.languageId === "fanari").map((dialect) => dialect.name).join(", ")}).</p>
          <details className="mt-2 text-xs"><summary className="cursor-pointer">Compreensão linguística</summary><p className="mt-1">O conhecimento de um dialeto permite ao personagem compreender parcialmente os demais dialetos pertencentes à mesma língua. Em situações que envolvam expressões desconhecidas, construções complexas ou dificuldades de comunicação, o mestre poderá solicitar um teste de Mente + Erudição. O conhecimento de um dialeto não implica o domínio dos demais dialetos de sua língua. Esta é uma referência informativa; a ficha não executa testes ou compreensão automaticamente.</p></details>
        </section>

        <section>
          <h3 className="font-semibold">5. Perícias de aprendizado</h3>
          <p>Use esta distribuição como referência conforme Mente; não modifica entradas já preenchidas.</p>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="border-b border-[var(--border)] text-[var(--muted)]"><th className="py-1">Mente</th><th>Dados disponíveis</th></tr></thead>
            <tbody>{Object.entries(LEARNING_DICE_BY_MIND).map(([mind, dice]) => <tr key={mind} className="border-b border-[var(--border)]/60"><td className="py-1 font-semibold tabular-nums">{mind}</td><td className="tabular-nums">{dice.join(", ")}</td></tr>)}</tbody>
          </table>
          <p className="mt-2">Perícias não treinadas usam d4. A ficha oferece busca por nome e descrição; as opções ficam organizadas por atributo. Ofício e Artes recebem área de atuação no próprio nome.</p>
          <div className="mt-2 space-y-1">{ATTRIBUTE_CATALOG.map((attribute) => <details key={attribute.id}><summary className="cursor-pointer text-xs">{attribute.label} · {SKILL_CATALOG.filter((entry) => entry.attribute === attribute.id).length} perícias</summary><p className="mt-1 text-xs">{SKILL_CATALOG.filter((entry) => entry.attribute === attribute.id).map((entry) => `${entry.name}${entry.category === "marcial" ? " (Marcial)" : ""}`).join(" · ")}</p></details>)}</div>
        </section>

        <section>
          <h3 className="font-semibold">6. Perfil</h3>
          <p>O perfil informa habilidade e PE inicial como referência; selecionar o perfil não altera valores automaticamente.</p>
          <table className="mt-2 w-full text-left text-xs">
            <thead><tr className="border-b border-[var(--border)] text-[var(--muted)]"><th className="py-1">Perfil</th><th>Habilidade</th><th>PE</th></tr></thead>
            <tbody>{PROFILE_CATALOG.map((profile) => <tr key={profile.id} className="border-b border-[var(--border)]/60"><td className="py-1">{profile.name}</td><td>{profile.ability}</td><td className="tabular-nums">{profile.initialEssence}</td></tr>)}</tbody>
          </table>
          <div className="mt-2 space-y-1">{PROFILE_CATALOG.map((profile) => <details key={profile.id}><summary className="cursor-pointer text-xs">{profile.name} · descrição e habilidade</summary><p className="mt-1 text-xs">{profile.description} Habilidade — {profile.ability}: {profile.abilityDescription}</p></details>)}</div>
        </section>

        <section>
          <h3 className="font-semibold">7. Treinamento</h3>
          <p>A orientação documentada para personagens de nível 1 é escolher três habilidades. Elas podem vir de trilhas diferentes e são independentes da habilidade de perfil. A ficha permite escolhas adicionais e mantém requisitos como consulta, sem bloqueios automáticos.</p>
          <div className="mt-2 space-y-1">{TRAINING_CATALOG.map((track) => <details key={track.id}><summary className="cursor-pointer text-xs">{track.track} · {track.abilityIds.length} habilidades</summary><p className="mt-1 text-xs">{track.description}</p><ul className="mt-1 list-inside list-disc text-xs">{track.abilityIds.map((abilityId) => TRAINING_ABILITY_CATALOG.find((ability) => ability.id === abilityId)).filter((ability) => ability !== undefined).map((ability) => <li key={ability.id}>{ability.name} — Nível {ability.level}{ability.cost ? ` · ${ability.cost}` : ability.type === "passiva" ? " · Passiva" : ""}</li>)}</ul></details>)}</div>
        </section>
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
