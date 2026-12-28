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

export type EthnicGroupCatalogEntry = { id: string; name: string; description: string };
export type EthnicTalentCatalogEntry = { id: string; name: string; description: string };
export type EthnicityCatalogEntry = { id: string; name: string; description: string; groupId?: string; talentId?: string };

export const ETHNIC_GROUP_CATALOG: readonly EthnicGroupCatalogEntry[] = [
  { id: "edain", name: "Edaín", description: "Os Edaín chegaram ao oeste de Erberus depois dos Haedrim. Haviam abandonado seu antigo lar, nas terras selvagens do leste, após a destruição de suas moradas por aberrações selvagens e diabólicas. A migração que sua tradição religiosa associa à Terceira Diáspora levou-os a uma região de reinos haedrim enfraquecidos por peste, seca e guerras. O que começou com acolhimento condicionado e serviço militar tornou-se uma expansão territorial e religiosa. Em busca de um novo lar, grupos edaín alcançaram Panteria, chamada Pantharia pelos Haedrim da época. Encontraram ali reinos cuja antiga força já havia sido abalada por crises sucessivas. Sua chegada não produziu, de imediato, uma guerra única entre dois povos: os senhores locais passaram a empregar guerreiros recém-chegados como mercenários, interessados sobretudo em sua habilidade de trabalhar o ferro. Os acordos com os governantes haedrim deram aos Edaín acesso às disputas entre os reinos. Com o tempo, grupos antes vinculados a esses senhores passaram a disputar o domínio das terras onde serviam. As armas de ferro lhes ofereciam uma vantagem, mas a expansão também dependia da fragilidade política dos reinos e das alianças firmadas no próprio território. Assim, a conquista de Panteria foi um processo de campanhas e mudanças de poder, não uma vitória isolada. Para os fiéis de luminares, a nova terra era uma promessa de Isa, o Sol Invencível. Essa crença deu sentido religioso à colonização e à disseminação do luminarismo, acompanhando a conquista e a conversão dos povos encontrados. Trata-se da interpretação edaín de sua chegada: para os habitantes submetidos, o mesmo processo podia significar a perda de governantes, terras e cultos. Depois de consolidar sua presença em Panteria, os Edaín avançaram pelas planícies e estabeleceram novos domínios. Sua expansão, porém, encontrou limites: não alcançaram Dolldurr, ao norte, nem Galard, a oeste. Em outras regiões, como Vhordalia, a ocupação prosseguiu entre resistência haedrim, assentamentos edaín e a formação de novos poderes locais." },
  { id: "haedrim", name: "Haedrim", description: "Os Haedrim foram os primeiros grupos humanos a chegarem em Erberus, com suas: armas de bronze, magia primal e adoração ao deuses monstros; eles causaram o colapso da civilização élfica, praticamente extinguindo essa espécie e tornando sua raça a única dominante do continente." },
];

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
  { id: "edain-alanitas", name: "Alanitas", groupId: "edain", description: "Sofisticados e orgulhosos, é dito que não há como superar a soberba de um Alanita, certamente o maior grupo edaínita.", talentId: "presenca-aristocratica" },
  { id: "edain-arshaitas", name: "Arshaitas", groupId: "edain", description: "Originários da mesma linhagem ancestral dos Guenyitas, os Arshaitas preservaram muitos dos costumes seminômades de seus antepassados. Habitando as vastas planícies de Syoux, cultivam uma forte tradição equestre e valorizam a liberdade, a autonomia e os laços de parentesco.", talentId: "cavaleiro-nato" },
  { id: "edain-guenyitas", name: "Guenyitas", groupId: "edain", description: "Descendentes dos primeiros conquistadores edaínitas de Erberus, os Guenyitas desenvolveram uma sociedade marcada pela disciplina militar, pela devoção religiosa e pelo respeito à hierarquia. São conhecidos por sua versatilidade em combate e por sua longa tradição guerreira.", talentId: "tradicao-marcial" },
  { id: "edain-mrozitas", name: "Mrozitas", groupId: "edain", description: "Entre os grupos edaínitas, esse é o visto com mais desconfiança, os edaín que conquistaram a região de zaphyr adotaram muitos os costumes e praticas religiosas dos Haedrim que ali viviam, embora a linhagem e tradição edaínita tenha sobrevivido, muita coisa ainda ficou. Geralmente são traiçoeiros, desconfiados e sagazes.", talentId: "sagacidade" },
  { id: "edain-zachonitas", name: "Zachonitas", groupId: "edain", description: "Resilientes e apegados a suas tradições, os Zachos (como são chamados por seus irmãos edaínitas), lutam para sobreviver e sua família está sempre acima de tudo.", talentId: "ultimo-a-cair" },
  { id: "haedrim-caenar", name: "Caenar", groupId: "haedrim", description: "Um povo da montanha, são conhecidos por serem persuasivos e de grande força de vontade.", talentId: "filho-das-montanhas" },
  { id: "haedrim-galanar", name: "Galanar", groupId: "haedrim", description: "Pricipal grupo étnico do povo Haedrim, chamados de lobos, os Galanares são versáteis, engenhosos e disciplinados.", talentId: "espirito-adaptavel" },
  { id: "haedrim-nhordjar", name: "Nhordjar", groupId: "haedrim", description: "Um povo duro e persistente, são tidos pelos sulistas como selvagens e combatentes implacáveis.", talentId: "sangue-guerreiro" },
  { id: "mestico", name: "Mestiço", description: "Vivendo entre dois mundos, mas sem pertencer verdadeiramente a nenhum deles, os Mestiços descendem de duas etnias distintas, compartilhando características de ambas. A convivência com diferentes tradições e costumes favorece sua capacidade de adaptação.", talentId: "sangue-misturado" },
];

export type TalentCatalogEntry = { name: string; description?: string };
// General talents are outside this increment; ethnic talents are kept in their dedicated catalog above.
export const TALENT_CATALOG: readonly TalentCatalogEntry[] = [];

export type RealmCatalogEntry = { id: string; name: string; description?: string };
export const REALM_CATALOG: readonly RealmCatalogEntry[] = [
  { id: "galard", name: "Galard" },
  { id: "lancastilla", name: "Lancastilla" },
  { id: "vhordalia", name: "Vhordalia" },
  { id: "zaphyr", name: "Zaphyr" },
  { id: "panteria", name: "Panteria" },
  { id: "syoux", name: "Syoux" },
  { id: "dolldurr", name: "Dolldurr" },
  { id: "caeryon", name: "Caeryon" },
  { id: "ilhas-negras", name: "Ilhas Negras" },
];

export type LanguageCatalogEntry = { id: string; name: string; type: "language" | "family"; memberIds: readonly string[] };
export type DialectCatalogEntry = { id: string; name: string; languageId: string };

export const LANGUAGE_CATALOG: readonly LanguageCatalogEntry[] = [
  { id: "imperial", name: "Imperial", type: "language", memberIds: [] },
  { id: "goedrim", name: "Goëdrim", type: "family", memberIds: ["caenori", "galanor", "njordum"] },
  { id: "fanari", name: "Fanari", type: "family", memberIds: ["alanar", "zachonyr", "mrozhain", "guenyar"] },
];

export const DIALECT_CATALOG: readonly DialectCatalogEntry[] = [
  { id: "caenori", name: "Caenori", languageId: "goedrim" },
  { id: "galanor", name: "Galanor", languageId: "goedrim" },
  { id: "njordum", name: "Njordüm", languageId: "goedrim" },
  { id: "alanar", name: "Alanar", languageId: "fanari" },
  { id: "zachonyr", name: "Zachonyr", languageId: "fanari" },
  { id: "mrozhain", name: "Mrozhain", languageId: "fanari" },
  { id: "guenyar", name: "Guenyar", languageId: "fanari" },
];

export const ADDITIONAL_LANGUAGES_BY_MIND: Readonly<Record<string, number>> = {
  d4: 0,
  d6: 1,
  d8: 2,
  d10: 3,
  d12: 4,
};

export type TrainingCatalogEntry = { id: string; track: string; description: string; abilityIds: readonly string[] };
export type TrainingAbilityType = "passiva" | "não especificado";
export type TrainingAbilityCatalogEntry = {
  id: string;
  name: string;
  trackId: string;
  level: number;
  description: string;
  type?: TrainingAbilityType;
  cost?: string;
  effects?: readonly string[];
  requirements?: readonly string[];
  conditions?: readonly string[];
};

