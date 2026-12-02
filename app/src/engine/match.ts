import { nice, typeEffect } from "../data";
import type { Card } from "../types";
import { group } from "./chem";
import type { Rng } from "./rng";
import type { Team } from "./teams";

/* Event-based match engine. Each chance is a short passing move that ends in a block, miss, save or goal;
   the 2D viewer animates the same chain. Chemistry scales effective stats (chem 10 = full, chem 0 ≈ −8%). */

export type Side = 0 | 1;
export type Outcome = "goal" | "save" | "miss" | "block";
export interface ChanceEvent {
  kind: "chance";
  minute: number;
  side: Side;
  chain: number[]; // player indices on the attacking side, last = shooter
  defender: number; // index on defending side
  outcome: Outcome;
  typeBonus: number; // type-effectiveness multiplier shooter → GK
  text: string;
  score: [number, number];
}
export interface MarkerEvent { kind: "kickoff" | "half" | "full"; minute: number; text: string; score: [number, number] }
export type MatchEvent = ChanceEvent | MarkerEvent;

export interface PlayerLine { goals: number; assists: number; shots: number; saves: number; rating: number }
export interface MatchResult {
  teams: [Team, Team];
  score: [number, number];
  pens?: [number, number];
  events: MatchEvent[];
  possession: [number, number];
  shots: [number, number];
  onTarget: [number, number];
  lines: [PlayerLine[], PlayerLine[]];
  motm: { side: Side; idx: number };
  winner: Side | null;
}

const LINE = (slot: string) => {
  const g = group(slot);
  if (g === "GK") return "gk";
  if (["CB", "FB", "WB"].includes(g)) return "def";
  if (["CDM", "CM", "M"].includes(g)) return "mid";
  return "att";
};

interface Eff { c: Card; slot: string; line: string; s: Record<string, number> }
function effective(t: Team): Eff[] {
  return t.cards.map((c, i) => {
    const slot = t.formation.slots[i].pos;
    const chem = t.chem.players[i]?.v ?? 5;
    const fit = t.chem.players[i]?.fit ?? "g";
    const mult = (0.92 + 0.008 * chem) * (fit === "g" ? 1 : fit === "o" ? 0.97 : 0.9);
    const s: Record<string, number> = {};
    const f = c.face;
    const get = (k: string, gkAlt: string) => (c.gk ? f[gkAlt] ?? 55 : f[k] ?? 55);
    s.PAC = get("PAC", "SPD"); s.SHO = get("SHO", "KIC") * (c.gk ? 0.6 : 1); s.PAS = get("PAS", "KIC"); s.DRI = get("DRI", "REF") * (c.gk ? 0.7 : 1);
    s.DEF = get("DEF", "POS"); s.PHY = get("PHY", "HAN");
    s.GK = c.gk ? (f.DIV + f.HAN + f.REF + f.POS) / 4 : Math.min(55, (c.posOvr.GK ?? 40));
    const tac = t.coach.id, line = LINE(slot);
    if (tac === "brock" && line === "def") s.DEF += 3;
    if (tac === "misty" && line === "mid") s.PAS += 3;
    if (tac === "surge" && line === "att") s.PAC += 4;
    if (tac === "erika") for (const k of ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]) s[k] += 1;
    if (tac === "koga" && line === "mid") s.DEF += 3;
    if (tac === "sabrina") { s.PAS += 2; s.DRI += 2; }
    if (tac === "blaine") { s.SHO += 3; s.DEF -= 2; }
    if (tac === "giovanni") s.PHY += 3;
    if (tac === "lorelei" && (line === "def" || line === "gk")) { s.DEF += 2; s.GK += 3; }
    if (tac === "bruno") s.PHY += 3;
    if (tac === "agatha") s.DRI += 3;
    if (tac === "lance" && line === "att") { s.SHO += 2; s.PHY += 2; }
    if (tac === "blue") for (const k of ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]) s[k] += 1.5;
    for (const k in s) s[k] *= mult;
    return { c, slot, line, s };
  });
}
const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
function weightedIdx(r: Rng, ws: number[]) {
  const tot = ws.reduce((a, b) => a + b, 0);
  let x = r() * tot;
  for (let i = 0; i < ws.length; i++) { x -= ws[i]; if (x <= 0) return i; }
  return ws.length - 1;
}

const GOAL_LINES = [
  "{s} picks out the corner! {a} with the assist.",
  "GOAL! {s} smashes it home after {a}'s ball.",
  "{s} finishes coolly — great work from {a}.",
  "What a strike from {s}! {a} set it up.",
];
const SOLO_GOAL = ["{s} goes it alone and scores!", "GOAL! {s} beats the keeper from a tight angle."];
const SAVE_LINES = ["{s} forces a fine save from {k}.", "{k} gets down well to deny {s}.", "Big stop by {k} from {s}'s effort."];
const MISS_LINES = ["{s} drags it wide.", "{s} fires over the bar.", "{s} snatches at it — off target."];
const BLOCK_LINES = ["{d} throws {d2} body in front of {s}'s shot.", "Brilliant block from {d} to stop {s}.", "{d} reads it and cuts out the move."];

