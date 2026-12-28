export type AttributeKey = "fisico" | "agilidade" | "mente" | "alma";
export type SkillCategory = "geral" | "marcial";

export const ATTRIBUTE_CATALOG: Array<{ id: AttributeKey; label: string }> = [
  { id: "fisico", label: "Físico" },
  { id: "agilidade", label: "Agilidade" },
  { id: "mente", label: "Mente" },
  { id: "alma", label: "Alma" },
];

export const DIE_CATALOG: Array<{ value: "d4" | "d6" | "d8" | "d10" | "d12"; classification?: string }> = [
  { value: "d4", classification: "Deficiente" },
  { value: "d6", classification: "Padrão" },
  { value: "d8", classification: "Treinado" },
  { value: "d10", classification: "Notável" },
  { value: "d12" },
];

export const INITIAL_ATTRIBUTE_DICE = ["d4", "d6", "d8", "d10"] as const;

export const LEARNING_DICE_BY_MIND: Record<string, readonly string[]> = {
  d4: ["d8", "d8", "d6", "d6"],
  d6: ["d10", "d8", "d6", "d6"],
  d8: ["d10", "d8", "d8", "d6", "d6"],
  d10: ["d10", "d10", "d8", "d8", "d6"],
};

export type ProfileCatalogEntry = {
  id: string;
  name: string;
  description: string;
  abilityId: string;
  ability: string;
  abilityDescription: string;
  initialEssence: string;
};

export const PROFILE_CATALOG: readonly ProfileCatalogEntry[] = [
  {
    id: "impetuoso", name: "Impetuoso",
    description: "O Impetuoso caracteriza-se pela intensidade com que reage aos acontecimentos. Diante de uma ameaça ou desafio, tende a agir imediatamente, confiando em sua iniciativa antes de ponderar todas as possíveis consequências. Sua impetuosidade não implica necessariamente agressividade ou imprudência, mas uma predisposição à ação.",
    abilityId: "impeto", ability: "Ímpeto",
    abilityDescription: "Uma vez por cena, o personagem recebe uma Vantagem na primeira ação realizada para iniciar um conflito ou enfrentar uma ameaça inesperada.",
    initialEssence: "5",
  },
  {
    id: "obstinado", name: "Obstinado",
    description: "O Obstinado caracteriza-se pela determinação com que persegue seus objetivos. Diante de dificuldades, fracassos ou adversidades, tende a persistir em seus esforços, recusando-se a abandonar facilmente aquilo que pretende alcançar. Sua principal qualidade não reside na intensidade de sua primeira ação, mas na capacidade de continuar agindo quando outros desistiriam.",
    abilityId: "perseveranca", ability: "Perseverança",
    abilityDescription: "Uma vez por rodada, ao fracassar em um teste, o personagem recebe uma Vantagem na próxima tentativa de superar a mesma dificuldade utilizando a mesma abordagem.",
    initialEssence: "5",
  },
  {
    id: "adaptativo", name: "Adaptativo",
    description: "O Adaptativo caracteriza-se por sua capacidade de improvisação e pela facilidade com que modifica sua maneira de agir diante das circunstâncias. Em vez de insistir em uma abordagem que considera desfavorável, procura compensar suas limitações utilizando suas melhores qualidades.",
    abilityId: "versatilidade", ability: "Versatilidade",
    abilityDescription: "Antes de realizar um teste de Perícia, o personagem pode substituir o dado do Atributo exigido pelo teste pelo dado de qualquer outro de seus Atributos. A primeira utilização dessa habilidade em cada cena é gratuita. As utilizações subsequentes custam 2 Pontos de Essência cada.",
    initialEssence: "4",
  },
  {
    id: "prudente", name: "Prudente",
    description: "O Prudente caracteriza-se pela cautela com que conduz suas ações. Antes de agir, procura compreender as circunstâncias, avaliar os riscos e preparar-se para as possíveis consequências de suas decisões. Prefere reduzir as incertezas de uma situação a depender exclusivamente da sorte.",
    abilityId: "calculo", ability: "Cálculo",
    abilityDescription: "Durante um combate ou cena de ação, o personagem pode gastar 1 dado de ação para realizar um preparo; com isso, pode utilizar a metade do valor máximo de seu dado de Atributo, acrescida de 1, em vez de rolá-lo. Cálculo = (valor máximo do dado de Atributo ÷ 2) + 1.",
    initialEssence: "3",
  },
  {
    id: "oportunista", name: "Oportunista",
    description: "O Oportunista caracteriza-se pela capacidade de reconhecer e aproveitar as circunstâncias favoráveis que surgem ao seu redor. Em vez de necessariamente tomar a iniciativa, procura identificar o momento mais conveniente para agir, aproveitando as aberturas produzidas pelos acontecimentos e pelas ações de outros indivíduos. Essa característica não implica necessariamente desonestidade ou ausência de princípios morais.",
    abilityId: "brecha", ability: "Brecha",
    abilityDescription: "Uma vez por rodada, quando surgir uma oportunidade, o personagem pode realizar uma ação fora de seu turno, consumindo normalmente os Dados de Ação necessários para executá-la.",
    initialEssence: "3",
  },
];