export const TRAINING_CATALOG: readonly TrainingCatalogEntry[] = [
  { id: "artista", track: "Artista", description: "A Trilha do Artista compreende o domínio da expressão artística como instrumento de influência sobre outros indivíduos. Seus treinamentos envolvem técnicas de apresentação, interpretação e manipulação das emoções e da atenção de seu público. Através de manifestações como música, poesia, dança e atuação, o personagem pode inspirar seus companheiros, despertar sentimentos, conquistar a atenção de uma audiência e influenciar a disposição daqueles que o cercam.", abilityIds: ["chamativo", "ultimo-ato"] },
  { id: "cacador", track: "Caçador", description: "A Trilha do Caçador compreende os conhecimentos e técnicas necessários à localização, perseguição e captura de criaturas. Seus treinamentos envolvem a interpretação de rastros, a compreensão do comportamento de suas presas, a preparação de armadilhas e o aproveitamento das características do ambiente. Suas habilidades permitem ao personagem preparar o terreno, antecipar os movimentos de suas presas e empregar os recursos disponíveis em seu favor.", abilityIds: ["rastreador", "armadilharia"] },
  { id: "curandeiro", track: "Curandeiro", description: "A Trilha do Curandeiro compreende os conhecimentos e procedimentos destinados à preservação da vida e à recuperação dos enfermos e feridos. Seus treinamentos abrangem o tratamento de lesões, a preparação de remédios, a estabilização de indivíduos gravemente feridos e a realização de procedimentos médicos especializados. Suas habilidades não dependem necessariamente de forças sobrenaturais, fundamentando-se no conhecimento dos organismos e na aplicação de técnicas medicinais.", abilityIds: ["reanimacao", "curativo-perfeito"] },
  { id: "erudito", track: "Erudito", description: "A Trilha do Erudito compreende o aperfeiçoamento das capacidades intelectuais e dos métodos de aquisição, interpretação e aplicação do conhecimento. Seus treinamentos envolvem técnicas de memorização, investigação, dedução, pesquisa e aprendizado. Suas habilidades permitem ao personagem compreender informações complexas, estabelecer relações entre conhecimentos distintos e encontrar soluções fundamentadas em sua formação intelectual.", abilityIds: ["conhecimento-enciclopedico", "instrucao"] },
  { id: "homem-de-armas", track: "Homem de Armas", description: "A Trilha do Homem de Armas compreende o domínio das armas e das técnicas de combate armado. Seus treinamentos abrangem diferentes estilos de luta, posturas ofensivas e defensivas, aproveitamento de aberturas e execução de golpes especializados. Seus conhecimentos podem ser encontrados entre soldados, cavaleiros, mercenários, gladiadores e outros indivíduos que dedicam parte de suas vidas ao aperfeiçoamento das artes marciais.", abilityIds: ["golpe-pesado", "golpe-veloz"] },
  { id: "ladrao", track: "Ladrão", description: "A Trilha do Ladrão compreende técnicas de furtividade, subterfúgio e exploração das vulnerabilidades alheias. Seus treinamentos abrangem a ocultação da própria presença, a manipulação discreta de objetos, a infiltração e a execução de ações contra adversários desprevenidos. Embora frequentemente associadas às atividades criminosas, suas habilidades também são empregadas por espiões, assassinos, batedores e outros indivíduos que dependem da discrição para desempenhar suas funções.", abilityIds: ["ataque-furtivo", "maos-ligeiras"] },
  { id: "lutador", track: "Lutador", description: "A Trilha do Lutador compreende o domínio do próprio corpo como instrumento de combate. Seus treinamentos envolvem o condicionamento físico, a execução de golpes desarmados, agarrões, projeções, imobilizações e técnicas destinadas a subjugar adversários. Suas habilidades permitem ao personagem explorar a força, o equilíbrio e a movimentação corporal, tanto para superar seus oponentes quanto para resistir às suas investidas.", abilityIds: ["combo-de-golpes", "punhos-de-ferro-i"] },
];

export const TRAINING_ABILITY_CATALOG: readonly TrainingAbilityCatalogEntry[] = [
  { id: "chamativo", name: "Chamativo", trackId: "artista", level: 1, cost: "1 PE", description: "O personagem poderá realizar uma manifestação artística para concentrar sobre si a atenção dos indivíduos presentes. Enquanto mantiver a apresentação, os testes realizados para perceber atividades discretas que ocorram fora de seu foco de atenção sofrerão uma Desvantagem.", effects: ["Concentra sobre si a atenção dos indivíduos presentes.", "Testes para perceber atividades discretas fora do foco de atenção sofrem uma Desvantagem enquanto a apresentação é mantida."], conditions: ["Enquanto mantiver a apresentação."] },
  { id: "ultimo-ato", name: "Último Ato", trackId: "artista", level: 1, cost: "2 PE", description: "Ao presenciar o fracasso de um aliado, o personagem poderá encorajá-lo a realizar uma nova tentativa, desde que a ação ainda seja possível. Essa nova tentativa recebe uma Vantagem.", effects: ["Permite ao aliado realizar uma nova tentativa, que recebe uma Vantagem."], conditions: ["Ao presenciar o fracasso de um aliado.", "A ação ainda deve ser possível."] },
  { id: "rastreador", name: "Rastreador", trackId: "cacador", level: 1, cost: "1 PE", description: "O personagem recebe uma Vantagem nos testes realizados para rastrear seus alvos.", effects: ["Recebe uma Vantagem nos testes realizados para rastrear seus alvos."] },
  { id: "armadilharia", name: "Armadilharia", trackId: "cacador", level: 1, type: "passiva", description: "O personagem adquire os conhecimentos necessários para confeccionar e instalar armadilhas.", effects: ["Adquire os conhecimentos necessários para confeccionar e instalar armadilhas."] },
  { id: "reanimacao", name: "Reanimação", trackId: "curandeiro", level: 1, type: "passiva", description: "O personagem recebe uma Vantagem nos testes realizados para reanimar um indivíduo que se encontre sob a condição Morrendo.", effects: ["Recebe uma Vantagem nos testes realizados para reanimar um indivíduo sob a condição Morrendo."] },
  { id: "curativo-perfeito", name: "Curativo Perfeito", trackId: "curandeiro", level: 1, type: "passiva", description: "Ao realizar o tratamento de ferimentos de um indivíduo, o personagem poderá acrescentar 1d6 à quantidade de Vitalidade recuperada.", effects: ["Pode acrescentar 1d6 à quantidade de Vitalidade recuperada ao tratar ferimentos."], conditions: ["Ao realizar o tratamento de ferimentos de um indivíduo."] },
  { id: "conhecimento-enciclopedico", name: "Conhecimento Enciclopédico", trackId: "erudito", level: 1, cost: "1 PE", description: "Ao realizar um teste de uma Perícia de conhecimento na qual não possua proficiência, o personagem poderá utilizar 1d6 em vez de 1d4 como seu dado de Perícia.", effects: ["Pode utilizar 1d6 em vez de 1d4 como dado de Perícia."], conditions: ["Teste de uma Perícia de conhecimento na qual o personagem não possua proficiência."] },
  { id: "instrucao", name: "Instrução", trackId: "erudito", level: 1, cost: "1 PE", description: "Quando o erudito orientar outro personagem na realização de uma atividade relacionada a raciocínio, ele poderá conceder ao aliado uma vantagem nesse teste.", effects: ["Pode conceder ao aliado uma vantagem nesse teste."], conditions: ["Orientar outro personagem na realização de uma atividade relacionada a raciocínio."] },
  { id: "golpe-pesado", name: "Golpe Pesado", trackId: "homem-de-armas", level: 1, cost: "1 PE", description: "O personagem acrescenta 1d6 ao dano causado por seu ataque.", effects: ["Acrescenta 1d6 ao dano causado pelo ataque."] },
  { id: "golpe-veloz", name: "Golpe Veloz", trackId: "homem-de-armas", level: 1, cost: "1 PE", description: "O personagem pode realizar um segundo ataque durante seu turno, desde que ainda possua os Dados de Ação necessários para executá-lo.", effects: ["Pode realizar um segundo ataque durante seu turno."], requirements: ["Ainda possuir os Dados de Ação necessários para executar o segundo ataque."] },
  { id: "ataque-furtivo", name: "Ataque Furtivo", trackId: "ladrao", level: 1, type: "passiva", description: "Para usar essa habilidade o personagem deve ter ao seu alcance um local próprio para servir de esconderijo, caso não tenha não será capaz de usá-la. Após se dirigir ao esconderijo o jogador deve rolar um teste de Esconder-se contra a Percepção do inimigo, caso seja bem sucedido, o inimigo estará desprevenido contra ele, caso não, o inimigo saberá a sua posição. Com inimigo desprevenido contra o personagem, os dados contra ele concederão um bônus de +2d6 de dano.", effects: ["Com o inimigo desprevenido contra o personagem, os dados contra ele concederão um bônus de +2d6 de dano."], requirements: ["Ter ao alcance um local próprio para servir de esconderijo."], conditions: ["Após dirigir-se ao esconderijo, realizar teste de Esconder-se contra Percepção do inimigo.", "Se bem-sucedido, o inimigo fica desprevenido; se não, o inimigo sabe a posição do personagem."] },
  { id: "maos-ligeiras", name: "Mãos Ligeiras", trackId: "ladrao", level: 1, type: "passiva", description: "O personagem recebe uma Vantagem nos testes realizados para furtar ou ocultar objetos discretamente.", effects: ["Recebe uma Vantagem nos testes realizados para furtar ou ocultar objetos discretamente."] },
  { id: "combo-de-golpes", name: "Combo de Golpes", trackId: "lutador", level: 1, cost: "1 PE", description: "O personagem pode desferir um golpe físico a mais durante seu turno, caso possua dados de ação.", effects: ["Pode desferir um golpe físico a mais durante seu turno."], requirements: ["Possuir dados de ação para o golpe adicional."] },
  { id: "punhos-de-ferro-i", name: "Punhos de Ferro I", trackId: "lutador", level: 1, type: "passiva", description: "Os ataques desarmados do lutador passam a causar +1d6 de dano em todos os seus ataques desarmados.", effects: ["Ataques desarmados passam a causar +1d6 de dano."] },
];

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