export function simulate(home: Team, away: Team, r: Rng, knockout = false): MatchResult {
  const T: [Team, Team] = [home, away];
  const E: [Eff[], Eff[]] = [effective(home), effective(away)];
  const by = (side: Side, line: string) => E[side].filter((p) => p.line === line);
  const mid = (side: Side) => avg([...by(side, "mid"), ...by(side, "att")].map((p) => 0.5 * p.s.PAS + 0.3 * p.s.DRI + 0.2 * p.s.PHY));
  const att = (side: Side) => {
    const w: number[] = E[side].map((p) => (p.line === "att" ? 1 : p.line === "mid" ? 0.6 : 0));
    const v = E[side].map((p) => 0.35 * p.s.SHO + 0.25 * p.s.DRI + 0.2 * p.s.PAS + 0.2 * p.s.PAC);
    return v.reduce((s, x, i) => s + x * w[i], 0) / Math.max(1e-6, w.reduce((a: number, b) => a + b, 0));
  };
  const def = (side: Side) => {
    const w: number[] = E[side].map((p) => (p.line === "def" ? 1 : p.line === "mid" ? 0.5 : 0));
    const v = E[side].map((p) => (p.line === "mid" ? 0.85 : 1) * 0.55 * p.s.DEF + 0.35 * p.s.PHY + 0.1 * p.s.PAC);
    return v.reduce((s, x, i) => s + x * w[i], 0) / Math.max(1e-6, w.reduce((a: number, b) => a + b, 0));
  };

  const possA = Math.min(0.66, Math.max(0.34, 0.5 + (mid(0) - mid(1)) / 90 + (home.coach.id === "misty" ? 0.03 : 0) - (away.coach.id === "misty" ? 0.03 : 0)));
  const edge = ((att(0) - def(1)) - (att(1) - def(0))) / 80;
  const pA = Math.min(0.8, Math.max(0.2, 0.5 + edge + (possA - 0.5) * 0.6));
  const nChances = 18 + Math.floor(r() * 6);

  const events: MatchEvent[] = [];
  const score: [number, number] = [0, 0];
  const shots: [number, number] = [0, 0], onT: [number, number] = [0, 0];
  const lines: [PlayerLine[], PlayerLine[]] = [0, 1].map((s) => T[s].cards.map(() => ({ goals: 0, assists: 0, shots: 0, saves: 0, rating: 6.4 }))) as [PlayerLine[], PlayerLine[]];
  const minutes = Array.from({ length: nChances }, () => 1 + Math.floor(r() * 90)).sort((a, b) => a - b);
  events.push({ kind: "kickoff", minute: 0, text: `Kick-off! ${home.name} vs ${away.name}.`, score: [0, 0] });
  let halfDone = false;

  for (const minute of minutes) {
    if (!halfDone && minute > 45) {
      halfDone = true;
      events.push({ kind: "half", minute: 45, text: `Half-time: ${home.short} ${score[0]}–${score[1]} ${away.short}.`, score: [...score] as [number, number] });
    }
    const side: Side = r() < pA ? 0 : 1;
    const opp: Side = side === 0 ? 1 : 0;
    const A = E[side], D = E[opp];
    // build-up chain: start deep, 1–3 passes, finish with an attacker
    const startW = A.map((p) => (p.line === "def" ? 1.2 : p.line === "mid" ? 1.5 : p.line === "gk" ? 0.2 : 0.4) * p.s.PAS);
    const chain = [weightedIdx(r, startW)];
    const passes = 1 + Math.floor(r() * 3);
    for (let k = 0; k < passes; k++) {
      const w = A.map((p, i) => (chain.includes(i) ? 0 : p.line === "mid" ? 1.4 : p.line === "att" ? 1.0 : 0.3) * p.s.PAS);
      chain.push(weightedIdx(r, w));
    }
    const shootW = A.map((p, i) => (i === chain[chain.length - 1] ? 0.3 : 1) * (group(p.slot) === "ST" ? 3.2 : p.line === "att" ? 2.2 : p.line === "mid" ? 0.8 : 0.12) * p.s.SHO ** 2 / 4000);
    const shooter = weightedIdx(r, shootW);
    if (chain[chain.length - 1] !== shooter) chain.push(shooter);
    const dW = D.map((p) => (p.line === "def" ? 2 : p.line === "mid" ? 0.9 : 0.05) * p.s.DEF);
    const defender = weightedIdx(r, dW);
    const gkIdx = D.findIndex((p) => p.line === "gk");
    const S = A[shooter], P = A[chain[chain.length - 2] ?? shooter], Dd = D[defender], K = D[gkIdx >= 0 ? gkIdx : 0];

    const attQ = 0.55 * S.s.SHO + 0.25 * S.s.DRI + 0.2 * P.s.PAS + (side === 0 && home.coach.id === "sabrina" ? 2 : 0);
    const defQ = 0.65 * Dd.s.DEF + 0.35 * Dd.s.PHY;
    const pBlock = Math.min(0.4, Math.max(0.12, 0.25 + (defQ - attQ) / 140));
    const te = typeEffect(S.c.types, K.c.types);
    const typeBonus = te >= 4 ? 1.4 : te >= 2 ? 1.22 : te === 0 ? 0.7 : te <= 0.25 ? 0.7 : te <= 0.5 ? 0.84 : 1;
    let outcome: Outcome;
    shots[side]++;
    lines[side][shooter].shots++;
    if (r() < pBlock) outcome = "block";
    else {
      const pOn = Math.min(0.72, Math.max(0.3, 0.46 + (S.s.SHO - 70) / 160));
      if (r() > pOn) outcome = "miss";
      else {
        onT[side]++;
        const pGoal = Math.min(0.55, Math.max(0.12, 0.27 * Math.pow(attQ / Math.max(40, K.s.GK), 1.5) * typeBonus));
        outcome = r() < pGoal ? "goal" : "save";
      }
    }
    const sN = nice(S.c.name), aN = nice(P.c.name), kN = nice(K.c.name), dN = nice(Dd.c.name);
    const pickT = (arr: string[]) => arr[Math.floor(r() * arr.length)];
    let text = "";
    if (outcome === "goal") {
      score[side]++;
      lines[side][shooter].goals++;
      lines[side][shooter].rating += 1.1;
      if (P !== S) { lines[side][chain[chain.length - 2]].assists++; lines[side][chain[chain.length - 2]].rating += 0.7; }
      lines[opp][gkIdx].rating -= 0.35;
      D.forEach((p, i) => { if (p.line === "def") lines[opp][i].rating -= 0.12; });
      text = (P !== S ? pickT(GOAL_LINES) : pickT(SOLO_GOAL)).replace("{s}", sN).replace("{a}", aN);
      if (typeBonus > 1) text += " Super effective!";
      if (typeBonus < 1) text += " Even though it wasn't very effective!";
    } else if (outcome === "save") {
      lines[opp][gkIdx].saves++;
      lines[opp][gkIdx].rating += 0.35;
      text = pickT(SAVE_LINES).replace("{s}", sN).replace("{k}", kN);
    } else if (outcome === "miss") {
      lines[side][shooter].rating -= 0.1;
      text = pickT(MISS_LINES).replace("{s}", sN);
    } else {
      lines[opp][defender].rating += 0.3;
      text = pickT(BLOCK_LINES).replace(/\{d\}/, dN).replace("{d2}", "its").replace("{s}", sN);
    }
    chain.forEach((i) => (lines[side][i].rating += 0.08));
    events.push({ kind: "chance", minute, side, chain, defender, outcome, typeBonus, text, score: [...score] as [number, number] });
  }
  if (!halfDone) events.push({ kind: "half", minute: 45, text: `Half-time: ${home.short} ${score[0]}–${score[1]} ${away.short}.`, score: [...score] as [number, number] });
  events.sort((a, b) => a.minute - b.minute || (a.kind === "half" ? -1 : 0));

  // clean sheets
  for (const s of [0, 1] as Side[]) {
    const o: Side = s === 0 ? 1 : 0;
    if (score[o] === 0) E[s].forEach((p, i) => { if (p.line === "def" || p.line === "gk") lines[s][i].rating += 0.5; });
  }
  for (const s of [0, 1] as Side[]) lines[s].forEach((l) => (l.rating = Math.max(3, Math.min(10, Math.round((l.rating + (r() - 0.5) * 0.5) * 10) / 10))));

  let pens: [number, number] | undefined;
  let winner: Side | null = score[0] > score[1] ? 0 : score[1] > score[0] ? 1 : null;
  if (knockout && winner === null) {
    pens = [0, 0];
    const taker = (s: Side, k: number) => E[s].filter((p) => p.line !== "gk").sort((a, b) => b.s.SHO - a.s.SHO)[k % 10];
    const keeper = (s: Side) => E[s].find((p) => p.line === "gk") || E[s][0];
    for (let k = 0; k < 20; k++) {
      for (const s of [0, 1] as Side[]) {
        const o: Side = s === 0 ? 1 : 0;
        if (r() < 0.74 + (taker(s, k).s.SHO - keeper(o).s.GK) / 220) pens[s]++;
      }
      if (k >= 4 && pens[0] !== pens[1]) break;
    }
    winner = pens[0] > pens[1] ? 0 : 1;
  }
  events.push({ kind: "full", minute: 90, text: `Full-time: ${home.short} ${score[0]}–${score[1]} ${away.short}${pens ? ` (${pens[0]}–${pens[1]} pens)` : ""}.`, score: [...score] as [number, number] });

  let motm = { side: 0 as Side, idx: 0 }, best = -1;
  for (const s of [0, 1] as Side[]) lines[s].forEach((l, i) => { const v = l.rating + (winner === s ? 0.3 : 0); if (v > best) { best = v; motm = { side: s, idx: i }; } });
  const pos = Math.round(possA * 100);
  return { teams: T, score, pens, events, possession: [pos, 100 - pos], shots, onTarget: onT, lines, motm, winner };
}

/** Quick result for season tables (no events needed beyond the score). */
export const quickResult = (home: Team, away: Team, r: Rng) => simulate(home, away, r).score;