export type SkillCatalogEntry = {
  id: string;
  name: string;
  attribute: AttributeKey;
  category: SkillCategory;
  description: string;
  specialty?: boolean;
};

export const SKILL_CATALOG: readonly SkillCatalogEntry[] = [
  { id: "atletismo", name: "Atletismo", attribute: "fisico", category: "geral", description: "Representa a capacidade de realizar atividades que exijam força e condicionamento físico, como escalar superfícies, nadar contra correntezas, saltar obstáculos, erguer objetos pesados e superar impedimentos físicos." },
  { id: "resistencia", name: "Resistência", attribute: "fisico", category: "geral", description: "Representa a capacidade de suportar esforços prolongados e condições físicas adversas, como exaustão, privação de sono, fome, sede, temperaturas extremas e outras circunstâncias que comprometam o funcionamento do organismo." },
  { id: "luta", name: "Luta", attribute: "fisico", category: "marcial", description: "Representa a competência em combate desarmado, abrangendo a execução de golpes, agarrões, imobilizações, projeções e outras técnicas de combate corporal." },
  { id: "armas-pesadas", name: "Armas Pesadas", attribute: "fisico", category: "marcial", description: "Representa a capacidade de manejar armas cujo emprego exige força, estabilidade e controle corporal, abrangendo principalmente armas de duas mãos, como grandes espadas, machados, martelos, lanças e alabardas." },
  { id: "acrobacia", name: "Acrobacia", attribute: "agilidade", category: "geral", description: "Representa a capacidade de executar movimentos que exijam equilíbrio, flexibilidade e coordenação corporal, como atravessar superfícies estreitas, amortecer quedas, realizar cambalhotas e superar obstáculos através de movimentos precisos." },
  { id: "furtividade", name: "Furtividade", attribute: "agilidade", category: "geral", description: "Representa a capacidade de evitar ser percebido, movimentando-se silenciosamente, utilizando elementos do ambiente como cobertura e ocultando a própria presença." },
  { id: "prestidigitacao", name: "Prestidigitação", attribute: "agilidade", category: "geral", description: "Representa a capacidade de realizar movimentos manuais precisos e discretos, como furtar pequenos objetos, escondê-los, executar truques de mãos e manipular mecanismos delicados." },
  { id: "cavalgar", name: "Cavalgar", attribute: "agilidade", category: "geral", description: "Representa a capacidade de conduzir e controlar montarias, mantendo-se sobre elas durante deslocamentos, manobras, perseguições e situações de perigo." },
  { id: "armas-leves", name: "Armas Leves", attribute: "agilidade", category: "marcial", description: "Representa a capacidade de manejar armas que dependam principalmente da velocidade, da precisão e da coordenação dos movimentos, como adagas, espadas curtas e outras armas de manejo ágil." },
  { id: "armas-de-disparo", name: "Armas de Disparo", attribute: "agilidade", category: "marcial", description: "Representa a capacidade de utilizar armas que disparam projéteis através de mecanismos ou da tensão de seus componentes, como arcos e bestas." },
  { id: "arremesso", name: "Arremesso", attribute: "agilidade", category: "marcial", description: "Representa a capacidade de lançar objetos e armas com precisão, calculando sua trajetória, distância e direção." },
  { id: "arrombamento", name: "Arrombamento", attribute: "agilidade", category: "geral", description: "Representa a capacidade de manipular fechaduras, trancas e outros mecanismos de segurança através de ferramentas apropriadas, sem necessariamente recorrer à força bruta." },
  { id: "historia", name: "História", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca dos acontecimentos do passado, abrangendo guerras, dinastias, civilizações, personalidades históricas e transformações políticas e culturais." },
  { id: "natureza", name: "Natureza", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca dos ambientes naturais, abrangendo plantas, animais, ecossistemas, fenômenos climáticos e propriedades de substâncias naturais." },
  { id: "medicina", name: "Medicina", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca do funcionamento dos organismos, permitindo identificar enfermidades, diagnosticar ferimentos, aplicar tratamentos e prestar assistência médica." },
  { id: "misticismo", name: "Misticismo", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca das forças sobrenaturais, tradições mágicas, fenômenos inexplicáveis, rituais e entidades de natureza extraordinária. Possuir proficiência em Misticismo não concede, por si só, a capacidade de utilizar magia." },
  { id: "erudicao", name: "Erudição", attribute: "mente", category: "geral", description: "Representa o conhecimento acadêmico e intelectual do personagem, abrangendo filosofia, literatura, teologia, línguas antigas e outras áreas do conhecimento formal." },
  { id: "engenharia", name: "Engenharia", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca da construção e do funcionamento de estruturas, máquinas e mecanismos, permitindo compreender projetos, identificar falhas estruturais e desenvolver soluções técnicas." },
  { id: "sobrevivencia", name: "Sobrevivência", attribute: "mente", category: "geral", description: "Representa a capacidade de subsistir em ambientes naturais, encontrar recursos, preparar abrigos, identificar perigos ambientais e interpretar vestígios deixados por criaturas." },
  { id: "percepcao", name: "Percepção", attribute: "mente", category: "geral", description: "Representa a capacidade de reconhecer estímulos e alterações no ambiente, permitindo identificar ameaças, perceber movimentos, ouvir ruídos e notar elementos que poderiam passar despercebidos." },
  { id: "investigacao", name: "Investigação", attribute: "mente", category: "geral", description: "Representa a capacidade de examinar informações, analisar evidências, estabelecer relações entre acontecimentos e formular conclusões a partir dos elementos disponíveis." },
  { id: "navegacao", name: "Navegação", attribute: "mente", category: "geral", description: "Representa a capacidade de orientar-se geograficamente, interpretar mapas, reconhecer referências naturais e determinar rotas terrestres ou marítimas." },
  { id: "animais", name: "Animais", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca do comportamento animal, permitindo interpretar suas reações, compreender suas necessidades e empregar métodos adequados de manejo, domesticação e adestramento." },
  { id: "manha", name: "Manha", attribute: "mente", category: "geral", description: "Representa o conhecimento prático acerca das dinâmicas sociais dos ambientes urbanos, especialmente aquelas relacionadas ao submundo, às atividades clandestinas e aos costumes das comunidades locais." },
  { id: "oficio", name: "Ofício", attribute: "mente", category: "geral", specialty: true, description: "Representa os conhecimentos técnicos e práticos necessários ao exercício de uma atividade artesanal ou profissional. Ao adquirir proficiência em Ofício, o jogador deverá especificar a atividade que domina. Cada Ofício constitui uma Perícia independente, possuindo seu próprio grau de proficiência. Exemplos: Ofício (Ferraria), Ofício (Carpintaria), Ofício (Ourivesaria), Ofício (Alfaiataria) e Ofício (Couraria)." },
  { id: "comercio", name: "Comércio", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca das atividades mercantis, abrangendo avaliação de mercadorias, preços, administração de recursos, mercados e práticas comerciais." },
  { id: "falsificacao", name: "Falsificação", attribute: "mente", category: "geral", description: "Representa a capacidade de reproduzir documentos, assinaturas, selos, moedas e outros objetos com a intenção de fazê-los passar por exemplares autênticos." },
  { id: "culinaria", name: "Culinária", attribute: "mente", category: "geral", description: "Representa o conhecimento acerca da preparação, conservação e combinação de alimentos, permitindo produzir refeições e aproveitar adequadamente os recursos disponíveis." },
  { id: "persuasao", name: "Persuasão", attribute: "alma", category: "geral", description: "Representa a capacidade de influenciar as decisões de outros indivíduos através de argumentos, apelos emocionais, negociação e convencimento." },
  { id: "enganacao", name: "Enganação", attribute: "alma", category: "geral", description: "Representa a capacidade de induzir outros indivíduos ao erro através de mentiras, dissimulações, omissões e interpretações deliberadamente falsas." },
  { id: "intimidacao", name: "Intimidação", attribute: "alma", category: "geral", description: "Representa a capacidade de exercer pressão sobre outros indivíduos através de ameaças, demonstrações de autoridade, presença imponente ou imposição do medo." },
  { id: "empatia", name: "Empatia", attribute: "alma", category: "geral", description: "Representa a capacidade de compreender as emoções, intenções e motivações de outros indivíduos, interpretando seus comportamentos e reações." },
  { id: "lideranca", name: "Liderança", attribute: "alma", category: "geral", description: "Representa a capacidade de orientar, coordenar e inspirar outros indivíduos, mantendo sua confiança, disciplina e disposição para perseguir objetivos comuns." },
  { id: "etiqueta", name: "Etiqueta", attribute: "alma", category: "geral", description: "Representa a capacidade de comportar-se adequadamente em diferentes ambientes sociais, respeitando convenções, protocolos, hierarquias e costumes." },
  { id: "artes", name: "Artes", attribute: "alma", category: "geral", specialty: true, description: "Representa o domínio de determinada manifestação artística, abrangendo os conhecimentos e técnicas necessários à sua execução. Ao adquirir proficiência em Artes, o jogador deverá especificar a manifestação artística que domina. Cada especialização constitui uma Perícia independente. Exemplos: Artes (Canto), Artes (Dança), Artes (Pintura), Artes (Escultura), Artes (Teatro) e Artes (Alaúde)." },
];

export function learningSkillCatalog(originSkillNames: readonly string[]) {
  const selected = new Set(originSkillNames.map((name) => {
    const normalized = name.trim().toLocaleLowerCase();
    return SKILL_CATALOG.find((entry) => entry.id === name || entry.name.toLocaleLowerCase() === normalized)?.id ?? normalized;
  }));
  return SKILL_CATALOG.filter((entry) => !selected.has(entry.id));
}

export type OriginSkillOption =
  | { type: "skill"; skillId: string }
  | { type: "category"; category: SkillCategory; label: string }
  | { type: "unresolved"; name: string };

export type OriginCatalogEntry = { id: string; name: string; description: string; skillOptions: readonly OriginSkillOption[] };
const skill = (skillId: string): OriginSkillOption => ({ type: "skill", skillId });
const martialChoice: OriginSkillOption = { type: "category", category: "marcial", label: "Perícia Marcial à escolha" };
const unresolvedSkill = (name: string): OriginSkillOption => ({ type: "unresolved", name });

export const ORIGIN_CATALOG: readonly OriginCatalogEntry[] = [
  { id: "nobre", name: "Nobre", description: "Criado em uma família pertencente à nobreza, o personagem cresceu familiarizado com as convenções aristocráticas, recebendo uma educação voltada aos deveres de sua posição social, às relações entre linhagens e à administração de seus domínios.", skillOptions: [skill("etiqueta"), skill("historia"), skill("cavalgar"), skill("lideranca")] },
  { id: "campones", name: "Camponês", description: "Criado em uma comunidade rural, o personagem esteve familiarizado desde cedo com o trabalho braçal, o cultivo da terra, a criação de animais e as adversidades da vida no campo.", skillOptions: [skill("atletismo"), skill("animais"), skill("natureza"), skill("resistencia")] },
  { id: "artesao", name: "Artesão", description: "Criado em meio a oficinas e atividades manufatureiras, o personagem recebeu instrução profissional, desenvolvendo familiaridade com ferramentas, materiais e técnicas de produção.", skillOptions: [skill("oficio"), unresolvedSkill("Destreza Manual"), skill("comercio"), skill("engenharia")] },
  { id: "mercador", name: "Mercador", description: "Criado em meio às atividades mercantis, o personagem adquiriu familiaridade com negociações, avaliação de mercadorias, rotas comerciais e relações com indivíduos de diferentes procedências.", skillOptions: [skill("comercio"), skill("persuasao"), skill("enganacao"), skill("navegacao")] },
  { id: "criminoso", name: "Criminoso", description: "Criado em meio às atividades ilícitas, o personagem aprendeu a sobreviver à margem da lei, desenvolvendo conhecimentos acerca do submundo e dos métodos empregados para evitar as autoridades.", skillOptions: [skill("manha"), skill("furtividade"), skill("arrombamento"), skill("enganacao")] },
  { id: "ermitao", name: "Ermitão", description: "Criado em relativo isolamento, distante dos grandes centros populacionais, o personagem desenvolveu as competências necessárias para subsistir por conta própria e enfrentar as adversidades dos ambientes naturais.", skillOptions: [skill("sobrevivencia"), skill("natureza"), skill("resistencia"), skill("percepcao")] },
  { id: "militar", name: "Militar", description: "Criado em um ambiente marcado pela disciplina militar, o personagem recebeu instrução marcial e adquiriu familiaridade com os esforços físicos, as responsabilidades e as adversidades da vida nas armas.", skillOptions: [martialChoice, skill("atletismo"), skill("resistencia"), skill("lideranca")] },
  { id: "religioso", name: "Religioso", description: "Criado sob a tutela de uma instituição religiosa ou comunidade devocional, o personagem recebeu instrução acerca das tradições espirituais, dos ensinamentos doutrinários e dos deveres de sua formação religiosa.", skillOptions: [skill("misticismo"), skill("erudicao"), skill("empatia"), skill("historia")] },
  { id: "estudioso", name: "Estudioso", description: "Criado em um ambiente que valorizava a instrução e a aquisição de conhecimentos, o personagem teve acesso a livros, tutores ou instituições de ensino, desenvolvendo suas capacidades intelectuais e investigativas.", skillOptions: [skill("erudicao"), skill("investigacao"), skill("historia"), skill("engenharia")] },
  { id: "marginalizado", name: "Marginalizado", description: "Criado à margem das estruturas sociais, o personagem enfrentou circunstâncias de pobreza, abandono ou exclusão, aprendendo a reconhecer perigos, aproveitar oportunidades e subsistir com recursos limitados.", skillOptions: [skill("manha"), skill("percepcao"), skill("sobrevivencia"), skill("furtividade")] },
  { id: "escravo", name: "Escravo", description: "Nascido em cativeiro ou submetido à escravidão durante sua formação, o personagem cresceu privado de sua liberdade e sujeito à vontade de seus senhores. Suas experiências podem envolver trabalhos braçais, serviços domésticos ou atividades especializadas, tendo aprendido a suportar privações e a reconhecer as intenções daqueles ao seu redor.", skillOptions: [skill("resistencia"), skill("atletismo"), skill("empatia"), skill("oficio")] },
];

export type EthnicTalentCatalogEntry = { id: string; name: string; description: string };
export type EthnicityCatalogEntry = { id: string; name: string; description: string; parentId?: string; talentId?: string };

export const ETHNIC_TALENT_CATALOG: readonly EthnicTalentCatalogEntry[] = [
  { id: "sangue-misturado", name: "Sangue Misturado", description: "Recebe um bônus de +2 nos testes de três perícias distintas à sua escolha." },
  { id: "presenca-aristocratica", name: "Presença Aristocrática", description: "Recebe +3 em testes sociais envolvendo autoridade, liderança ou etiqueta." },
  { id: "cavaleiro-nato", name: "Cavaleiro Nato", description: "Recebe +3 em testes de Cavalgar ou Animais (cavalos)." },
  { id: "tradicao-marcial", name: "Tradição Marcial", description: "Recebe +3 em testes de uma perícia de combate à sua escolha." },
  { id: "sagacidade", name: "Sagacidade", description: "Recebe +3 em Manha e Falsificação." },
  { id: "ultimo-a-cair", name: "Último a Cair", description: "Uma vez por dia, quando deveria ficar incapacitado, permanece consciente por mais uma rodada." },
  { id: "filho-das-montanhas", name: "Filho das Montanhas", description: "Recebem +3 em testes de alma para resistir a medo, intimidação e controle mental." },
  { id: "espirito-adaptavel", name: "Espírito Adaptável", description: "Recebe uma perícia de nível regular a mais, a escolha do jogador." },
  { id: "sangue-guerreiro", name: "Sangue Guerreiro", description: "+2 de dano em ataques corpo a corpo." },
];

export const ETHNICITY_CATALOG: readonly EthnicityCatalogEntry[] = [
  { id: "edain", name: "Edaín", description: "Os Edaín chegaram ao oeste de Erberus depois dos Haedrim. Haviam abandonado seu antigo lar, nas terras selvagens do leste, após a destruição de suas moradas por aberrações selvagens e diabólicas. A migração que sua tradição religiosa associa à Terceira Diáspora levou-os a uma região de reinos haedrim enfraquecidos por peste, seca e guerras. O que começou com acolhimento condicionado e serviço militar tornou-se uma expansão territorial e religiosa. Em busca de um novo lar, grupos edaín alcançaram Panteria, chamada Pantharia pelos Haedrim da época. Encontraram ali reinos cuja antiga força já havia sido abalada por crises sucessivas. Sua chegada não produziu, de imediato, uma guerra única entre dois povos: os senhores locais passaram a empregar guerreiros recém-chegados como mercenários, interessados sobretudo em sua habilidade de trabalhar o ferro. Os acordos com os governantes haedrim deram aos Edaín acesso às disputas entre os reinos. Com o tempo, grupos antes vinculados a esses senhores passaram a disputar o domínio das terras onde serviam. As armas de ferro lhes ofereciam uma vantagem, mas a expansão também dependia da fragilidade política dos reinos e das alianças firmadas no próprio território. Assim, a conquista de Panteria foi um processo de campanhas e mudanças de poder, não uma vitória isolada. Para os fiéis de luminares, a nova terra era uma promessa de Isa, o Sol Invencível. Essa crença deu sentido religioso à colonização e à disseminação do luminarismo, acompanhando a conquista e a conversão dos povos encontrados. Trata-se da interpretação edaín de sua chegada: para os habitantes submetidos, o mesmo processo podia significar a perda de governantes, terras e cultos. Depois de consolidar sua presença em Panteria, os Edaín avançaram pelas planícies e estabeleceram novos domínios. Sua expansão, porém, encontrou limites: não alcançaram Dolldurr, ao norte, nem Galard, a oeste. Em outras regiões, como Vhordalia, a ocupação prosseguiu entre resistência haedrim, assentamentos edaín e a formação de novos poderes locais." },
  { id: "edain-alanitas", name: "Alanitas", parentId: "edain", description: "Sofisticados e orgulhosos, é dito que não há como superar a soberba de um Alanita, certamente o maior grupo edaínita.", talentId: "presenca-aristocratica" },
  { id: "edain-arshaitas", name: "Arshaitas", parentId: "edain", description: "Originários da mesma linhagem ancestral dos Guenyitas, os Arshaitas preservaram muitos dos costumes seminômades de seus antepassados. Habitando as vastas planícies de Syoux, cultivam uma forte tradição equestre e valorizam a liberdade, a autonomia e os laços de parentesco.", talentId: "cavaleiro-nato" },
  { id: "edain-guenyitas", name: "Guenyitas", parentId: "edain", description: "Descendentes dos primeiros conquistadores edaínitas de Erberus, os Guenyitas desenvolveram uma sociedade marcada pela disciplina militar, pela devoção religiosa e pelo respeito à hierarquia. São conhecidos por sua versatilidade em combate e por sua longa tradição guerreira.", talentId: "tradicao-marcial" },
  { id: "edain-mrozitas", name: "Mrozitas", parentId: "edain", description: "Entre os grupos edaínitas, esse é o visto com mais desconfiança, os edaín que conquistaram a região de zaphyr adotaram muitos os costumes e praticas religiosas dos Haedrim que ali viviam, embora a linhagem e tradição edaínita tenha sobrevivido, muita coisa ainda ficou. Geralmente são traiçoeiros, desconfiados e sagazes.", talentId: "sagacidade" },
  { id: "edain-zachonitas", name: "Zachonitas", parentId: "edain", description: "Resilientes e apegados a suas tradições, os Zachos (como são chamados por seus irmãos edaínitas), lutam para sobreviver e sua família está sempre acima de tudo.", talentId: "ultimo-a-cair" },
  { id: "haedrim", name: "Haedrim", description: "Os Haedrim foram os primeiros grupos humanos a chegarem em Erberus, com suas: armas de bronze, magia primal e adoração ao deuses monstros; eles causaram o colapso da civilização élfica, praticamente extinguindo essa espécie e tornando sua raça a única dominante do continente." },
  { id: "haedrim-caenar", name: "Caenar", parentId: "haedrim", description: "Um povo da montanha, são conhecidos por serem persuasivos e de grande força de vontade.", talentId: "filho-das-montanhas" },
  { id: "haedrim-galanar", name: "Galanar", parentId: "haedrim", description: "Pricipal grupo étnico do povo Haedrim, chamados de lobos, os Galanares são versáteis, engenhosos e disciplinados.", talentId: "espirito-adaptavel" },
  { id: "haedrim-nhordjar", name: "Nhordjar", parentId: "haedrim", description: "Um povo duro e persistente, são tidos pelos sulistas como selvagens e combatentes implacáveis.", talentId: "sangue-guerreiro" },
  { id: "mestico", name: "Mestiço", description: "Vivendo entre dois mundos, mas sem pertencer verdadeiramente a nenhum deles, os Mestiços descendem de duas etnias distintas, compartilhando características de ambas. A convivência com diferentes tradições e costumes favorece sua capacidade de adaptação.", talentId: "sangue-misturado" },
];

export type TalentCatalogEntry = { name: string; description?: string };
// General talents are outside this increment; ethnic talents are kept in their dedicated catalog above.
export const TALENT_CATALOG: readonly TalentCatalogEntry[] = [];

export type RealmCatalogEntry = { id: string; name: string; description?: string };
// The authorized sources describe a narrative Realm of Origin but do not provide a complete list.
export const REALM_CATALOG: readonly RealmCatalogEntry[] = [];

export type TrainingCatalogEntry = { track: string; abilities: readonly { name: string; description?: string }[] };
// Training is outside Increment 03.3.
export const TRAINING_CATALOG: readonly TrainingCatalogEntry[] = [];

export function findCatalogEntryByIdOrName<T extends { id: string; name: string }>(entries: readonly T[], value: string) {
  const normalized = value.trim().toLocaleLowerCase();
  return entries.find((entry) => entry.id === value || entry.name.toLocaleLowerCase() === normalized);
}

export const DEFENSE_AND_MOVEMENT_BY_AGILITY: Record<string, { defense: string; movement: string }> = {
  d4: { defense: "10", movement: "6 m" },
  d6: { defense: "10", movement: "6 m" },
  d8: { defense: "11", movement: "7,5 m" },
  d10: { defense: "12", movement: "9 m" },
};

export const INITIAL_EQUIPMENT_GUIDE = {
  startingWealth: "40 PO",
  unspentWealth: "Descartado ao concluir a criação.",
  startingMoney: "5 PO",
  moneyRestriction: "Não utilizar durante a criação.",
  conversion: "1 PO = 10 PP = 100 PC",
} as const;
