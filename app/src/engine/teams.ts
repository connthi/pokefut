import { BASE, card, coachById, COACHES } from "../data";
import type { Card, Coach, Formation } from "../types";
import { computeChem, group, posFit, squadRating, type ChemResult } from "./chem";
import { formationById } from "./formations";
import { shuffle, type Rng } from "./rng";

export interface Team {
  name: string;
  short: string;
  formation: Formation;
  cards: Card[];
  coach: Coach;
  chem: ChemResult;
  rating: number;
  color: string;
}

/** Rating of a card at a slot: its posOvr for that position group, with a penalty if out of position. */
export function ovrAt(c: Card, slot: string): number {
  const g = group(slot);
  const k = Object.keys(c.posOvr).find((p) => group(p) === g);
  const base = k ? c.posOvr[k] : c.ovr - 12;
  const fit = posFit(c, slot);
  return base + (fit === "g" ? 0 : fit === "o" ? -2 : -8);
}

/** Greedy best-XI assignment for CPU sides: scarce slots (GK, CB) first. */
export function autoXI(pool: Card[], f: Formation): Card[] {
  const order = f.slots.map((s, i) => ({ i, g: group(s.pos) }))
    .sort((a, b) => ["GK", "CB", "FB", "WB", "CDM", "ST", "CAM", "CM", "W", "M"].indexOf(a.g) - ["GK", "CB", "FB", "WB", "CDM", "ST", "CAM", "CM", "W", "M"].indexOf(b.g));
  const used = new Set<string>();
  const out: Card[] = new Array(f.slots.length);
  for (const { i } of order) {
    const slot = f.slots[i].pos;
    let best: Card | null = null, bestScore = -1e9;
    for (const c of pool) {
      if (used.has(c.name)) continue;
      const fit = posFit(c, slot);
      const sc = ovrAt(c, slot) + (fit === "g" ? 6 : fit === "o" ? 0 : -20) + (slot === "GK" ? (c.gk ? 30 : -40) : c.gk ? -40 : 0);
      if (sc > bestScore) { bestScore = sc; best = c; }
    }
    if (!best) best = BASE.find((c) => !used.has(c.name))!;
    used.add(best.name);
    out[i] = best;
  }
  return out;
}

export function makeTeam(name: string, short: string, formationId: string, cards: Card[], coach: Coach, color: string): Team {
  const formation = formationById(formationId);
  const chem = computeChem(formation, cards, coach);
  return { name, short, formation, cards, coach, chem, rating: squadRating(cards.map((c) => c.ovr)), color };
}

/* ---------------- Gym Ladder ---------------- */
export interface GymDef {
  id: string; name: string; leader: string; coach: string; badge: string; types: string[]; cap: number; ace: string; formation: string; color: string; hidden?: boolean;
}
export const GYMS: GymDef[] = [
  { id: "brock", name: "Pewter City Gym", leader: "Brock", coach: "brock", badge: "Boulder Badge", types: ["rock", "ground"], cap: 64, ace: "onix:inform", formation: "442", color: "#B6A136" },
  { id: "misty", name: "Cerulean City Gym", leader: "Misty", coach: "misty", badge: "Cascade Badge", types: ["water"], cap: 68, ace: "starmie:inform", formation: "433", color: "#6390F0" },
  { id: "surge", name: "Vermilion City Gym", leader: "Lt. Surge", coach: "surge", badge: "Thunder Badge", types: ["electric"], cap: 71, ace: "raichu:inform", formation: "433-2", color: "#F7D02C" },
  { id: "erika", name: "Celadon City Gym", leader: "Erika", coach: "erika", badge: "Rainbow Badge", types: ["grass"], cap: 73, ace: "vileplume:inform", formation: "4141", color: "#7AC74C" },
  { id: "koga", name: "Fuchsia City Gym", leader: "Koga", coach: "koga", badge: "Soul Badge", types: ["poison"], cap: 75, ace: "weezing:inform", formation: "41212", color: "#A33EA1" },
  { id: "sabrina", name: "Saffron City Gym", leader: "Sabrina", coach: "sabrina", badge: "Marsh Badge", types: ["psychic"], cap: 77, ace: "alakazam:inform", formation: "4231", color: "#F95587" },
  { id: "blaine", name: "Cinnabar Island Gym", leader: "Blaine", coach: "blaine", badge: "Volcano Badge", types: ["fire"], cap: 79, ace: "arcanine:inform", formation: "433", color: "#EE8130" },
  { id: "giovanni", name: "Viridian City Gym", leader: "Giovanni", coach: "giovanni", badge: "Earth Badge", types: ["ground", "rock"], cap: 81, ace: "rhydon:inform", formation: "442", color: "#E2BF65" },
  { id: "lorelei", name: "Elite Four", leader: "Lorelei", coach: "lorelei", badge: "Elite Four · Ice", types: ["ice", "water"], cap: 83, ace: "lapras:inform", formation: "4141", color: "#96D9D6" },
  { id: "bruno", name: "Elite Four", leader: "Bruno", coach: "bruno", badge: "Elite Four · Fighting", types: ["fighting", "rock", "ground"], cap: 84, ace: "machamp:inform", formation: "352", color: "#C22E28" },
  { id: "agatha", name: "Elite Four", leader: "Agatha", coach: "agatha", badge: "Elite Four · Ghost", types: ["ghost", "poison"], cap: 85, ace: "gengar:inform", formation: "4321", color: "#735797" },
  { id: "lance", name: "Elite Four", leader: "Lance", coach: "lance", badge: "Elite Four · Dragon", types: ["dragon", "flying", "water"], cap: 87, ace: "dragonite:inform", formation: "4231", color: "#6F35FC" },
  { id: "blue", name: "Indigo Plateau", leader: "Champion Blue", coach: "blue", badge: "Champion", types: [], cap: 91, ace: "pidgeot:inform", formation: "433-2", color: "#3fa0ff" },
  { id: "mewtwo", name: "Cerulean Cave", leader: "Mewtwo XI", coach: "blue", badge: "Legend", types: [], cap: 99, ace: "mewtwo", formation: "4231", color: "#b36bff", hidden: true },
];

