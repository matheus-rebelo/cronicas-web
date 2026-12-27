export type CharacterType = "pj" | "npc";
export type CharacterStatus = "rascunho" | "ativo" | "arquivado";

export type ManualMechanics = {
  attributes: {
    fisico: string;
    agilidade: string;
    mente: string;
    alma: string;
  };
  skills: string;
  specializations: string;
  ethnicity: string;
  origin: string;
  profile: string;
  trainingTracks: string;
  talents: string;
  abilities: string;
  level: string;
  derived: {
    naturalDefense: string;
    displacement: string;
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
  characterType: CharacterType;
  status: CharacterStatus;
  name: string;
  age: string;
  playerId: string;
  mechanics: ManualMechanics;
  playerData: PlayerDataInput;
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

export type CharacterProfileOption = {
  id: string;
  role: "jogador";
};

export type SaveResult = { ok: true; id: string } | { ok: false; error: string };

export const emptyMechanics: ManualMechanics = {
  attributes: { fisico: "", agilidade: "", mente: "", alma: "" },
  skills: "",
  specializations: "",
  ethnicity: "",
  origin: "",
  profile: "",
  trainingTracks: "",
  talents: "",
  abilities: "",
  level: "",
  derived: { naturalDefense: "", displacement: "" },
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
  characterType: "pj",
  status: "rascunho",
  name: "",
  age: "",
  playerId: "",
  mechanics: emptyMechanics,
  playerData: emptyPlayerData,
  items: [],
  conditions: [],
  gmNotes: [],
};
