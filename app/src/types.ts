export type Tier = "bronze" | "silver" | "gold" | "icon" | "inform" | "shiny";
export type Fit = "g" | "o" | "r";

export interface Card {
  id: number;
  name: string;
  types: string[];
  habitat: string;
  club: string;
  ovr: number;
  pos: string;
  alt: string[];
  posOvr: Record<string, number>;
  face: Record<string, number>;
  gk: boolean;
  tier: Tier;
  rare: boolean;
  icon: boolean;
  sm: number;
  wf: number;
  wr: string;
  foot: string;
  playstyles: string[];
  plus: boolean;
  height_m: number;
  weight_kg: number;
  base: Record<string, number>;
  chain: string;
  from: string | null;
  version?: "inform" | "shiny";
  coach?: string;
  key: string; // "name" or "name:inform" / "name:shiny"
}

export interface Slot {
  pos: string; // slot label e.g. LCB, ST
  x: number; // pitch-space % across (0 left – 100 right)
  y: number; // pitch-space % down (0 = opponent goal, 100 = own goal)
}

export interface Formation {
  id: string;
  name: string;
  slots: Slot[];
  links: [number, number][];
}

export interface Coach {
  id: string;
  name: string;
  short: string;
  type: string | null; // null = links to every type (Champion)
  gym: string;
  tactic: string;
  tacticDesc: string;
  color: string;
}

export interface Squad {
  formation: string;
  players: (string | null)[]; // card keys by slot index
  coach: string;
  name?: string;
}

export interface Route {
  id: string;
  name: string;
  wild: string[];
  pool: string[];
}