export type EquipmentCatalogEntry = {
  id: string;
  name: string;
  category: string;
  price: string;
  description?: string;
};

export type WeaponCatalogEntry = {
  id: string;
  name: string;
  category: "Armas Leves" | "Armas Pesadas" | "Armas de Disparo" | "Armas de Arremesso";
  damage: string;
  damageType: string;
  range?: string;
  properties: readonly string[];
  price: string;
};
export type WeaponPropertyCatalogEntry = { id: string; name: string; description: string };
export type DamageTypeCatalogEntry = { id: string; name: string; description: string };

export type ArmorCatalogEntry = { id: string; name: string; durability: number; absorption: number; absorptionLimit: number; price: string };
export type ShieldCatalogEntry = { id: string; name: string; durability: number; blockBonus: string; minimumPhysique: string; price: string };
export type ServiceCatalogEntry = { id: string; name: string; category: string; unit: string; price: string };

export const WEAPON_PROPERTY_CATALOG: readonly WeaponPropertyCatalogEntry[] = [
  { id: "ocultavel", name: "Ocultável", description: "O personagem recebe uma Vantagem em testes de Agilidade + Prestidigitação realizados para esconder uma arma com essa propriedade. Identificá-la poderá exigir um Teste Resistido contra Mente + Percepção." },
  { id: "arremessavel", name: "Arremessável", description: "A arma pode ser utilizada em ataques corpo a corpo e à distância através do arremesso. Quando arremessada, utiliza Agilidade + Arremesso, mantendo seu dado e tipo de dano. O alcance corresponde ao catálogo; após o arremesso, precisa ser recuperada." },
  { id: "versatil", name: "Versátil", description: "Pode ser empunhada com uma ou ambas as mãos. Com ambas, o dado aumenta uma categoria: 1d4 para 1d6, 1d6 para 1d8, 1d8 para 1d10 e 1d10 para 1d12. O aumento está limitado a 1d12; ambas as mãos impedem empunhar simultaneamente escudo ou outro equipamento." },
  { id: "duas-maos", name: "Duas Mãos", description: "Exige ambas as mãos para realizar ataques. Enquanto utilizada, o personagem não poderá empunhar simultaneamente escudo ou outro equipamento." },
  { id: "alcance", name: "Alcance", description: "Permite ataques corpo a corpo contra adversários a até 3 metros. Não transforma esses ataques em ataques à distância." },
  { id: "recarga", name: "Recarga", description: "Precisa ser preparada após cada disparo. Recarregar consome 1 DA e exige munição apropriada e as mãos necessárias." },
  { id: "sangrante", name: "Sangrante", description: "Ao realizar um Acerto Crítico com uma arma Sangrante que cause dano à Vitalidade após absorção da armadura, provoca um nível de Sangramento; se o adversário já estiver Sangrando, a intensidade aumenta um nível." },
];

export const DAMAGE_TYPE_CATALOG: readonly DamageTypeCatalogEntry[] = [
  { id: "cortante", name: "Cortante", description: "Dano provocado por superfícies afiadas que rasgam ou seccionam tecidos, como espadas, sabres e machados. Pode causar lacerações, cortes profundos, hemorragias e, em circunstâncias extremas, perda de membros. Ferimentos Cortantes possuem maior associação com Sangrando." },
  { id: "perfurante", name: "Perfurante", description: "Dano que concentra a força do ataque em uma ponta que penetra os tecidos, como lanças, adagas, flechas e virotes. Pode causar perfurações profundas, lesões em órgãos internos e hemorragias internas ou externas. Pode estar associado a Sangrando, mesmo sem manifestação visível." },
  { id: "contundente", name: "Contundente", description: "Dano que transfere força por impacto, comprimindo ou deformando os tecidos. É característico de maças, martelos, clavas, bastões e ataques desarmados. Pode causar contusões, fraturas, traumatismos e comprometimento temporário das capacidades motoras, associado a Atordoado e Desorientado." },
];

export const ARMOR_CATALOG_RULES: readonly string[] = [
  "A cada 2 pontos de Durabilidade consumidos, o dano é reduzido em quantidade equivalente à Absorção da armadura.",
  "É possível consumir vários pontos de Durabilidade por ataque, respeitando a Durabilidade disponível e o Limite de Absorção.",
  "A Durabilidade consumida em diferentes ataques na mesma rodada conta conjuntamente para o Limite de Absorção. Ao alcançá-lo, não absorve novos danos até o início da próxima rodada.",
  "A Durabilidade não é recuperada automaticamente ao término de rodada, cena ou descanso. Com Durabilidade inferior a 2, a armadura perde capacidade de absorver dano até ser reparada.",
  "Reparos exigem Ofício apropriado, ferramentas, materiais, recursos e tempo; custo e duração dependem da armadura e dos danos. A Durabilidade não pode ultrapassar o máximo.",
  "Determinados ataques, condições e efeitos poderão ignorar parcial ou integralmente a proteção. O dano não absorvido é subtraído da Vitalidade.",
];

export const SHIELD_CATALOG_RULES: readonly string[] = [
  "Em uma ação de Bloqueio, soma-se o Bônus de Bloqueio ao Bônus de Proteção determinado por Físico.",
  "O escudo só protege enquanto houver uma ação de Bloqueio ativa realizada com ele.",
  "Um ataque que supera a Defesa sem o Bloqueio, mas não supera a Defesa final, é interceptado e consome 1 ponto de Durabilidade. O último ponto ainda intercepta completamente; com Durabilidade 0, o escudo fica inutilizado.",
  "Escudos não possuem limite de consumo por rodada. Exigem Físico mínimo e uma mão disponível; reparos dependem de Ofício, materiais e tempo.",
];

const equipment = (id: string, name: string, category: string, price: string, description?: string): EquipmentCatalogEntry => ({ id, name, category, price, description });

