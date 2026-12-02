import { BASE, INFORMS, shinyOf } from "../data";
import type { Card } from "../types";
import { weighted, type Rng } from "./rng";

/* Pack mockup (My Club preview). Odds are first-pass and will be tuned by simulation. */
export type PackId = "poke" | "great" | "ultra" | "master";
export interface PackDef { id: PackId; name: string; price: number | null; cards: number; blurb: string; odds: string[] }
export const PACKS: PackDef[] = [
  { id: "poke", name: "Poké Ball", price: 500, cards: 6, blurb: "Mostly bronze, 2 silvers.", odds: ["10% a gold", "1 in 256 shiny per card"] },
  { id: "great", name: "Great Ball", price: 2500, cards: 8, blurb: "Silvers + 1 gold guaranteed.", odds: ["3% In-Form", "1 in 256 shiny per card"] },
  { id: "ultra", name: "Ultra Ball", price: 7500, cards: 10, blurb: "All golds, 1 rare gold guaranteed.", odds: ["8% In-Form", "1% Icon", "1 in 256 shiny per card"] },
  { id: "master", name: "Master Ball", price: null, cards: 3, blurb: "3 rare golds. Earned only.", odds: ["25% In-Form", "10% Icon", "1 in 256 shiny per card"] },
];
export const SHINY = 1 / 256;
export type Force = "none" | "inform" | "icon" | "shiny";

const pool = {
  bronze: BASE.filter((c) => c.ovr <= 64 && c.tier !== "icon"),
  silver: BASE.filter((c) => c.ovr >= 65 && c.ovr <= 74 && c.tier !== "icon"),
  gold: BASE.filter((c) => c.ovr >= 75 && c.tier !== "icon"),
  icon: BASE.filter((c) => c.tier === "icon"),
};
const any = (r: Rng, l: Card[]) => weighted(r, l, () => 1);

export function openPack(r: Rng, id: PackId, force: Force = "none"): Card[] {
  const out: Card[] = [];
  const add = (c: Card) => { if (!out.some((o) => o.name === c.name)) out.push(c); };
  const fill = (n: number, l: Card[]) => { for (let k = 0; out.length < n && k < 200; k++) add(any(r, l)); };
  if (id === "poke") {
    if (r() < 0.1) add(any(r, pool.gold));
    fill(Math.min(6, out.length + 2), pool.silver);
    fill(6, pool.bronze);
  } else if (id === "great") {
    add(r() < 0.03 ? any(r, INFORMS) : any(r, pool.gold));
    fill(8, pool.silver);
  } else if (id === "ultra") {
    if (r() < 0.01) add(any(r, pool.icon));
    if (r() < 0.08) add(any(r, INFORMS));
    add(any(r, pool.gold.filter((c) => c.rare)));
    fill(10, pool.gold);
  } else {
    if (r() < 0.1) add(any(r, pool.icon));
    if (r() < 0.25) add(any(r, INFORMS));
    fill(3, pool.gold.filter((c) => c.rare));
  }
  // preview toggles so every animation can be seen without luck
  if (force === "icon") out[0] = any(r, pool.icon);
  if (force === "inform") out[0] = any(r, INFORMS);
  const cards = out.map((c) => (!c.version && c.tier !== "icon" && r() < SHINY ? shinyOf(c.name) : c));
  if (force === "shiny") { const i = cards.findIndex((c) => !c.version && c.tier !== "icon"); if (i >= 0) cards[i] = shinyOf(cards[i].name); }
  return cards.sort((a, b) => b.ovr - a.ovr);
}

/** The glow colour the ball shows while it wobbles: a hint at the best card inside (like FUT's walkout flare). */
export function flare(best: Card): { color: string; label: string } {
  if (best.version === "shiny") return { color: "rainbow", label: "shiny" };
  if (best.tier === "icon") return { color: "#fff2c2", label: "icon" };
  if (best.version === "inform") return { color: "#f3cf6b", label: "inform" };
  if (best.ovr >= 75) return { color: "#f5c542", label: "gold" };
  if (best.ovr >= 65) return { color: "#dfe6ee", label: "silver" };
  return { color: "#d39a6a", label: "bronze" };
}
export const candyFor = (c: Card) => (c.ovr >= 75 ? 5 : c.ovr >= 65 ? 3 : 1);
