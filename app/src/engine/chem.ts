import type { Card, Coach, Fit, Formation } from "../types";

/* FIFA 16–20 style chemistry.
   Links: green = same club, or shared type + same habitat; orange = shared type or same habitat; red = nothing.
   Icons always link at least orange. Player chem 0–10 = position (0–3) + links (0–7), +1 coach; team chem capped at 100. */

const GROUP: Record<string, string> = {
  LW: "W", RW: "W", LM: "M", RM: "M", LB: "FB", RB: "FB", LWB: "WB", RWB: "WB", LCB: "CB", RCB: "CB", CB: "CB",
  LCM: "CM", RCM: "CM", CM: "CM", LCDM: "CDM", RCDM: "CDM", CDM: "CDM", CAM: "CAM", LST: "ST", RST: "ST", ST: "ST", GK: "GK",
};
export const group = (p: string) => GROUP[p] || p;
const RELATED: [string, string][] = [["W", "M"], ["CM", "CDM"], ["CM", "CAM"], ["CAM", "ST"], ["W", "ST"], ["FB", "WB"], ["M", "WB"], ["M", "CM"]];

/** Flanks are side-agnostic (LW ≡ RW) because Pokémon don't have a strong foot. */
export function posFit(c: Card, slot: string): Fit {
  const s = group(slot);
  const mine = [c.pos, ...c.alt].map(group);
  if (mine.includes(s)) return "g";
  if (mine.some((m) => RELATED.some(([a, b]) => (a === m && b === s) || (b === m && a === s)))) return "o";
  return "r";
}

export function link(a: Card, b: Card): Fit {
  const type = a.types.some((t) => b.types.includes(t));
  const hab = a.habitat === b.habitat;
  const icon = a.tier === "icon" || b.tier === "icon";
  if (a.club === b.club || (type && hab)) return "g";
  if (icon) return type ? "g" : "o"; // FIFA 18–20: Icons are never red; green with their own "nation" (type)
  if (type || hab) return "o";
  return "r";
}

export interface LinkResult { a: number; b: number; s: Fit }
export interface PlayerChem { v: number; coach: number; links: LinkResult[]; fit: Fit }
export interface ChemResult { links: LinkResult[]; players: (PlayerChem | null)[]; total: number }

export function coachBonus(c: Card, coach: Coach): number {
  if (coach.id === "blue") return 1;
  if (coach.id === "oak") return c.version === "inform" && (c.name === "pikachu" || c.name === "eevee") ? 1 : 0;
  return coach.type && c.types.includes(coach.type) ? 1 : 0;
}

export function computeChem(f: Formation, cards: (Card | null)[], coach: Coach): ChemResult {
  const links: LinkResult[] = [];
  for (const [a, b] of f.links) {
    const A = cards[a], B = cards[b];
    if (A && B) links.push({ a, b, s: link(A, B) });
  }
  const val = { g: 2, o: 1.15, r: 0 } as const;
  const players = cards.map((c, i) => {
    if (!c) return null;
    const fit = posFit(c, f.slots[i].pos);
    const mine = links.filter((l) => l.a === i || l.b === i);
    const total = f.links.filter(([a, b]) => a === i || b === i).length;
    const avg = mine.reduce((s, l) => s + val[l.s], 0) / Math.max(1, total); // empty neighbours count as no link
    let v = Math.round(3 * { g: 1, o: 0.5, r: 0 }[fit] + (7 * avg) / 2);
    if (fit === "o") v = Math.min(v, 7);
    if (fit === "r") v = Math.min(v, 3);
    const cb = coachBonus(c, coach);
    return { v: Math.min(10, v + cb), coach: cb, links: mine, fit };
  });
  const total = Math.min(100, players.reduce((s, p) => s + (p ? p.v : 0), 0));
  return { links, players, total };
}

/** FUT squad rating: average of the XI plus a bonus for players above the average. */
export function squadRating(ovrs: number[]): number {
  if (!ovrs.length) return 0;
  const n = 11, sum = ovrs.reduce((a, b) => a + b, 0), avg = sum / n;
  const excess = ovrs.reduce((a, r) => a + Math.max(0, r - avg), 0);
  return Math.min(99, Math.round((sum + excess) / n));
}
export const ratingStars = (r: number) => (r >= 82 ? 5 : r >= 78 ? 4.5 : r >= 74 ? 4 : r >= 70 ? 3.5 : r >= 66 ? 3 : r >= 60 ? 2.5 : 2);
export const chemTone = (v: number): Fit => (v >= 7 ? "g" : v >= 4 ? "o" : "r");

/** FUT-style "draft score" landmarks: rating + chemistry. 193 is the all-time ceiling. */
export function scoreTier(score: number): { label: string; color: string } {
  if (score >= 193) return { label: "THE FABLED 193", color: "#ff5ad8" };
  if (score >= 190) return { label: "Legendary", color: "#b36bff" };
  if (score >= 185) return { label: "World Class", color: "#3fd0ff" };
  if (score >= 180) return { label: "Elite", color: "#3ddc84" };
  if (score >= 170) return { label: "Solid", color: "#f5c542" };
  return { label: "Building", color: "#8a99ab" };
}