export function gymTeam(g: GymDef): Team {
  const ace = card(g.ace);
  let pool = BASE.filter((c) => c.name !== ace.name && c.ovr <= g.cap && (g.types.length === 0 || c.types.some((t) => g.types.includes(t))));
  if (g.id === "mewtwo") pool = BASE.filter((c) => c.name !== "mewtwo");
  // keep the strongest of the themed pool, then top up with any Pokémon under the cap
  pool = pool.sort((a, b) => b.ovr - a.ovr).slice(0, 18);
  if (pool.filter((c) => c.gk).length === 0) pool.push(...BASE.filter((c) => c.gk && c.ovr <= g.cap).sort((a, b) => b.ovr - a.ovr).slice(0, 2));
  if (pool.length < 14) pool.push(...BASE.filter((c) => c.ovr <= g.cap && !pool.includes(c) && c.name !== ace.name).sort((a, b) => b.ovr - a.ovr).slice(0, 14 - pool.length));
  const f = formationById(g.formation);
  const xi = autoXI([ace, ...pool], f);
  // make sure the ace starts
  if (!xi.includes(ace)) {
    const i = f.slots.findIndex((s) => posFit(ace, s.pos) === "g" && s.pos !== "GK");
    xi[i >= 0 ? i : f.slots.length - 1] = ace;
  }
  return makeTeam(`${g.leader}'s ${g.name === "Elite Four" ? "Elite XI" : g.id === "mewtwo" ? "Legends" : g.id === "blue" ? "Champions" : "Gym XI"}`, g.leader.replace("Champion ", "").slice(0, 3).toUpperCase(), g.formation, xi, coachById(g.coach), g.color);
}

/* ---------------- Kanto League (19 clubs) ---------------- */
export const CLUBS = [...new Set(BASE.map((c) => c.club))].sort();
export function clubTeam(club: string): Team {
  const members = BASE.filter((c) => c.club === club);
  const habs = new Map<string, number>();
  members.forEach((c) => habs.set(c.habitat, (habs.get(c.habitat) || 0) + 1));
  const hab = [...habs.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const typeCount = new Map<string, number>();
  members.forEach((c) => c.types.forEach((t) => typeCount.set(t, (typeCount.get(t) || 0) + 1)));
  const topType = [...typeCount.entries()].sort((a, b) => b[1] - a[1])[0][0];
  const fill = BASE.filter((c) => c.club !== club && (c.habitat === hab || c.types.includes(topType)) && c.tier !== "icon").sort((a, b) => b.ovr - a.ovr).slice(0, 10);
  const gks = BASE.filter((c) => c.gk && (c.habitat === hab || c.club === club)).sort((a, b) => b.ovr - a.ovr).slice(0, 2);
  const f = formationById(["433", "442", "4231", "4141", "41212", "433-2", "352", "4321"][club.length % 8]);
  const coach = COACHES.find((c) => c.type === topType) || coachById("oak");
  return makeTeam(club, club.split(" ").map((w) => w[0]).join("").slice(0, 3).toUpperCase(), f.id, autoXI([...members, ...fill, ...gks], f), coach, `hsl(${(club.length * 47) % 360} 55% 45%)`);
}

/* ---------------- Draft knockout opponents ---------------- */
const CPU_NAMES = ["Team Rocket FC", "Celadon Rangers", "Silph Co. United", "Cinnabar Athletic", "Saffron Psy City", "Lavender Spirits", "Fuchsia Ninjas", "Pewter Rovers", "Vermilion Sailors", "Indigo Elite"];
export function draftOpponent(r: Rng, target: number): Team {
  const pool = shuffle(r, BASE.filter((c) => c.ovr >= target - 9 && c.ovr <= target + 5));
  const gks = BASE.filter((c) => c.gk).sort((a, b) => Math.abs(a.ovr - target) - Math.abs(b.ovr - target)).slice(0, 3);
  const fid = ["433", "442", "4231", "433-2", "41212"][Math.floor(r() * 5)];
  const coach = COACHES[1 + Math.floor(r() * 12)];
  const name = CPU_NAMES[Math.floor(r() * CPU_NAMES.length)];
  return makeTeam(name, name.split(" ").map((w) => w[0]).join("").slice(0, 3), fid, autoXI([...pool, ...gks], formationById(fid)), coach, `hsl(${Math.floor(r() * 360)} 55% 45%)`);
}