export const WEAPON_CATALOG: readonly WeaponCatalogEntry[] = [
  { id: "faca", name: "Faca", category: "Armas Leves", damage: "1d4", damageType: "Perfurante", properties: ["Ocultável"], price: "3 PP" },
  { id: "adaga", name: "Adaga", category: "Armas Leves", damage: "1d4", damageType: "Perfurante", properties: ["Ocultável", "Arremessável"], price: "8 PP" },
  { id: "espada-curta", name: "Espada Curta", category: "Armas Leves", damage: "1d6", damageType: "Cortante", properties: [], price: "35 PP" },
  { id: "sabre", name: "Sabre", category: "Armas Leves", damage: "1d8", damageType: "Cortante", properties: [], price: "55 PP" },
  { id: "rapieira", name: "Rapieira", category: "Armas Leves", damage: "1d8", damageType: "Perfurante", properties: [], price: "65 PP" },
  { id: "machado-de-mao", name: "Machado de Mão", category: "Armas Leves", damage: "1d8", damageType: "Cortante", range: "9 m", properties: ["Arremessável"], price: "15 PP" },
  { id: "clava", name: "Clava", category: "Armas Leves", damage: "1d6", damageType: "Contundente", properties: [], price: "2 PP" },
  { id: "maca", name: "Maça", category: "Armas Leves", damage: "1d8", damageType: "Contundente", properties: [], price: "25 PP" },
  { id: "martelo-de-guerra", name: "Martelo de Guerra", category: "Armas Leves", damage: "1d8", damageType: "Contundente", properties: [], price: "3 PO" },
  { id: "lanca-curta", name: "Lança Curta", category: "Armas Leves", damage: "1d8", damageType: "Perfurante", properties: ["Arremessável"], price: "12 PP" },
  { id: "espada-longa", name: "Espada Longa", category: "Armas Pesadas", damage: "1d8", damageType: "Cortante", properties: ["Uma Mão"], price: "3 PO" },
  { id: "espada-bastarda", name: "Espada Bastarda", category: "Armas Pesadas", damage: "1d8/1d10", damageType: "Cortante", properties: ["Versátil"], price: "6 PO" },
  { id: "montante", name: "Montante", category: "Armas Pesadas", damage: "1d12", damageType: "Cortante", properties: ["Duas Mãos"], price: "12 PO" },
  { id: "machado-de-guerra", name: "Machado de Guerra", category: "Armas Pesadas", damage: "1d10", damageType: "Cortante", properties: ["Versátil"], price: "4 PO" },
  { id: "machado-de-duas-maos", name: "Machado de Duas Mãos", category: "Armas Pesadas", damage: "1d12", damageType: "Cortante", properties: ["Duas Mãos", "Sangrante"], price: "6 PO" },
  { id: "martelo-pesado", name: "Martelo Pesado", category: "Armas Pesadas", damage: "1d12", damageType: "Contundente", properties: ["Duas Mãos"], price: "5 PO" },
  { id: "maca-pesada", name: "Maça Pesada", category: "Armas Pesadas", damage: "1d10", damageType: "Contundente", properties: ["Duas Mãos"], price: "4 PO" },
  { id: "mangual", name: "Mangual", category: "Armas Pesadas", damage: "1d10", damageType: "Contundente", properties: ["Uma Mão", "Sangrante (com cabeça espinhada)"], price: "3 PO" },
  { id: "bastao", name: "Bastão", category: "Armas Pesadas", damage: "1d6", damageType: "Contundente", properties: ["Duas Mãos"], price: "2 PP" },
  { id: "lanca-longa", name: "Lança Longa", category: "Armas Pesadas", damage: "1d10", damageType: "Perfurante", properties: ["Duas Mãos", "Alcance"], price: "18 PP" },
  { id: "pique", name: "Pique", category: "Armas Pesadas", damage: "1d10", damageType: "Perfurante", properties: ["Duas Mãos", "Alcance"], price: "25 PP" },
  { id: "alabarda", name: "Alabarda", category: "Armas Pesadas", damage: "1d12", damageType: "Cortante", properties: ["Duas Mãos", "Alcance", "Sangrante"], price: "6 PO" },
  { id: "glaive", name: "Glaive", category: "Armas Pesadas", damage: "1d10", damageType: "Cortante", properties: ["Duas Mãos", "Alcance"], price: "45 PP" },
  { id: "funda", name: "Funda", category: "Armas de Disparo", damage: "1d4", damageType: "Contundente", range: "30 m", properties: ["Recarga"], price: "2 PP" },
  { id: "arco-curto", name: "Arco Curto", category: "Armas de Disparo", damage: "1d6", damageType: "Perfurante", range: "45 m", properties: ["Duas Mãos"], price: "2 PO" },
  { id: "arco-longo", name: "Arco Longo", category: "Armas de Disparo", damage: "1d8", damageType: "Perfurante", range: "90 m", properties: ["Duas Mãos"], price: "5 PO" },
  { id: "arco-composto", name: "Arco Composto", category: "Armas de Disparo", damage: "1d10", damageType: "Perfurante", range: "75 m", properties: ["Duas Mãos"], price: "9 PO" },
  { id: "besta-leve", name: "Besta Leve", category: "Armas de Disparo", damage: "1d10", damageType: "Perfurante", range: "60 m", properties: ["Duas Mãos", "Recarga"], price: "65 PP" },
  { id: "besta-pesada", name: "Besta Pesada", category: "Armas de Disparo", damage: "1d12", damageType: "Perfurante", range: "90 m", properties: ["Duas Mãos", "Recarga"], price: "11 PO" },
  { id: "pedra", name: "Pedra", category: "Armas de Arremesso", damage: "1d4", damageType: "Contundente", range: "9 m", properties: [], price: "—" },
  { id: "faca-de-arremesso", name: "Faca de Arremesso", category: "Armas de Arremesso", damage: "1d4", damageType: "Perfurante", range: "12 m", properties: [], price: "4 PP" },
  { id: "adaga-arremesso", name: "Adaga", category: "Armas de Arremesso", damage: "1d6", damageType: "Perfurante", range: "9 m", properties: ["Ocultável", "Arremessável"], price: "8 PP" },
  { id: "machado-de-mao-arremesso", name: "Machado de Mão", category: "Armas de Arremesso", damage: "1d8", damageType: "Cortante", range: "9 m", properties: ["Arremessável"], price: "15 PP" },
  { id: "lanca-curta-arremesso", name: "Lança Curta", category: "Armas de Arremesso", damage: "1d8", damageType: "Perfurante", range: "15 m", properties: ["Arremessável"], price: "12 PP" },
  { id: "dardo", name: "Dardo", category: "Armas de Arremesso", damage: "1d6", damageType: "Perfurante", range: "18 m", properties: [], price: "3 PP" },
  { id: "azagaia", name: "Azagaia", category: "Armas de Arremesso", damage: "1d8", damageType: "Perfurante", range: "24 m", properties: [], price: "8 PP" },
];

export const ARMOR_CATALOG: readonly ArmorCatalogEntry[] = [
  { id: "colete-acolchoado", name: "Colete Acolchoado", durability: 6, absorption: 3, absorptionLimit: 2, price: "2 PO" },
  { id: "armadura-de-couro", name: "Armadura de Couro", durability: 8, absorption: 3, absorptionLimit: 4, price: "35 PP" },
  { id: "armadura-de-couro-batido", name: "Armadura de Couro Batido", durability: 12, absorption: 4, absorptionLimit: 6, price: "6 PO" },
  { id: "gibao-de-peles", name: "Gibão de Peles", durability: 15, absorption: 4, absorptionLimit: 6, price: "8 PO" },
  { id: "cota-de-malha", name: "Cota de Malha", durability: 18, absorption: 5, absorptionLimit: 8, price: "18 PO" },
  { id: "couraca", name: "Couraça", durability: 18, absorption: 6, absorptionLimit: 8, price: "25 PO" },
  { id: "cota-de-talas", name: "Cota de Talas", durability: 20, absorption: 5, absorptionLimit: 10, price: "30 PO" },
  { id: "meia-armadura", name: "Meia Armadura", durability: 22, absorption: 6, absorptionLimit: 10, price: "60 PO" },
  { id: "armadura-completa", name: "Armadura Completa", durability: 30, absorption: 7, absorptionLimit: 14, price: "150 PO" },
];

export const SHIELD_CATALOG: readonly ShieldCatalogEntry[] = [
  { id: "escudo-leve", name: "Escudo Leve", durability: 4, blockBonus: "+1", minimumPhysique: "d4", price: "12 PP" },
  { id: "escudo-medio", name: "Escudo Médio", durability: 6, blockBonus: "+2", minimumPhysique: "d6", price: "25 PP" },
  { id: "escudo-pesado", name: "Escudo Pesado", durability: 8, blockBonus: "+3", minimumPhysique: "d8", price: "45 PP" },
];

