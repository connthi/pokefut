import raw from "./cards.json";
import routesRaw from "./routes.json";
import type { Card, Coach, Route } from "../types";

export const TYPE_COLOR: Record<string, string> = {
  normal: "#A8A77A", fire: "#EE8130", water: "#6390F0", electric: "#F7D02C", grass: "#7AC74C", ice: "#96D9D6",
  fighting: "#C22E28", poison: "#A33EA1", ground: "#E2BF65", flying: "#A98FF3", psychic: "#F95587", bug: "#A6B91A",
  rock: "#B6A136", ghost: "#735797", dragon: "#6F35FC", steel: "#B7B7CE", fairy: "#D685AD",
};
export const TYPES = Object.keys(TYPE_COLOR);
export const HAB_ICON: Record<string, string> = {
  forest: "🌲", grassland: "🌾", "waters-edge": "🏞️", sea: "🌊", mountain: "⛰️", cave: "🕳️", urban: "🏙️", "rough-terrain": "🪨", rare: "✨",
};
export const HAB_NAME: Record<string, string> = {
  forest: "Forest", grassland: "Grassland", "waters-edge": "Water's Edge", sea: "Sea", mountain: "Mountain", cave: "Cave",
  urban: "Urban", "rough-terrain": "Rough Terrain", rare: "Rare",
};
const NICE: Record<string, string> = { "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂", "mr-mime": "Mr. Mime", farfetchd: "Farfetch'd" };
export const nice = (n: string) => NICE[n] || n[0].toUpperCase() + n.slice(1);
export const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const pad3 = (i: number) => String(i).padStart(3, "0");

