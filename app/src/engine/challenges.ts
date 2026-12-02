import { BASE, card, HAB_NAME, INFORMS, ROUTES, shinyOf } from "../data";
import type { Card, Formation } from "../types";
import { posFit, type ChemResult } from "./chem";
import { pick, seeded, shuffle, weighted, type Rng } from "./rng";

export const SHINY_ODDS = 1 / 128; // generous for a prototype; tune before launch

/* ---------------- Draft (FUT Draft 1-of-5) ---------------- */
export function maybeShiny(r: Rng, c: Card): Card {
  if (c.version || c.tier === "icon") return c;
  return r() < SHINY_ODDS ? shinyOf(c.name) : c;
}
/** Five options for a slot: natural fits first, one likely gold+, In-Forms occasionally. */
export function draftOptions(r: Rng, slot: string, taken: Set<string>): Card[] {
  const fits = (c: Card) => !taken.has(c.name) && (slot === "GK" ? c.gk : !c.gk && posFit(c, slot) !== "r");
  let pool = [...BASE, ...INFORMS].filter(fits);
  if (pool.length < 5) pool = BASE.filter((c) => !taken.has(c.name) && (slot === "GK") === c.gk);
  // FUT Draft leans gold: options are weighted toward higher OVR, with one In-Form now and then
  const out: Card[] = [];
  const w = (c: Card) => Math.exp((c.ovr - 70) / 14) * (c.version === "inform" ? 0.3 : 1);
  for (let k = 0; k < 40 && out.length < 5; k++) {
    const c = weighted(r, pool, w);
    if (!out.some((o) => o.name === c.name)) out.push(c);
  }
  return shuffle(r, out.map((c) => maybeShiny(r, c)));
}
export function captainOptions(r: Rng): Card[] {
  const pool = [...BASE.filter((c) => c.ovr >= 80 && !c.gk), ...INFORMS.filter((c) => !c.gk)];
  return shuffle(r, pool).slice(0, 5);
}

/* ---------------- Route Draft ---------------- */
export function rollRoute(r: Rng, taken: Set<string>) {
  const routes = ROUTES.filter((rt) => rt.pool.filter((n) => !taken.has(n)).length >= 3);
  const rt = pick(r, routes);
  const avail = rt.pool.filter((n) => !taken.has(n)).map((n) => card(n));
  const wild = avail.filter((c) => rt.wild.includes(c.name));
  const others = avail.filter((c) => !rt.wild.includes(c.name));
  const opts = [...shuffle(r, wild).slice(0, 3), ...shuffle(r, others)].slice(0, 5);
  return { route: rt, options: shuffle(r, opts).map((c) => maybeShiny(r, c)) };
}

/* ---------------- 151 Challenge ---------------- */
export function roll151(r: Rng, taken: Set<string>): Card {
  return maybeShiny(r, pick(r, BASE.filter((c) => !taken.has(c.name))));
}

/* ---------------- Daily SBC ---------------- */
export type Req =
  | { kind: "rating"; min: number }
  | { kind: "chem"; min: number }
  | { kind: "type"; type: string; min: number }
  | { kind: "habitat"; habitat: string; min: number }
  | { kind: "club"; club: string; min: number }
  | { kind: "maxGold"; max: number }
  | { kind: "minBronze"; min: number }
  | { kind: "noIcons" }
  | { kind: "uniqueClubs"; min: number };

export interface Sbc { id: string; title: string; reqs: Req[] }

const SBC_TITLES = ["Kanto Classic", "Type Specialists", "Route Rivals", "Gym Trial", "Underdogs", "Habitat Heroes", "Mixed Bag", "Champion's Test"];
export function dailySbc(dateKey: string): Sbc {
  const r = seeded("sbc:" + dateKey);
  const types = ["water", "poison", "normal", "flying", "grass", "ground", "psychic", "fire", "bug", "rock", "electric"];
  const habs = ["grassland", "forest", "waters-edge", "urban", "mountain", "sea"];
  const clubs = [...new Set(BASE.map((c) => c.club))].filter((cl) => BASE.filter((c) => c.club === cl).length >= 7);
  const reqs: Req[] = [];
  const style = Math.floor(r() * 4);
  reqs.push({ kind: "rating", min: style === 3 ? 66 + Math.floor(r() * 4) : 72 + Math.floor(r() * 9) });
  reqs.push({ kind: "chem", min: 55 + Math.floor(r() * 6) * 5 });
  if (style === 0) reqs.push({ kind: "type", type: pick(r, types), min: 3 + Math.floor(r() * 3) });
  if (style === 1) reqs.push({ kind: "habitat", habitat: pick(r, habs), min: 3 + Math.floor(r() * 3) });
  if (style === 2) reqs.push({ kind: "club", club: pick(r, clubs), min: 2 + Math.floor(r() * 2) }, { kind: "uniqueClubs", min: 5 + Math.floor(r() * 3) });
  if (style === 3) reqs.push({ kind: "maxGold", max: 2 + Math.floor(r() * 2) }, { kind: "minBronze", min: 2 + Math.floor(r() * 3) });
  if (r() < 0.5) reqs.push({ kind: "noIcons" });
  if (r() < 0.5 && style !== 0) reqs.push({ kind: "type", type: pick(r, types), min: 2 });
  return { id: dateKey, title: SBC_TITLES[Math.floor(r() * SBC_TITLES.length)], reqs };
}
export function reqLabel(q: Req): string {
  switch (q.kind) {
    case "rating": return `Squad rating: min. ${q.min}`;
    case "chem": return `Team chemistry: min. ${q.min}`;
    case "type": return `${q.type[0].toUpperCase() + q.type.slice(1)}-type Pokémon: min. ${q.min}`;
    case "habitat": return `${HAB_NAME[q.habitat]} habitat: min. ${q.min}`;
    case "club": return `${q.club} players: min. ${q.min}`;
    case "maxGold": return `Gold cards: max. ${q.max}`;
    case "minBronze": return `Bronze cards: min. ${q.min}`;
    case "noIcons": return `No Icons`;
    case "uniqueClubs": return `Different clubs: min. ${q.min}`;
  }
}
export function reqMet(q: Req, cards: Card[], rating: number, chem: ChemResult): boolean {
  switch (q.kind) {
    case "rating": return rating >= q.min;
    case "chem": return chem.total >= q.min;
    case "type": return cards.filter((c) => c.types.includes(q.type)).length >= q.min;
    case "habitat": return cards.filter((c) => c.habitat === q.habitat).length >= q.min;
    case "club": return cards.filter((c) => c.club === q.club).length >= q.min;
    case "maxGold": return cards.filter((c) => c.ovr >= 75).length <= q.max;
    case "minBronze": return cards.filter((c) => c.ovr <= 64).length >= q.min;
    case "noIcons": return !cards.some((c) => c.tier === "icon");
    case "uniqueClubs": return new Set(cards.map((c) => c.club)).size >= q.min;
  }
}

/* ---------------- seasons ---------------- */
export interface TableRow { name: string; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number; you?: boolean }
export const recordStr = (w: number, d: number, l: number) => `${w}-${d}-${l}`;
export function sortTable(rows: TableRow[]) {
  return rows.sort((a, b) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf);
}
export const formationFill = (f: Formation, cards: (Card | null)[]) => cards.filter(Boolean).length === f.slots.length;
export { weighted };