export const EQUIPMENT_CATALOG: readonly EquipmentCatalogEntry[] = [
  equipment("mochila", "Mochila", "Transporte e Armazenamento", "5 PP", "Transporte de pertences"),
  equipment("bornal", "Bornal", "Transporte e Armazenamento", "2 PP", "Transporte de pequenos objetos"),
  equipment("saco-de-lona", "Saco de Lona", "Transporte e Armazenamento", "8 PC", "Armazenamento de materiais"),
  equipment("bolsa-de-moedas", "Bolsa de Moedas", "Transporte e Armazenamento", "5 PC", "Armazenamento de moedas"),
  equipment("odre", "Odre", "Transporte e Armazenamento", "2 PP", "Armazenamento de líquidos"),
  equipment("cantil", "Cantil", "Transporte e Armazenamento", "3 PP", "Armazenamento de líquidos"),
  equipment("frasco-de-vidro", "Frasco de Vidro", "Transporte e Armazenamento", "5 PC", "Armazenamento de substâncias"),
  equipment("caixa-de-madeira", "Caixa de Madeira", "Transporte e Armazenamento", "2 PP", "Armazenamento de objetos"),
  equipment("bau-de-madeira", "Baú de Madeira", "Transporte e Armazenamento", "6 PP", "Armazenamento de pertences"),
  equipment("bau-reforcado", "Baú Reforçado", "Transporte e Armazenamento", "15 PP", "Armazenamento seguro"),
  equipment("cobertor-de-la", "Cobertor de Lã", "Acampamento", "3 PP", "Proteção contra o frio"),
  equipment("saco-de-dormir", "Saco de Dormir", "Acampamento", "5 PP", "Descanso ao ar livre"),
  equipment("tenda-individual", "Tenda Individual", "Acampamento", "12 PP", "Abrigo para uma pessoa"),
  equipment("tenda-coletiva", "Tenda Coletiva", "Acampamento", "35 PP", "Abrigo para quatro pessoas"),
  equipment("lona", "Lona", "Acampamento", "5 PP", "Abrigo improvisado"),
  equipment("pederneira", "Pederneira", "Acampamento", "1 PP", "Produção de fogo"),
  equipment("panela-de-ferro", "Panela de Ferro", "Acampamento", "4 PP", "Preparação de alimentos"),
  equipment("caldeirao", "Caldeirão", "Acampamento", "8 PP", "Preparação coletiva de alimentos"),
  equipment("espeto-de-ferro", "Espeto de Ferro", "Acampamento", "1 PP", "Preparação de alimentos"),
  equipment("utensilios-de-cozinha", "Utensílios de Cozinha", "Acampamento", "3 PP", "Preparação de refeições"),
  equipment("vela", "Vela", "Iluminação", "1 PC", "Duração: 1 hora"),
  equipment("tocha", "Tocha", "Iluminação", "2 PC", "Duração: 1 hora"),
  equipment("lamparina", "Lamparina", "Iluminação", "4 PP", "Iluminação mediante óleo"),
  equipment("lanterna", "Lanterna", "Iluminação", "8 PP", "Iluminação protegida"),
  equipment("oleo-de-lamparina", "Óleo de Lamparina", "Iluminação", "1 PP", "Combustível para 6 horas"),
  equipment("corda-de-canhamo", "Corda de Cânhamo", "Exploração", "3 PP", "15 metros"),
  equipment("corda-de-seda", "Corda de Seda", "Exploração", "15 PP", "15 metros"),
  equipment("gancho-de-escalada", "Gancho de Escalada", "Exploração", "4 PP", "Auxílio em escaladas"),
  equipment("pe-de-cabra", "Pé de Cabra", "Exploração", "3 PP", "Abertura forçada de objetos"),
  equipment("pa", "Pá", "Exploração", "3 PP", "Escavação"),
  equipment("picareta", "Picareta", "Exploração", "5 PP", "Escavação de superfícies rochosas"),
  equipment("machado-de-lenhador", "Machado de Lenhador", "Exploração", "8 PP", "Corte de madeira"),
  equipment("martelo", "Martelo", "Exploração", "2 PP", "Construção e reparos"),
  equipment("corrente-de-ferro", "Corrente de Ferro", "Exploração", "6 PP", "3 metros"),
  equipment("algemas", "Algemas", "Exploração", "5 PP", "Contenção de indivíduos"),
  equipment("cadeado", "Cadeado", "Exploração", "4 PP", "Proteção de objetos e acessos"),
  equipment("espelho-de-metal", "Espelho de Metal", "Exploração", "5 PP", "Observação e sinalização"),
  equipment("giz", "Giz", "Exploração", "2 PC", "Marcação de superfícies"),
  equipment("ferramentas-de-carpintaria", "Ferramentas de Carpintaria", "Ferramentas de Ofício", "2 PO", "Ofício relacionado: Carpintaria"),
  equipment("ferramentas-de-ferraria", "Ferramentas de Ferraria", "Ferramentas de Ofício", "4 PO", "Ofício relacionado: Ferraria"),
  equipment("ferramentas-de-armaria", "Ferramentas de Armaria", "Ferramentas de Ofício", "5 PO", "Ofício relacionado: Armaria"),
  equipment("ferramentas-de-couraria", "Ferramentas de Couraria", "Ferramentas de Ofício", "15 PP", "Ofício relacionado: Couraria"),
  equipment("ferramentas-de-alfaiataria", "Ferramentas de Alfaiataria", "Ferramentas de Ofício", "8 PP", "Ofício relacionado: Alfaiataria"),
  equipment("ferramentas-de-ourivesaria", "Ferramentas de Ourivesaria", "Ferramentas de Ofício", "6 PO", "Ofício relacionado: Ourivesaria"),
  equipment("ferramentas-de-sapataria", "Ferramentas de Sapataria", "Ferramentas de Ofício", "1 PO", "Ofício relacionado: Sapataria"),
  equipment("ferramentas-de-pedraria", "Ferramentas de Pedraria", "Ferramentas de Ofício", "2 PO", "Ofício relacionado: Pedraria"),
  equipment("ferramentas-de-escultura", "Ferramentas de Escultura", "Ferramentas de Ofício", "15 PP", "Ofício relacionado: Escultura"),
  equipment("instrumentos-de-alquimia", "Instrumentos de Alquimia", "Ferramentas de Ofício", "75 PP", "Ofício relacionado: Alquimia"),
  equipment("gazuas", "Gazuas", "Instrumentos Especializados", "12 PP", "Perícia relacionada: Arrombamento"),
  equipment("kit-de-disfarce", "Kit de Disfarce", "Instrumentos Especializados", "1 PO", "Perícia relacionada: Enganação"),
  equipment("instrumentos-de-escrita", "Instrumentos de Escrita", "Instrumentos Especializados", "6 PP", "Perícias relacionadas: Falsificação, Erudição"),
  equipment("instrumentos-de-cartografia", "Instrumentos de Cartografia", "Instrumentos Especializados", "2 PO", "Perícia relacionada: Navegação"),
  equipment("instrumentos-de-medicao", "Instrumentos de Medição", "Instrumentos Especializados", "25 PP", "Perícia relacionada: Engenharia"),
  equipment("bussola", "Bússola", "Instrumentos Especializados", "3 PO", "Perícia relacionada: Navegação"),
  equipment("luneta", "Luneta", "Instrumentos Especializados", "10 PO", "Perícia relacionada: Percepção"),
  equipment("balanca-comercial", "Balança Comercial", "Instrumentos Especializados", "12 PP", "Perícia relacionada: Comércio"),
  equipment("kit-de-cirurgia", "Kit de Cirurgia", "Instrumentos Especializados", "35 PP", "Perícia relacionada: Medicina"),
  equipment("kit-de-curandeiro", "Kit de Curandeiro", "Instrumentos Especializados", "15 PP", "Perícia relacionada: Medicina"),
  equipment("vara-de-pesca", "Vara de Pesca", "Instrumentos Especializados", "2 PP", "Perícia relacionada: Sobrevivência"),
  equipment("rede-de-pesca", "Rede de Pesca", "Instrumentos Especializados", "6 PP", "Perícia relacionada: Sobrevivência"),
  equipment("armadilha-de-caca", "Armadilha de Caça", "Instrumentos Especializados", "1 PO", "Perícia relacionada: Sobrevivência"),
  equipment("bandagens", "Bandagens", "Suprimentos Medicinais", "5 PC", "Tratamento de ferimentos"),
  equipment("ataduras", "Ataduras", "Suprimentos Medicinais", "1 PP", "Compressão e imobilização"),
  equipment("agulha-e-fio-cirurgico", "Agulha e Fio Cirúrgico", "Suprimentos Medicinais", "2 PP", "Sutura de ferimentos"),
  equipment("alcool-medicinal", "Álcool Medicinal", "Suprimentos Medicinais", "2 PP", "Limpeza de ferimentos"),
  equipment("pomada-medicinal", "Pomada Medicinal", "Suprimentos Medicinais", "3 PP", "Tratamento de lesões superficiais"),
  equipment("ervas-analgesicas", "Ervas Analgésicas", "Suprimentos Medicinais", "2 PP", "Alívio da dor"),
  equipment("ervas-febrifugas", "Ervas Febrífugas", "Suprimentos Medicinais", "3 PP", "Tratamento de febres"),
  equipment("ervas-sedativas", "Ervas Sedativas", "Suprimentos Medicinais", "4 PP", "Indução de repouso"),
  equipment("antidoto", "Antídoto", "Suprimentos Medicinais", "15 PP", "Tratamento de envenenamentos específicos"),
  equipment("tala", "Tala", "Suprimentos Medicinais", "5 PC", "Imobilização de membros"),
  equipment("muleta", "Muleta", "Suprimentos Medicinais", "2 PP", "Auxílio à locomoção"),
  equipment("pao", "Pão", "Alimentos", "2 PC", "1 unidade"),
  equipment("queijo", "Queijo", "Alimentos", "5 PC", "500 g"),
  equipment("carne-seca", "Carne Seca", "Alimentos", "8 PC", "500 g"),
  equipment("carne-fresca", "Carne Fresca", "Alimentos", "5 PC", "500 g"),
  equipment("peixe-fresco", "Peixe Fresco", "Alimentos", "4 PC", "500 g"),
  equipment("peixe-salgado", "Peixe Salgado", "Alimentos", "6 PC", "500 g"),
  equipment("frutas", "Frutas", "Alimentos", "2 PC", "1 porção"),
  equipment("vegetais", "Vegetais", "Alimentos", "2 PC", "1 porção"),
  equipment("graos", "Grãos", "Alimentos", "4 PC", "1 kg"),
  equipment("mel", "Mel", "Alimentos", "1 PP", "1 pote"),
  equipment("sal", "Sal", "Alimentos", "5 PC", "500 g"),
  equipment("racao-de-viagem", "Ração de Viagem", "Alimentos", "1 PP", "1 dia"),
  equipment("leite", "Leite", "Bebidas", "2 PC", "1 litro"),
  equipment("cerveja", "Cerveja", "Bebidas", "2 PC", "1 caneca"),
  equipment("cerveja-de-qualidade", "Cerveja de Qualidade", "Bebidas", "5 PC", "1 caneca"),
  equipment("sidra", "Sidra", "Bebidas", "3 PC", "1 caneca"),
  equipment("hidromel", "Hidromel", "Bebidas", "5 PC", "1 caneca"),
  equipment("vinho-comum", "Vinho Comum", "Bebidas", "8 PC", "1 garrafa"),
  equipment("vinho-fino", "Vinho Fino", "Bebidas", "5 PP", "1 garrafa"),
  equipment("destilado", "Destilado", "Bebidas", "3 PP", "1 garrafa"),
  equipment("traje-de-campones", "Traje de Camponês", "Trajes", "3 PP"),
  equipment("traje-comum", "Traje Comum", "Trajes", "6 PP"),
  equipment("traje-de-viajante", "Traje de Viajante", "Trajes", "1 PO"),
  equipment("traje-de-mercador", "Traje de Mercador", "Trajes", "25 PP"),
  equipment("traje-de-nobre", "Traje de Nobre", "Trajes", "10 PO"),
  equipment("traje-cerimonial", "Traje Cerimonial", "Trajes", "15 PO"),
  equipment("tunica-de-linho", "Túnica de Linho", "Peças de Vestuário", "2 PP"),
  equipment("tunica-de-la", "Túnica de Lã", "Peças de Vestuário", "3 PP"),
  equipment("tunica-de-seda", "Túnica de Seda", "Peças de Vestuário", "2 PO"),
  equipment("manto-de-la", "Manto de Lã", "Peças de Vestuário", "5 PP"),
  equipment("manto-de-peles", "Manto de Peles", "Peças de Vestuário", "25 PP"),
  equipment("manto-de-seda", "Manto de Seda", "Peças de Vestuário", "4 PO"),
  equipment("botas-de-couro", "Botas de Couro", "Peças de Vestuário", "5 PP"),
  equipment("botas-de-montaria", "Botas de Montaria", "Peças de Vestuário", "1 PO"),
  equipment("sandalias", "Sandálias", "Peças de Vestuário", "1 PP"),
  equipment("luvas-de-couro", "Luvas de Couro", "Peças de Vestuário", "2 PP"),
  equipment("cinto-de-couro", "Cinto de Couro", "Peças de Vestuário", "1 PP"),
  equipment("capuz", "Capuz", "Peças de Vestuário", "1 PP"),
  equipment("chapeu", "Chapéu", "Peças de Vestuário", "2 PP"),
  equipment("flauta", "Flauta", "Instrumentos Musicais", "3 PP"),
  equipment("tambor", "Tambor", "Instrumentos Musicais", "5 PP"),
  equipment("pandeiro", "Pandeiro", "Instrumentos Musicais", "3 PP"),
  equipment("alaude", "Alaúde", "Instrumentos Musicais", "2 PO"),
  equipment("lira", "Lira", "Instrumentos Musicais", "25 PP"),
  equipment("harpa", "Harpa", "Instrumentos Musicais", "6 PO"),
  equipment("rabeca", "Rabeca", "Instrumentos Musicais", "3 PO"),
  equipment("gaita-de-foles", "Gaita de Foles", "Instrumentos Musicais", "25 PP"),
  equipment("trompa", "Trompa", "Instrumentos Musicais", "12 PP"),
  equipment("citara", "Cítara", "Instrumentos Musicais", "3 PO"),
  equipment("pergaminho", "Pergaminho", "Materiais de Escrita e Estudo", "5 PC"),
  equipment("folha-de-papel", "Folha de Papel", "Materiais de Escrita e Estudo", "2 PC"),
  equipment("pena-de-escrita", "Pena de Escrita", "Materiais de Escrita e Estudo", "1 PC"),
  equipment("frasco-de-tinta", "Frasco de Tinta", "Materiais de Escrita e Estudo", "1 PP"),
  equipment("lacre-de-cera", "Lacre de Cera", "Materiais de Escrita e Estudo", "5 PC"),
  equipment("sinete", "Sinete", "Materiais de Escrita e Estudo", "1 PO"),
  equipment("livro-em-branco", "Livro em Branco", "Materiais de Escrita e Estudo", "1 PO"),
  equipment("livro-comum", "Livro Comum", "Materiais de Escrita e Estudo", "2 PO"),
  equipment("tratado-especializado", "Tratado Especializado", "Materiais de Escrita e Estudo", "6 PO"),
  equipment("manuscrito-raro", "Manuscrito Raro", "Materiais de Escrita e Estudo", "20 PO"),
  equipment("mapa-regional", "Mapa Regional", "Materiais de Escrita e Estudo", "1 PO"),
  equipment("mapa-nautico", "Mapa Náutico", "Materiais de Escrita e Estudo", "35 PP"),
  equipment("estojo-de-documentos", "Estojo de Documentos", "Materiais de Escrita e Estudo", "3 PP"),
  equipment("burro", "Burro", "Montarias e Animais de Trabalho", "4 PO", "Transporte de carga"),
  equipment("mula", "Mula", "Montarias e Animais de Trabalho", "8 PO", "Transporte de carga e viagem"),
  equipment("cavalo-de-trabalho", "Cavalo de Trabalho", "Montarias e Animais de Trabalho", "10 PO", "Trabalho e transporte"),
  equipment("cavalo-de-montaria", "Cavalo de Montaria", "Montarias e Animais de Trabalho", "20 PO", "Viagem"),
  equipment("cavalo-de-guerra", "Cavalo de Guerra", "Montarias e Animais de Trabalho", "80 PO", "Combate montado"),
  equipment("boi", "Boi", "Montarias e Animais de Trabalho", "12 PO", "Tração e trabalho"),
  equipment("galinha", "Galinha", "Animais Domésticos e Treinados", "3 PP", "Criação"),
  equipment("ovelha", "Ovelha", "Animais Domésticos e Treinados", "1 PO", "Criação"),
  equipment("cabra", "Cabra", "Animais Domésticos e Treinados", "8 PP", "Criação"),
  equipment("porco", "Porco", "Animais Domésticos e Treinados", "15 PP", "Criação"),
  equipment("vaca", "Vaca", "Animais Domésticos e Treinados", "8 PO", "Criação"),
  equipment("cao-comum", "Cão Comum", "Animais Domésticos e Treinados", "5 PP", "Companhia"),
  equipment("cao-de-guarda", "Cão de Guarda", "Animais Domésticos e Treinados", "25 PP", "Proteção"),
  equipment("cao-de-caca", "Cão de Caça", "Animais Domésticos e Treinados", "4 PO", "Rastreamento e caça"),
  equipment("cao-de-guerra", "Cão de Guerra", "Animais Domésticos e Treinados", "8 PO", "Combate"),
  equipment("falcao-treinado", "Falcão Treinado", "Animais Domésticos e Treinados", "15 PO", "Caça"),
  equipment("sela-comum", "Sela Comum", "Equipamentos de Montaria", "2 PO", "Montaria"),
  equipment("sela-de-guerra", "Sela de Guerra", "Equipamentos de Montaria", "5 PO", "Combate montado"),
  equipment("rédeas-e-freios", "Rédeas e Freios", "Equipamentos de Montaria", "5 PP", "Controle da montaria"),
  equipment("alforjes", "Alforjes", "Equipamentos de Montaria", "8 PP", "Transporte de pertences"),
  equipment("ferraduras", "Ferraduras", "Equipamentos de Montaria", "4 PP", "Conjunto de quatro unidades"),
  equipment("arreios-de-tracao", "Arreios de Tração", "Equipamentos de Montaria", "15 PP", "Transporte e trabalho"),
  equipment("forragem", "Forragem", "Equipamentos de Montaria", "1 PP", "Alimentação por um dia"),
  equipment("carrinho-de-mao", "Carrinho de Mão", "Veículos Terrestres", "15 PP"),
  equipment("carroca", "Carroça", "Veículos Terrestres", "10 PO"),
  equipment("carrocao-de-carga", "Carroção de Carga", "Veículos Terrestres", "25 PO"),
  equipment("carruagem", "Carruagem", "Veículos Terrestres", "60 PO"),
  equipment("carruagem-luxuosa", "Carruagem Luxuosa", "Veículos Terrestres", "200 PO"),
  equipment("canoa", "Canoa", "Embarcações", "5 PO"),
  equipment("barco-a-remo", "Barco a Remo", "Embarcações", "15 PO"),
  equipment("barco-de-pesca", "Barco de Pesca", "Embarcações", "40 PO"),
  equipment("pequeno-barco-a-vela", "Pequeno Barco a Vela", "Embarcações", "100 PO"),
];

