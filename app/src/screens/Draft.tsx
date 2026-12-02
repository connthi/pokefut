import { useMemo, useRef, useState } from "react";
import FormationPreview from "../components/FormationPreview";
import MatchView from "../components/MatchView";
import Reveal from "../components/Reveal";
import Stage from "../components/Stage";
import { COACHES, coachById, nice } from "../data";
import { captainOptions, draftOptions } from "../engine/challenges";
import { computeChem, posFit, scoreTier, squadRating } from "../engine/chem";
import { FORMATIONS, formationById, slotLabel } from "../engine/formations";
import { simulate, type MatchResult } from "../engine/match";
import { freshRng, shuffle, type Rng } from "../engine/rng";
import { updateRecords, getRecords } from "../engine/storage";
import { draftOpponent, makeTeam, ovrAt } from "../engine/teams";
import type { Card } from "../types";

type Phase = "formation" | "captain" | "slots" | "coach" | "ready" | "match" | "over";
const ROUNDS = ["Round of 16", "Quarter-final", "Semi-final", "Final"];

export default function Draft() {
  const rng = useRef<Rng>(freshRng());
  const [phase, setPhase] = useState<Phase>("formation");
  const [fid, setFid] = useState("433");
  const [players, setPlayers] = useState<(Card | null)[]>([]);
  const [slot, setSlot] = useState<number | null>(null);
  const [opts, setOpts] = useState<Card[] | null>(null);
  const [rerolls, setRerolls] = useState(2);
  const [coachId, setCoachId] = useState("oak");
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<("W" | "L")[]>([]);
  const [match, setMatch] = useState<MatchResult | null>(null);
  const formChoices = useMemo(() => shuffle(rng.current, FORMATIONS).slice(0, 5), []);
  const capOpts = useMemo(() => (phase === "captain" ? captainOptions(rng.current) : []), [phase]);
  const coachOpts = useMemo(() => (phase === "coach" ? shuffle(rng.current, COACHES.filter((c) => c.id !== "oak")).slice(0, 3) : []), [phase]);
  const F = formationById(fid);
  const taken = new Set(players.filter(Boolean).map((c) => c!.name));
  const filled = players.filter(Boolean).length;
  const rating = squadRating(players.filter(Boolean).map((c) => c!.ovr));

  const reset = () => {
    rng.current = freshRng();
    setPhase("formation"); setPlayers([]); setSlot(null); setOpts(null); setRerolls(2); setRound(0); setResults([]); setMatch(null);
  };
  const place = (i: number, c: Card) => {
    const p = players.slice(); p[i] = c; setPlayers(p); setSlot(null); setOpts(null);
    if (p.filter(Boolean).length === F.slots.length) setPhase("coach");
  };
  const openSlot = (i: number) => {
    if (phase !== "slots" || players[i] || opts) return;
    setSlot(i);
    setOpts(draftOptions(rng.current, F.slots[i].pos, taken));
  };
  const playRound = () => {
    const me = makeTeam("My Draft XI", "YOU", fid, players as Card[], coachById(coachId), "#f5c542");
    const target = Math.max(60, Math.min(92, rating - 5 + round * 3));
    setMatch(simulate(me, draftOpponent(rng.current, target), rng.current, true));
    setPhase("match");
  };
  const afterMatch = () => {
    const won = match!.winner === 0;
    const res = [...results, won ? "W" : "L"] as ("W" | "L")[];
    setResults(res); setMatch(null);
    const wins = res.filter((x) => x === "W").length;
    if (!won || round === 3) {
      updateRecords((r) => ({ ...r, draftRuns: r.draftRuns + 1, draftBest: Math.max(r.draftBest, wins) }));
      setPhase("over");
    } else { setRound(round + 1); setPhase("ready"); }
  };

  if (phase === "match" && match) return <MatchView result={match} title={`Draft · ${ROUNDS[round]}`} onDone={afterMatch} doneLabel="Continue" />;

  const stage = (
    <div className="stagewrap" style={{ marginTop: 14 }}>
      <Stage id="draft-stage" formation={F} cards={F.slots.map((_, i) => players[i] || null)} coach={coachById(coachId)} squadName="My Draft XI"
        selected={slot} onSlot={openSlot} interactive />
    </div>
  );
  const rec = getRecords();
  return (
    <>
      <h1>FUT <b>Draft</b></h1>
      <p className="lead">Pick a formation and a captain, then <b>click any empty slot</b> to see 5 options for it. Cards come face-down; special pulls get a walkout. You have <b>2 rerolls</b>. Then win 4 knockout matches in a row. <span className="muted">Best: {rec.draftBest}/4 wins · best score {rec.draftBestScore || "–"}{rec.fabled ? ` · 🌟 Fabled 193 ×${rec.fabled}` : ""} · {rec.draftRuns} runs</span></p>

      {phase === "formation" && (
        <div className="box">
          <div className="phase">Step 1 · Choose a formation</div>
          <div className="btns" style={{ marginTop: 10 }}>{formChoices.map((f) => <FormationPreview key={f.id} f={f} onClick={() => { setFid(f.id); setPlayers(f.slots.map(() => null)); setPhase("captain"); }} />)}</div>
        </div>
      )}

      {phase === "captain" && (
        <div className="box">
          <div className="phase">Step 2 · Choose your captain</div>
          <Reveal options={capOpts} onPick={(c) => {
            const order = F.slots.map((s, i) => ({ i, f: posFit(c, s.pos), o: ovrAt(c, s.pos) })).filter((x) => F.slots[x.i].pos !== "GK").sort((a, b) => (a.f === b.f ? (F.slots[b.i].pos === c.pos ? 1 : 0) - (F.slots[a.i].pos === c.pos ? 1 : 0) || b.o - a.o : a.f === "g" ? -1 : b.f === "g" ? 1 : a.f === "o" ? -1 : 1));
            const p = F.slots.map(() => null as Card | null); p[order[0].i] = c; setPlayers(p); setPhase("slots");
          }} hint={(c) => `${c.pos} · ${nice(c.name)}`} />
        </div>
      )}

      {phase === "slots" && (
        <div className="box">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div className="phase">Step 3 · {opts ? `Pick your ${slotLabel(F.slots[slot!].pos)}` : "Click an empty slot on the pitch"}</div>
            <div className="progress" style={{ flex: 1, minWidth: 160, margin: 0 }}>{F.slots.map((_, i) => <i key={i} className={players[i] ? "done" : slot === i ? "now" : ""} />)}</div>
            <span className="pill"><small>PICKS</small>{filled}/11</span>
            <span className="pill"><small>REROLLS</small>{rerolls}</span>
            {opts && <button className="btn ghost sm" disabled={rerolls === 0} onClick={() => { setRerolls(rerolls - 1); setOpts(draftOptions(rng.current, F.slots[slot!].pos, taken)); }}>Reroll</button>}
          </div>
          {opts && <Reveal options={opts} onPick={(c) => place(slot!, c)} hint={(c) => { const f = posFit(c, F.slots[slot!].pos); return <span style={{ color: f === "g" ? "var(--good)" : f === "o" ? "var(--warn)" : "var(--bad)" }}>{ovrAt(c, F.slots[slot!].pos)} at {slotLabel(F.slots[slot!].pos)}</span>; }} />}
        </div>
      )}

      {phase === "coach" && (
        <div className="box">
          <div className="phase">Step 4 · Choose your coach</div>
          <div className="btns" style={{ marginTop: 10 }}>
            {coachOpts.map((c) => (
              <button key={c.id} className="box" style={{ cursor: "pointer", color: "var(--text)", textAlign: "left", width: 240 }} onClick={() => {
                setCoachId(c.id); setPhase("ready");
                const sc = squadRating(players.map((p) => p!.ovr)) + computeChem(F, players, c).total;
                updateRecords((r) => ({ ...r, draftBestScore: Math.max(r.draftBestScore, sc), fabled: r.fabled + (sc >= 193 ? 1 : 0) }));
              }}>
                <div style={{ font: "800 22px Barlow Condensed", textTransform: "uppercase" }}>{c.name}</div>
                <div className="muted" style={{ fontSize: 13 }}>{c.gym} · {c.type ? `+1 chem to ${c.type} types` : "+1 chem to every type"}</div>
                <div style={{ fontSize: 13, marginTop: 4 }}><b>{c.tactic}:</b> {c.tacticDesc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {(phase === "ready" || phase === "over") && (() => {
        const sc = rating + computeChem(F, players, coachById(coachId)).total, t = scoreTier(sc);
        return <div className="box" style={{ marginBottom: 12, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
          <div className="phase">Draft score</div>
          <b style={{ font: "800 44px/1 Barlow Condensed", color: t.color }}>{sc}</b>
          <span className="chip" style={{ background: t.color, color: "#0a0e13", borderColor: t.color }}>{t.label}</span>
          <span className="muted" style={{ fontSize: 13 }}>Rating {rating} + Chem {sc - rating} · Landmarks: 170 Solid · 180 Elite · 185 World Class · 190 Legendary · 193 the Fabled · Your best: {getRecords().draftBestScore || "–"}</span>
        </div>;
      })()}
      {(phase === "ready" || phase === "over") && (
        <div className="box">
          <div className="knock">
            {ROUNDS.map((r, i) => <div key={r} className={`kn ${results[i] === "W" ? "won" : results[i] === "L" ? "lost" : i === round && phase === "ready" ? "next" : ""}`}><small className="muted">{r}</small><b>{results[i] === "W" ? "Won" : results[i] === "L" ? "Lost" : i === round && phase === "ready" ? "Next" : "–"}</b></div>)}
          </div>
          <div className="btns" style={{ marginTop: 12 }}>
            {phase === "ready" && <button className="btn" onClick={playRound}>Play {ROUNDS[round]} ▶</button>}
            {phase === "over" && <div style={{ font: "800 28px Barlow Condensed", textTransform: "uppercase", alignSelf: "center" }}>{results.filter((x) => x === "W").length === 4 ? "🏆 Draft champions! 4/4" : `Run over · ${results.filter((x) => x === "W").length}/4 wins`}</div>}
            <button className="btn ghost" onClick={reset}>New draft</button>
          </div>
        </div>
      )}
      {phase !== "formation" && stage}
    </>
  );
}