export function crestColor(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 55% 38%)`;
}
export const clubAbbr = (s: string) =>
  s.replace(/^Pok[ée]mon /, "P").replace(/[^A-Za-z0-9 ]/g, "").split(/\s+/).map((w) => w[0]).join("").slice(0, 3).toUpperCase();

/* ---------- cards ---------- */
type RawCard = Omit<Card, "key">;
export const ALL: Card[] = (raw as unknown as RawCard[]).map((c) => ({ ...c, key: c.name + (c.version ? ":" + c.version : "") }));
export const BASE: Card[] = ALL.filter((c) => !c.version);
export const INFORMS: Card[] = ALL.filter((c) => c.version === "inform");
const BY = new Map<string, Card>(ALL.map((c) => [c.key, c]));

export function shinyOf(name: string): Card {
  const k = name + ":shiny";
  const hit = BY.get(k);
  if (hit) return hit;
  const b = BY.get(name)!;
  const face: Record<string, number> = {};
  for (const [s, v] of Object.entries(b.face)) face[s] = Math.min(99, v + 3);
  const c: Card = { ...b, version: "shiny", tier: "shiny", ovr: Math.min(99, b.ovr + 3), face, key: k };
  BY.set(k, c);
  return c;
}
export function card(key: string): Card {
  if (key.endsWith(":shiny")) return shinyOf(key.split(":")[0]);
  const c = BY.get(key);
  if (!c) throw new Error("unknown card " + key);
  return c;
}
export const hasCard = (key: string) => key.endsWith(":shiny") ? BY.has(key.split(":")[0]) : BY.has(key);

export const ROUTES: Route[] = routesRaw as Route[];

/* ---------- coaches (Gym Leaders, Elite Four, Champion, Oak) ---------- */
export const COACHES: Coach[] = [
  { id: "oak", name: "Prof. Oak", short: "PO", type: null, gym: "Pallet Town Lab", tactic: "Development", tacticDesc: "Balanced; +1 chem to partner In-Forms", color: "#c9b48a" },
  { id: "brock", name: "Brock", short: "BR", type: "rock", gym: "Pewter Gym", tactic: "Low block", tacticDesc: "+DEF for defenders, fewer chances conceded", color: "#B6A136" },
  { id: "misty", name: "Misty", short: "MI", type: "water", gym: "Cerulean Gym", tactic: "Possession", tacticDesc: "+PAS for midfielders, more possession", color: "#6390F0" },
  { id: "surge", name: "Lt. Surge", short: "LS", type: "electric", gym: "Vermilion Gym", tactic: "Counter-attack", tacticDesc: "+PAC for wingers and strikers", color: "#F7D02C" },
  { id: "erika", name: "Erika", short: "ER", type: "grass", gym: "Celadon Gym", tactic: "Balanced", tacticDesc: "Small boost everywhere late in matches", color: "#7AC74C" },
  { id: "koga", name: "Koga", short: "KO", type: "poison", gym: "Fuchsia Gym", tactic: "High press", tacticDesc: "+DEF for midfielders, more turnovers", color: "#A33EA1" },
  { id: "sabrina", name: "Sabrina", short: "SA", type: "psychic", gym: "Saffron Gym", tactic: "Tiki-taka", tacticDesc: "+PAS/+DRI, better chance quality", color: "#F95587" },
  { id: "blaine", name: "Blaine", short: "BL", type: "fire", gym: "Cinnabar Gym", tactic: "All-out attack", tacticDesc: "+SHO, but −DEF", color: "#EE8130" },
  { id: "giovanni", name: "Giovanni", short: "GI", type: "ground", gym: "Viridian Gym", tactic: "Direct", tacticDesc: "+PHY, long balls to the striker", color: "#E2BF65" },
  { id: "lorelei", name: "Lorelei", short: "LO", type: "ice", gym: "Elite Four", tactic: "Deep freeze", tacticDesc: "+DEF and GK", color: "#96D9D6" },
  { id: "bruno", name: "Bruno", short: "BU", type: "fighting", gym: "Elite Four", tactic: "Physical", tacticDesc: "+PHY everywhere", color: "#C22E28" },
  { id: "agatha", name: "Agatha", short: "AG", type: "ghost", gym: "Elite Four", tactic: "Trickery", tacticDesc: "+DRI, chances harder to read", color: "#735797" },
  { id: "lance", name: "Lance", short: "LA", type: "dragon", gym: "Elite Four", tactic: "Dragon rush", tacticDesc: "+SHO/+PHY for attackers", color: "#6F35FC" },
  { id: "blue", name: "Blue", short: "BU", type: null, gym: "Champion", tactic: "Champion", tacticDesc: "+1 chem to every type", color: "#3fa0ff" },
];
export const coachById = (id: string) => COACHES.find((c) => c.id === id) || COACHES[0];

/* ---------- type chart (attacking type → defending type multiplier) ---------- */
const SE: Record<string, string[]> = {
  fire: ["grass", "ice", "bug", "steel"], water: ["fire", "ground", "rock"], electric: ["water", "flying"], grass: ["water", "ground", "rock"],
  ice: ["grass", "ground", "flying", "dragon"], fighting: ["normal", "ice", "rock", "steel"], poison: ["grass", "fairy"],
  ground: ["fire", "electric", "poison", "rock", "steel"], flying: ["grass", "fighting", "bug"], psychic: ["fighting", "poison"],
  bug: ["grass", "psychic"], rock: ["fire", "ice", "flying", "bug"], ghost: ["psychic", "ghost"], dragon: ["dragon"],
  steel: ["ice", "rock", "fairy"], fairy: ["fighting", "dragon"], normal: [],
};
const NVE: Record<string, string[]> = {
  fire: ["fire", "water", "rock", "dragon"], water: ["water", "grass", "dragon"], electric: ["electric", "grass", "dragon", "ground"],
  grass: ["fire", "grass", "poison", "flying", "bug", "dragon", "steel"], ice: ["fire", "water", "ice", "steel"],
  fighting: ["poison", "flying", "psychic", "bug", "fairy", "ghost"], poison: ["poison", "ground", "rock", "ghost", "steel"],
  ground: ["grass", "bug", "flying"], flying: ["electric", "rock", "steel"], psychic: ["psychic", "steel"],
  bug: ["fire", "fighting", "poison", "flying", "ghost", "steel", "fairy"], rock: ["fighting", "ground", "steel"],
  ghost: ["normal"], dragon: ["steel", "fairy"], steel: ["fire", "water", "electric", "steel"], fairy: ["fire", "poison", "steel"],
  normal: ["rock", "steel", "ghost"],
};
export function typeEffect(att: string[], def: string[]): number {
  let best = 0;
  for (const a of att) {
    let m = 1;
    for (const d of def) {
      if (SE[a]?.includes(d)) m *= 2;
      else if (NVE[a]?.includes(d)) m *= 0.5;
    }
    best = Math.max(best, m);
  }
  return best;
}