export const SERVICE_CATALOG: readonly ServiceCatalogEntry[] = [
  { id: "alojamento-coletivo", name: "Alojamento Coletivo", category: "Hospedagem", unit: "Noite", price: "3 PC" },
  { id: "quarto-simples", name: "Quarto Simples", category: "Hospedagem", unit: "Noite", price: "1 PP" },
  { id: "quarto-confortavel", name: "Quarto Confortável", category: "Hospedagem", unit: "Noite", price: "3 PP" },
  { id: "quarto-luxuoso", name: "Quarto Luxuoso", category: "Hospedagem", unit: "Noite", price: "1 PO" },
  { id: "estabulo", name: "Estábulo", category: "Hospedagem", unit: "Noite por animal", price: "5 PC" },
  { id: "banho", name: "Banho", category: "Hospedagem", unit: "Utilização", price: "3 PC" },
  { id: "refeicao-simples", name: "Refeição Simples", category: "Refeições", unit: "Por pessoa", price: "5 PC" },
  { id: "refeicao-completa", name: "Refeição Completa", category: "Refeições", unit: "Por pessoa", price: "1 PP" },
  { id: "refeicao-refinada", name: "Refeição Refinada", category: "Refeições", unit: "Por pessoa", price: "3 PP" },
  { id: "banquete", name: "Banquete", category: "Refeições", unit: "Por pessoa", price: "8 PP" },
  { id: "trabalhador-bracal", name: "Trabalhador Braçal", category: "Serviços Profissionais", unit: "Dia", price: "5 PC" },
  { id: "criado", name: "Criado", category: "Serviços Profissionais", unit: "Dia", price: "6 PC" },
  { id: "artesao", name: "Artesão", category: "Serviços Profissionais", unit: "Dia", price: "2 PP" },
  { id: "escriba", name: "Escriba", category: "Serviços Profissionais", unit: "Dia", price: "3 PP" },
  { id: "guia-local", name: "Guia Local", category: "Serviços Profissionais", unit: "Dia", price: "2 PP" },
  { id: "guia-especializado", name: "Guia Especializado", category: "Serviços Profissionais", unit: "Dia", price: "5 PP" },
  { id: "interprete", name: "Intérprete", category: "Serviços Profissionais", unit: "Dia", price: "4 PP" },
  { id: "mensageiro", name: "Mensageiro", category: "Serviços Profissionais", unit: "Dia", price: "2 PP" },
  { id: "mercenario-comum", name: "Mercenário Comum", category: "Serviços Profissionais", unit: "Dia", price: "3 PP" },
  { id: "mercenario-veterano", name: "Mercenário Veterano", category: "Serviços Profissionais", unit: "Dia", price: "8 PP" },
  { id: "curandeiro-servico", name: "Curandeiro", category: "Serviços Profissionais", unit: "Atendimento", price: "3 PP" },
  { id: "medico", name: "Médico", category: "Serviços Profissionais", unit: "Atendimento", price: "1 PO" },
  { id: "cirurgiao", name: "Cirurgião", category: "Serviços Profissionais", unit: "Procedimento", price: "3 PO" },
];

