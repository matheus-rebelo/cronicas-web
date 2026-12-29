export type CharacterType = "pj" | "npc";
export type CharacterStatus = "rascunho" | "ativo" | "arquivado";
export type DieValue = "d4" | "d6" | "d8" | "d10" | "d12";

export type ManualSkillEntry = { name: string; die: string };
export type ManualTrainingAbility = { track: string; name: string };
export type ManualLanguageKnowledge = {
  imperialKnown: boolean;
  nativeDialect: string;
  additionalLanguages: string[];
};

export type ManualMechanics = {
  legacyExtra: Record<string, unknown>;
  attributes: {
    fisico: string;
    agilidade: string;
    mente: string;
    alma: string;
  };
  legacySkills: string;
  legacySpecializations: string;
  originSkillOptions: string[];
  originSkills: ManualSkillEntry[];
  learningSkills: ManualSkillEntry[];
  additionalSkills: ManualSkillEntry[];
  ethnicity: string;
  ethnicTalent: string;
  ethnicChoices: string;
  origin: string;
  profile: string;
  profileAbility: string;
  legacyTrainingTracks: string;
  trainingTrackSelections: string[];
  trainingAbilities: ManualTrainingAbility[];
  languages: ManualLanguageKnowledge;
  talentSelections: string[];
  legacyTalents: string;
  legacyAbilities: string;
  level: string;
  derived: {
    naturalDefense: string;
    displacement: string;
    actionDice: string;
  };
};

export type PlayerDataInput = {
  appearance: string;
  history: string;
  personality: string;
  motivations: string;
  objectives: string;
  beliefs: string;
  principles: string;
  realmOrigin: string;
  personalNotes: string;
  resources: {
    pv: string;
    pvMax: string;
    pe: string;
    peMax: string;
    pm: string;
    pmMax: string;
    moral: string;
    copper: string;
    silver: string;
    gold: string;
    modifiers: string;
  };
};

export type CharacterItemInput = {
  itemName: string;
  details: string;
  category: string;
  section: string;
  quantity: string;
  isEquipped: boolean;
  durabilityCurrent: string;
  durabilityMax: string;
};

export type CharacterConditionInput = {
  conditionName: string;
  intensity: string;
  details: string;
};

export type CharacterEditorValue = {
  id: string | null;
  /** Monotonic server version used for optimistic save concurrency. Zero means unsaved. */
  version: number;
  characterType: CharacterType;
  status: CharacterStatus;
  name: string;
  age: string;
  playerId: string;
  mechanics: ManualMechanics;
  playerData: PlayerDataInput;
  portraitPath: string | null;
  portraitUrl: string | null;
  items: CharacterItemInput[];
  conditions: CharacterConditionInput[];
  gmNotes: string[];
};

export type CharacterListItem = {
  id: string;
  name: string;
  age: string | null;
  character_type: CharacterType;
  status: CharacterStatus;
  player_id: string | null;
  updated_at: string;
};

export type PlayerAccountStatus = "awaiting-activation" | "pending" | "active" | "inconsistent";

export type CharacterProfileOption = {
  id: string;
  role: "jogador";
  displayName: string | null;
  email: string | null;
  status: PlayerAccountStatus;
  profilePresent: boolean;
};

export type SaveResult =
  | { ok: true; id: string; version?: number }
  | { ok: false; error: string; conflict?: boolean };

export const emptyMechanics: ManualMechanics = {
  legacyExtra: {},
  attributes: { fisico: "", agilidade: "", mente: "", alma: "" },
  legacySkills: "",
  legacySpecializations: "",
  originSkillOptions: [],
  originSkills: [],
  learningSkills: [],
  additionalSkills: [],
  ethnicity: "",
  ethnicTalent: "",
  ethnicChoices: "",
  origin: "",
  profile: "",
  profileAbility: "",
  legacyTrainingTracks: "",
  trainingTrackSelections: [],
  trainingAbilities: [],
  languages: { imperialKnown: false, nativeDialect: "", additionalLanguages: [] },
  talentSelections: [],
  legacyTalents: "",
  legacyAbilities: "",
  level: "1",
  derived: { naturalDefense: "", displacement: "", actionDice: "" },
};

export const emptyPlayerData: PlayerDataInput = {
  appearance: "",
  history: "",
  personality: "",
  motivations: "",
  objectives: "",
  beliefs: "",
  principles: "",
  realmOrigin: "",
  personalNotes: "",
  resources: {
    pv: "",
    pvMax: "",
    pe: "",
    peMax: "",
    pm: "",
    pmMax: "",
    moral: "",
    copper: "",
    silver: "",
    gold: "",
    modifiers: "",
  },
};

export const emptyCharacterEditorValue: CharacterEditorValue = {
  id: null,
  version: 0,
  characterType: "pj",
  status: "rascunho",
  name: "",
  age: "",
  playerId: "",
  mechanics: emptyMechanics,
  playerData: emptyPlayerData,
  portraitPath: null,
  portraitUrl: null,
  items: [],
  conditions: [],
  gmNotes: [],
};
