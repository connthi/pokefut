import { useMemo, useRef, useState } from "react";
import Card from "../components/Card";
import { useWalkout } from "../components/Walkout";
import { isWalkout } from "../components/Reveal";
import { BASE, nice } from "../data";
import { candyFor, flare, openPack, PACKS, type Force, type PackId } from "../engine/packs";
import { freshRng, mulberry32, shuffle } from "../engine/rng";
import { load, save } from "../engine/storage";
import { spriteSrc } from "../settings";
import type { Card as C } from "../types";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
type Phase = "store" | "drop" | "wobble" | "click" | "reveal";
interface Dex { owned: string[]; candy: number; coins: number }
const START: Dex = (() => {
  // mock save: a club a few hours in, ~45 Pokémon caught
  const r = mulberry32(7);
  return { owned: shuffle(r, BASE.filter((c) => c.name !== "mew" && c.tier !== "icon")).slice(0, 45).map((c) => c.name), candy: 12, coins: 40000 };
})();

export function Ball({ id, glow, wobble, size = 220 }: { id: PackId; glow?: string; wobble?: number; size?: number }) {
  return (
    <div className={`pball pb-${id} ${wobble ? `wob wob${wobble}` : ""}`} style={{ width: size, height: size, ["--glow" as string]: glow === "rainbow" ? "#fff" : glow || "transparent" }}>
      {glow === "rainbow" && <div className="rainbow" />}
      <div className="top" /><div className="band" /><div className="pbtn"><i /></div>
      {id === "master" && <div className="mark" style={{ fontSize: size * 0.2 }}>M</div>}
    </div>
  );
}

