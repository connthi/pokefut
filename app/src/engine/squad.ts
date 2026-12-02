import { toPng } from "html-to-image";
import { card, hasCard } from "../data";
import type { Card, Squad } from "../types";
import { load, save } from "./storage";
import { formationById } from "./formations";
import { makeTeam, type Team } from "./teams";
import { coachById } from "../data";

export const DEFAULT_SQUAD: Squad = {
  formation: "433-2",
  players: ["kangaskhan", "tauros", "rhydon", "dragonite", "gyarados", "exeggutor", "poliwrath", "vaporeon", "zapdos", "arcanine:inform", "jolteon"],
  coach: "surge",
  name: "Safari Zone Surge FC",
};
export const loadSquad = (key = "squad"): Squad => load<Squad>(key, DEFAULT_SQUAD);
export const saveSquad = (s: Squad, key = "squad") => save(key, s);
export const squadCards = (s: Squad): (Card | null)[] => s.players.map((k) => (k && hasCard(k) ? card(k) : null));
export const isComplete = (s: Squad) => squadCards(s).every(Boolean) && s.players.length === formationById(s.formation).slots.length;
export function squadTeam(s: Squad, name?: string): Team {
  return makeTeam(name || s.name || "My Kanto XI", "YOU", s.formation, squadCards(s) as Card[], coachById(s.coach), "#f5c542");
}

export function squadToLink(s: Squad) {
  const p = new URLSearchParams({ f: s.formation, c: s.coach, p: s.players.map((k) => k || "-").join(","), n: s.name || "" });
  return `${location.origin}${location.pathname}#/builder?${p.toString()}`;
}
export function squadFromHash(): Squad | null {
  const qs = location.hash.split("?")[1];
  if (!qs) return null;
  const p = new URLSearchParams(qs);
  if (!p.get("p")) return null;
  const players = p.get("p")!.split(",").map((k) => (k === "-" || !hasCard(k) ? null : k));
  return { formation: p.get("f") || "433", coach: p.get("c") || "oak", players, name: p.get("n") || "Shared XI" };
}

export async function exportStage(id: string, filename: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const url = await toPng(el, { width: 1160, height: 860, pixelRatio: 1, style: { transform: "none" }, cacheBust: true });
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}