export type ConditionCatalogEntry = {
  id: string;
  name: string;
  category: string;
  description: string;
  effects: readonly string[];
  intensityLevels?: readonly { level: string; name: string; effect: string }[];
  duration?: string;
  removal?: string;
  rules?: readonly string[];
};

export const CONDITION_GENERAL_RULES: readonly string[] = [
  "A duração de uma condição é determinada pela fonte que a provocou ou pela persistência das circunstâncias responsáveis por sua manifestação.",
  "Um personagem poderá estar submetido a múltiplas condições simultaneamente, acumulando seus respectivos efeitos.",
  "Uma mesma condição não acumula seus efeitos consigo mesma, salvo quando expressamente indicado. Sangramento é progressivo: sucessivas aplicações aumentam seu nível até o máximo de quatro.",
  "Quando uma condição possuir diferentes intensidades, prevalecerão os efeitos daquela de maior intensidade.",
  "Efeitos provenientes de condições distintas que representem uma mesma incapacidade não serão contabilizados mais de uma vez.",
  "Múltiplas condições que reduzam o Deslocamento à metade não acumulam suas reduções.",
  "Condições distintas poderão reduzir cumulativamente a quantidade de Dados de Ação disponíveis, até um mínimo de zero.",
  "Quando aplicável, a resistência a uma condição será determinada por um teste contra um Nível de Dificuldade ou por um Teste Resistido.",
  "Uma condição será removida quando sua duração terminar, sua causa for eliminada ou seus requisitos de recuperação forem atendidos.",
];