export default function PacksPreview() {
  const [tab, setTab] = useState<"store" | "dex">("store");
  const [dex, setDexState] = useState<Dex>(() => load("mock:dex", START));
  const setDex = (d: Dex) => { setDexState(d); save("mock:dex", d); };
  const [phase, setPhase] = useState<Phase>("store");
  const [pack, setPack] = useState<PackId>("poke");
  const [cards, setCards] = useState<C[]>([]);
  const [wob, setWob] = useState(0);
  const [newSet, setNewSet] = useState<Set<string>>(new Set());
  const [force, setForce] = useState<Force>("none");
  const walkout = useWalkout();
  const rng = useRef(freshRng());

  const open = async (id: PackId) => {
    const def = PACKS.find((p) => p.id === id)!;
    if (def.price && dex.coins < def.price) return;
    const got = openPack(rng.current, id, force);
    const fresh = new Set(got.filter((c) => !dex.owned.includes(c.name)).map((c) => c.name));
    setPack(id); setCards(got); setNewSet(fresh); setWob(0); setPhase("drop");
    await sleep(900);
    setPhase("wobble");
    for (const k of [1, 2, 3]) { setWob(k); await sleep(k === 3 ? 1100 : 900); }
    setPhase("click"); await sleep(900);
    const best = got[0];
    if (isWalkout(best)) await walkout(best);
    setPhase("reveal");
    const candy = got.filter((c) => !fresh.has(c.name)).reduce((s, c) => s + candyFor(c), 0);
    setDex({ owned: [...new Set([...dex.owned, ...got.map((c) => c.name)])], candy: dex.candy + candy, coins: dex.coins - (def.price || 0) });
  };

  const fl = cards[0] ? flare(cards[0]) : null;
  const dupCandy = cards.filter((c) => !newSet.has(c.name)).reduce((s, c) => s + candyFor(c), 0);

  if (phase !== "store" && phase !== "reveal")
    return (
      <div className="packstage" onClick={() => {}}>
        <div className={`packlight ${phase}`} style={{ ["--glow" as string]: fl && phase !== "drop" ? (fl.color === "rainbow" ? "#ffd1f3" : fl.color) : "transparent" }} />
        <div className={`dropin ${phase}`}><Ball id={pack} glow={phase === "drop" ? undefined : fl?.color} wobble={phase === "wobble" ? wob : 0} /></div>
        <div className="packcap">
          {phase === "drop" && `${PACKS.find((p) => p.id === pack)!.name}…`}
          {phase === "wobble" && <span className="wobdots">{[1, 2, 3].map((k) => <i key={k} className={k <= wob ? "on" : ""} />)}</span>}
          {phase === "click" && <span className="clicktxt">*click*</span>}
        </div>
        {phase === "click" && <div className="burst">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ ["--a" as string]: `${i * (360 / 14)}deg` }}>✦</i>)}</div>}
      </div>
    );

  return (
    <>
      <h1>My Club · <b>Packs</b> <span className="chip" style={{ verticalAlign: "middle" }}>PREVIEW</span></h1>
      <p className="lead">Mockup of the pack-based mode. Coins are <b>earned only</b> (matches, SBCs, Gym badges), never bought. Duplicates turn into <b>Rare Candy</b> for evolving cards, and <b>Mew can't be packed</b>: it's the reward for completing the other 150. This page uses a mock save that's a few hours into a club.</p>
      <div className="filters">
        <div className="mini-seg"><button className={tab === "store" ? "on" : ""} onClick={() => { setTab("store"); setPhase("store"); }}>Store</button><button className={tab === "dex" ? "on" : ""} onClick={() => setTab("dex")}>Pokédex</button></div>
        <span className="chip">🪙 {dex.coins.toLocaleString()} coins</span>
        <span className="chip">🍬 {dex.candy} Rare Candy</span>
        <span className="chip">📕 {dex.owned.length}/150 caught</span>
        <div className="spacer" />
        <span className="muted" style={{ fontSize: 12 }}>Preview pulls:</span>
        <div className="mini-seg">{(["none", "inform", "icon", "shiny"] as Force[]).map((f) => <button key={f} className={force === f ? "on" : ""} onClick={() => setForce(f)}>{f === "none" ? "Real odds" : `Force ${f === "inform" ? "In-Form" : f}`}</button>)}</div>
        <button className="btn ghost sm" onClick={() => setDex(START)}>Reset mock save</button>
      </div>

      {tab === "store" && phase === "store" && (
        <div className="packgrid">
          {PACKS.map((p) => (
            <div key={p.id} className="box packcard">
              <Ball id={p.id} size={130} />
              <h3>{p.name}</h3>
              <div className="muted" style={{ fontSize: 13 }}>{p.cards} cards · {p.blurb}</div>
              <ul>{p.odds.map((o) => <li key={o}>{o}</li>)}</ul>
              <button className="btn wide" disabled={p.price !== null && dex.coins < p.price} onClick={() => open(p.id)}>{p.price ? `Open · 🪙 ${p.price.toLocaleString()}` : "Open (reward)"}</button>
            </div>
          ))}
        </div>
      )}

      {tab === "store" && phase === "reveal" && (
        <div className="box">
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div className="phase">{PACKS.find((p) => p.id === pack)!.name} · {cards.length} cards</div>
            <span className="chip" style={{ color: "var(--good)" }}>+{newSet.size} new to your Pokédex</span>
            {dupCandy > 0 && <span className="chip">🍬 +{dupCandy} Rare Candy from duplicates</span>}
            <div className="spacer" />
            <button className="btn sm" onClick={() => open(pack)} disabled={(PACKS.find((p) => p.id === pack)!.price ?? 0) > dex.coins}>Open another</button>
            <button className="btn ghost sm" onClick={() => setPhase("store")}>Back to store</button>
          </div>
          <div className="revealgrid">
            {cards.map((c, i) => (
              <div key={c.key + i} className="rv" style={{ animationDelay: `${i * 90}ms` }}>
                <Card c={c} w={165} flip />
                <div className={`rvtag ${newSet.has(c.name) ? "new" : "dupe"}`}>{newSet.has(c.name) ? "NEW · added to Pokédex" : `DUPLICATE · 🍬 +${candyFor(c)}`}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "dex" && <DexView owned={new Set(dex.owned)} />}
    </>
  );
}

function DexView({ owned }: { owned: Set<string> }) {
  const all = BASE.slice().sort((a, b) => a.id - b.id);
  const caught = all.filter((c) => c.name !== "mew" && owned.has(c.name)).length;
  const clubs = useMemo(() => {
    const m = new Map<string, C[]>();
    BASE.forEach((c) => m.set(c.club, [...(m.get(c.club) || []), c]));
    return [...m.entries()].map(([club, cs]) => ({ club, total: cs.length, have: cs.filter((c) => owned.has(c.name)).length })).sort((a, b) => b.have / b.total - a.have / a.total);
  }, [owned]);
  return (
    <div className="row2">
      <div className="box">
        <h3>Kanto Pokédex</h3>
        <div className="kv2"><span>Caught</span><b>{caught}/150</b></div>
        <div className="dexbar"><i style={{ width: `${(caught / 150) * 100}%` }} /></div>
        <div className="muted" style={{ fontSize: 12.5, margin: "6px 0 12px" }}>Catch all 150 to unlock <b style={{ color: "var(--text)" }}>Mew</b>.</div>
        <h3>Club sets</h3>
        <div className="muted" style={{ fontSize: 12.5, marginBottom: 6 }}>Complete a club for its themed pack.</div>
        {clubs.map((c) => (
          <div key={c.club} className="clubrow">
            <span>{c.club}</span><b>{c.have}/{c.total}</b>
            <div className="dexbar sm"><i style={{ width: `${(c.have / c.total) * 100}%`, background: c.have === c.total ? "var(--good)" : undefined }} /></div>
          </div>
        ))}
      </div>
      <div className="box">
        <div className="dexgrid">
          {all.map((c) => {
            const has = owned.has(c.name), mew = c.name === "mew";
            return (
              <div key={c.id} className={`dx ${has ? "has" : ""} ${mew ? "mew" : ""} t-${c.tier}`} title={has ? nice(c.name) : mew ? "Complete the Pokédex to unlock" : "???"}>
                <img src={spriteSrc("pixel", c.id, false)} alt="" />
                <span>{String(c.id).padStart(3, "0")}</span>
                {mew && !has && <em>🔒</em>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