export const CONDITION_CATALOG: readonly ConditionCatalogEntry[] = [
  { id: "caido", name: "Caído", category: "Condições Físicas", description: "O personagem encontra-se deitado ou prostrado no chão, comprometendo sua mobilidade e sua capacidade de combater.", effects: ["Sofre uma Desvantagem em ataques corpo a corpo.", "Ataques realizados contra o personagem recebem uma Vantagem.", "Seu Deslocamento é reduzido à metade, movimentando-se através de rastejamento.", "Levantar-se consome 1 DA e remove a condição."] },
  { id: "agarrado", name: "Agarrado", category: "Condições Físicas", description: "O personagem encontra-se fisicamente contido por outro indivíduo, tendo sua liberdade de movimento comprometida.", effects: ["Não pode se deslocar voluntariamente.", "Sofre uma Desvantagem em testes que dependam de sua liberdade de movimento.", "Pode realizar ataques, bloquear e interagir com objetos, desde que a contenção não impossibilite essas ações.", "Pode utilizar a manobra Escapar para se libertar."], removal: "A condição será removida caso o personagem consiga escapar ou o responsável pela contenção fique inconsciente, desfaça o agarrão ou deixe de estar ao seu alcance." },
  { id: "imobilizado", name: "Imobilizado", category: "Condições Físicas", description: "O personagem encontra-se submetido a uma contenção física severa, comprometendo significativamente sua capacidade de agir.", effects: ["Não pode se deslocar voluntariamente.", "Não pode realizar ataques físicos convencionais.", "Não pode utilizar as ações de Esquiva ou Bloqueio.", "Ataques realizados contra o personagem recebem uma Vantagem.", "Sofre duas Desvantagens nas demais ações que dependam de movimentos corporais.", "Pode utilizar a manobra Escapar."], removal: "Caso obtenha sucesso ao tentar escapar, o personagem passa da condição Imobilizado para Agarrado. Imobilizado substitui Agarrado, não acumulando seus efeitos." },
  { id: "atordoado", name: "Atordoado", category: "Condições Físicas", description: "O personagem encontra-se temporariamente incapacitado de coordenar plenamente seus movimentos e ações.", effects: ["Dispõe de um Dado de Ação a menos por rodada.", "Não pode realizar ações fora de seu turno.", "Não pode realizar seu deslocamento gratuito, devendo consumir Dados de Ação para se movimentar."], rules: ["Caso aplicada durante uma rodada, o personagem perde imediatamente um de seus Dados de Ação disponíveis, caso ainda possua algum."] },
  { id: "paralisado", name: "Paralisado", category: "Condições Físicas", description: "O personagem permanece consciente, mas encontra-se incapaz de movimentar voluntariamente seu corpo.", effects: ["Não pode se deslocar, atacar, proteger-se ou interagir fisicamente com o ambiente.", "Não pode falar.", "Pode realizar ações exclusivamente mentais, desde que possua meios para executá-las.", "Ataques realizados contra o personagem recebem duas Vantagens."] },
  { id: "inconsciente", name: "Inconsciente", category: "Condições Físicas", description: "O personagem perdeu a consciência, tornando-se incapaz de perceber conscientemente o ambiente ou responder voluntariamente aos acontecimentos.", effects: ["Não pode realizar ações.", "Não percebe conscientemente os acontecimentos ao seu redor.", "Perde os bônus à Defesa concedidos pelas ações de Proteção.", "Ataques realizados contra o personagem recebem duas Vantagens.", "Caso esteja em pé, recebe também a condição Caído."] },
  { id: "morrendo", name: "Morrendo", category: "Condições Físicas", description: "O personagem encontra-se em um estado crítico, no qual suas funções vitais estão comprometidas e sua sobrevivência encontra-se ameaçada.", effects: ["Encontra-se sob a condição Inconsciente.", "Deve realizar os testes estabelecidos em Mortalidade.", "Receber dano provoca automaticamente uma falha em seus testes de mortalidade."], removal: "A condição será removida mediante estabilização ou recuperação de Pontos de Vida, conforme as regras de Mortalidade." },
  { id: "cego", name: "Cego", category: "Condições Sensoriais", description: "O personagem encontra-se incapaz de utilizar sua visão.", effects: ["Falha automaticamente em testes que dependam exclusivamente da visão.", "Sofre duas Desvantagens em ataques contra alvos cuja localização consiga determinar.", "Não pode direcionar ataques precisos contra alvos cuja localização desconheça.", "Ataques realizados contra o personagem recebem uma Vantagem.", "Sofre uma Desvantagem em testes que dependam de orientação espacial.", "Seu Deslocamento é reduzido à metade em ambientes desconhecidos."] },
  { id: "surdo", name: "Surdo", category: "Condições Sensoriais", description: "O personagem encontra-se incapaz de utilizar sua audição.", effects: ["Falha automaticamente em testes que dependam exclusivamente da audição.", "Não pode compreender comunicações sonoras.", "Não percebe ameaças ou acontecimentos identificáveis exclusivamente através de sons."], rules: ["Ações que não dependam da audição poderão ser realizadas normalmente."] },
  { id: "desorientado", name: "Desorientado", category: "Condições Sensoriais", description: "O personagem apresenta dificuldades para compreender sua posição, coordenar seus movimentos e interpretar os acontecimentos ao seu redor.", effects: ["Sofre uma Desvantagem em testes de Percepção e Acrobacia.", "Sofre uma Desvantagem em testes de ataque.", "Seu Deslocamento é reduzido à metade."] },
  { id: "surpreendido", name: "Surpreendido", category: "Condições Sensoriais", description: "O personagem foi confrontado por uma ameaça ou acontecimento cuja manifestação não conseguiu antecipar.", effects: ["Não pode realizar ações fora de seu turno.", "Ataques realizados contra o personagem recebem uma Vantagem."], duration: "A condição termina no início do primeiro turno do personagem após o acontecimento que provocou a surpresa." },
  { id: "sangrando", name: "Sangrando", category: "Condições Fisiológicas", description: "Representa hemorragias decorrentes de ferimentos suficientemente graves para comprometer progressivamente a Vitalidade. É uma condição persistente capaz de provocar danos contínuos enquanto a hemorragia não for controlada.", effects: ["Ao final de cada um de seus turnos, o personagem recebe diretamente à Vitalidade o dano correspondente ao nível atual.", "Esse dano não pode ser absorvido por armaduras ou escudos.", "Os danos dos diferentes níveis não são cumulativos: aplica-se exclusivamente o dano do nível atual."], intensityLevels: [{ level: "0", name: "Ausente", effect: "—" }, { level: "1", name: "Leve", effect: "1 PV por turno" }, { level: "2", name: "Moderado", effect: "2 PV por turno" }, { level: "3", name: "Grave", effect: "3 PV por turno" }, { level: "4", name: "Severo", effect: "4 PV por turno" }], rules: ["Cada nova aplicação aumenta a intensidade em um nível, até o máximo 4.", "Um ataque deve causar pelo menos 1 PV à Vitalidade após absorção de armaduras para provocar Sangramento, salvo efeitos que o provoquem diretamente.", "Recuperar PV ou descansar não reduz automaticamente o nível de Sangramento."] },
  { id: "envenenado", name: "Envenenado", category: "Condições Fisiológicas", description: "O personagem encontra-se sob os efeitos de uma substância tóxica presente em seu organismo.", effects: ["Sofre uma Desvantagem em testes de Físico e Agilidade.", "Está sujeito aos efeitos adicionais específicos do veneno.", "Poderá realizar testes de Físico + Resistência para combater seus efeitos, conforme as propriedades da substância."], removal: "A condição será removida quando a substância for neutralizada, eliminada pelo organismo ou sua duração se encerrar." },
  { id: "adoecido", name: "Adoecido", category: "Condições Fisiológicas", description: "O personagem encontra-se acometido por uma enfermidade que compromete o funcionamento de seu organismo.", effects: ["Sofre uma Desvantagem em testes de Físico.", "Está sujeito aos sintomas e efeitos específicos da enfermidade.", "Poderá realizar testes de Físico + Resistência conforme as características da doença."], removal: "A condição será removida quando o personagem se recuperar da enfermidade." },
  { id: "em-chamas", name: "Em Chamas", category: "Condições Fisiológicas", description: "O corpo, as vestimentas ou os equipamentos do personagem encontram-se em combustão, provocando danos contínuos.", effects: ["Recebe o dano correspondente ao final de cada turno.", "Sofre uma Desvantagem em ações que exijam concentração.", "Pode consumir 1 DA para tentar apagar as chamas, realizando um teste apropriado contra um Nível de Dificuldade determinado pelas circunstâncias."], intensityLevels: [{ level: "Leve", name: "Leve", effect: "1d4 por rodada" }, { level: "Moderada", name: "Moderada", effect: "1d6 por rodada" }, { level: "Grave", name: "Grave", effect: "1d8 por rodada" }, { level: "Severa", name: "Severa", effect: "1d10 por rodada" }], removal: "A condição será removida quando as chamas forem completamente extintas." },
  { id: "exausto", name: "Exausto", category: "Condições Fisiológicas", description: "O personagem apresenta desgaste físico ou mental decorrente de esforços prolongados, privação de necessidades básicas ou exposição a condições adversas.", effects: ["Os efeitos não são cumulativos; aplicam-se exclusivamente aqueles do nível atual."], intensityLevels: [{ level: "1", name: "Fatigado", effect: "Uma Desvantagem em testes de Físico." }, { level: "2", name: "Cansado", effect: "Uma Desvantagem em testes de Físico e Agilidade." }, { level: "3", name: "Exausto", effect: "Uma Desvantagem em todos os testes." }, { level: "4", name: "Debilitado", effect: "Uma Desvantagem em todos os testes e Deslocamento reduzido à metade." }, { level: "5", name: "Esgotado", effect: "Duas Desvantagens em todos os testes, Deslocamento reduzido à metade e redução de 1 DA por rodada." }, { level: "6", name: "Colapso", effect: "Incapaz de realizar ações que exijam esforço físico, podendo perder a consciência." }], rules: ["A Exaustão possui intensidade máxima de seis níveis.", "Aquisição descrita: em circunstâncias como esforço prolongado, marcha forçada, privação de sono, alimentos, desidratação, frio ou calor intensos, o personagem poderá realizar teste de Físico + Resistência; em caso de falha, adquire um nível.", "Níveis de Dificuldade de referência na ordem dessas circunstâncias: 6, 8, 8, 6, 10, 8, 8; exposição ambiental extrema: 12.", "Enquanto a mesma exposição persistir após um teste, o Nível de Dificuldade dos testes subsequentes relacionados à mesma causa aumenta em 2, até a exposição cessar.", "Certos acontecimentos poderão provocar Exaustão automaticamente segundo a documentação; esta ficha não executa essa concessão.", "Recuperação de referência: nível 1 requer Descanso Curto; níveis 2 e 3, Longo; níveis 4 a 6, Completo. Descanso Curto recupera 1 nível, Longo 2 e Completo 3.", "A modalidade deve ser adequada ao nível apresentado no início do descanso, e as circunstâncias responsáveis devem ter sido eliminadas ou suficientemente mitigadas."] },
  { id: "abalado", name: "Abalado", category: "Condições Psicológicas", description: "O personagem apresenta instabilidade emocional e perda de confiança, tornando-se mais suscetível a manifestações de medo e intimidação.", effects: ["Sofre uma Desvantagem em testes para resistir ao medo e à intimidação."], rules: ["As demais ações poderão ser realizadas normalmente."] },
  { id: "desmoralizado", name: "Desmoralizado", category: "Condições Psicológicas", description: "O personagem apresenta um comprometimento significativo de sua determinação, confiança e estabilidade emocional.", effects: ["Sofre uma Desvantagem em testes de Alma.", "Sofre uma Desvantagem em testes para resistir a efeitos psicológicos."], rules: ["Um mesmo teste não recebe ambas as Desvantagens provenientes desta condição.", "Desmoralizado substitui Abalado, não acumulando seus efeitos."] },
  { id: "amedrontado", name: "Amedrontado", category: "Condições Psicológicas", description: "O personagem encontra-se sob a influência de uma fonte identificável de medo, comprometendo sua disposição para confrontá-la.", effects: ["Sofre uma Desvantagem em ações realizadas diretamente contra a fonte do medo.", "Não pode se aproximar voluntariamente da fonte do medo.", "Pode permanecer em sua posição, defender-se ou afastar-se."] },
  { id: "aterrorizado", name: "Aterrorizado", category: "Condições Psicológicas", description: "O personagem encontra-se dominado por uma manifestação intensa de medo, comprometendo sua capacidade de confrontar a ameaça.", effects: ["Sofre duas Desvantagens em ações realizadas diretamente contra a fonte do terror.", "Deve utilizar suas ações prioritariamente para se afastar, esconder-se ou buscar proteção.", "Não pode se aproximar voluntariamente da fonte do terror.", "Caso não possa fugir, poderá se defender ou atacar com a finalidade de possibilitar sua fuga."], rules: ["Aterrorizado substitui Amedrontado, não acumulando seus efeitos."] },
  { id: "confuso", name: "Confuso", category: "Condições Psicológicas", description: "O personagem apresenta dificuldades para organizar seus pensamentos, interpretar informações e compreender os acontecimentos ao seu redor.", effects: ["Sofre uma Desvantagem em testes de Mente.", "Sofre uma Desvantagem em ações que exijam concentração.", "Não pode realizar ações fora de seu turno."], rules: ["Um mesmo teste não recebe ambas as Desvantagens provenientes desta condição."] },
  { id: "fascinado", name: "Fascinado", category: "Condições Psicológicas", description: "A atenção do personagem encontra-se intensamente direcionada a uma pessoa, objeto ou acontecimento, comprometendo sua percepção dos demais elementos do ambiente.", effects: ["Sofre duas Desvantagens em testes de Percepção relacionados a acontecimentos alheios à fonte de sua fascinação.", "Não pode realizar ações fora de seu turno em resposta a acontecimentos que não tenha percebido."], removal: "Receber dano ou perceber uma ameaça imediata encerra a condição, salvo quando a fonte responsável estabelecer o contrário." },
  { id: "flanqueado", name: "Flanqueado", category: "Condições Táticas", description: "O personagem encontra-se pressionado por adversários posicionados em diferentes direções, comprometendo sua capacidade de defender-se simultaneamente contra eles.", effects: ["Os adversários responsáveis pelo flanqueamento recebem uma Vantagem em ataques corpo a corpo realizados contra o personagem.", "Adversários que não participem do flanqueamento não recebem seus benefícios."], removal: "A condição será removida quando o posicionamento dos envolvidos deixar de caracterizar um flanqueamento." },
  { id: "oculto", name: "Oculto", category: "Condições Táticas", description: "O personagem encontra-se parcial ou completamente encoberto por circunstâncias que dificultam sua identificação visual, como escuridão, fumaça, neblina ou vegetação.", effects: ["Os efeitos são determinados pela intensidade da ocultação.", "A Ocultação não oferece necessariamente proteção física contra ataques, diferentemente da Cobertura. Ambas poderão estar presentes simultaneamente."], intensityLevels: [{ level: "1", name: "Parcialmente Oculto", effect: "Uma Desvantagem em ataques e testes de Percepção destinados a identificá-lo visualmente." }, { level: "2", name: "Fortemente Oculto", effect: "Duas Desvantagens em ataques e testes de Percepção destinados a identificá-lo visualmente." }, { level: "3", name: "Completamente Oculto", effect: "Não pode ser identificado visualmente. Ataques contra o personagem sofrem duas Desvantagens, desde que sua localização seja conhecida." }] },
  { id: "indefeso", name: "Indefeso", category: "Condições Táticas", description: "O personagem encontra-se incapaz de exercer qualquer forma de defesa ativa contra um ataque.", effects: ["Não pode utilizar ações de Proteger.", "Perde os bônus à Defesa provenientes dessas ações.", "Ataques realizados contra o personagem recebem duas Vantagens."], rules: ["O personagem mantém sua Defesa natural e os benefícios proporcionados por armaduras e coberturas, quando aplicáveis."] },
];
