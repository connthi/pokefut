import { useEffect, useMemo, useRef, useState } from "react";
import FormationPreview from "../components/FormationPreview";
import MatchView from "../components/MatchView";
import Reveal from "../components/Reveal";
import Stage from "../components/Stage";
import { BASE, COACHES, coachById, nice } from "../data";
import { roll151, rollRoute, recordStr } from "../engine/challenges";
import { posFit } from "../engine/chem";
import { FORMATIONS, formationById, slotLabel } from "../engine/formations";
import { simulate, type MatchResult } from "../engine/match";
import { freshRng, mulberry32, pick, shuffle, type Rng } from "../engine/rng";
import { getRecords, updateRecords } from "../engine/storage";
import { GYMS, gymTeam, makeTeam, ovrAt } from "../engine/teams";
import type { Card, Route } from "../types";

type Phase = "formation" | "roll" | "coach" | "season";
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const LEAGUE = GYMS.filter((g) => !g.hidden);

export default function RollChallenge({ mode }: { mode: "151" | "route" }) {
  const rng = useRef<Rng>(freshRng());
  const seed = useRef(Math.floor(Math.random() * 1e9));
  const [phase, setPhase] = useState<Phase>("formation");
  const [fid, setFid] = useState("433");
  const [players, setPlayers] = useState<(Card | null)[]>([]);
  const [opts, setOpts] = useState<Card[] | null>(null);
  const [route, setRoute] = useState<Route | null>(null);
  const [pending, setPending] = useState<Card | null>(null);
  const [rolling, setRolling] = useState<string | null>(null);
  const [rerolls, setRerolls] = useState(mode === "151" ? 3 : 2);
  const [coachId, setCoachId] = useState("oak");
  const [results, setResults] = useState<{ gs: number; ga: number; opp: string }[]>([]);
  const [simming, setSimming] = useState(false);
  const [watch, setWatch] = useState<MatchResult | null>(null);
  const F = formationById(fid);
  const taken = useMemo(() => new Set(players.filter(Boolean).map((c) => c!.name)), [players]);
  const filled = players.filter(Boolean).length;
  const coachOpts = useMemo(() => (phase === "coach" ? shuffle(rng.current, COACHES.filter((c) => c.id !== "oak")).slice(0, 3) : []), [phase]);
  const title = mode === "151" ? "151 Challenge" : "Route Draft";
  const rec = getRecords();

  const doRoll = async () => {
    setOpts(null); setPending(null);
    const names = mode === "151" ? BASE.map((c) => nice(c.name)) : ["Route 1", "Mt. Moon", "Safari Zone", "Seafoam Islands", "Rock Tunnel", "Power Plant", "Viridian Forest", "Route 24"];
    for (let k = 0; k < 10; k++) { setRolling(pick(rng.current, names)); await sleep(70 + k * 12); }
    if (mode === "151") { setRolling(null); setOpts([roll151(rng.current, taken)]); }
    else { const r = rollRoute(rng.current, taken); setRolling(null); setRoute(r.route); setOpts(r.options); }
  };
  useEffect(() => { if (phase === "roll" && !opts && !pending && !rolling && filled < 11) doRoll(); /* eslint-disable-line */ }, [phase, filled]);

  const placeAt = (i: number) => {
    if (!pending || players[i]) return;
    const p = players.slice(); p[i] = pending; setPlayers(p); setPending(null); setOpts(null); setRoute(null);
    if (p.filter(Boolean).length === 11) setPhase("coach");
  };
  const runSeason = async () => {
    setSimming(true); setResults([]);
    const me = makeTeam("My XI", "YOU", fid, players as Card[], coachById(coachId), "#f5c542");
    const out: { gs: number; ga: number; opp: string }[] = [];
    for (let i = 0; i < LEAGUE.length; i++) {
      const m = simulate(me, gymTeam(LEAGUE[i]), mulberry32(seed.current + i));
      out.push({ gs: m.score[0], ga: m.score[1], opp: LEAGUE[i].leader });
      setResults([...out]);
      await sleep(260);
    }
    const w = out.filter((r) => r.gs > r.ga).length, d = out.filter((r) => r.gs === r.ga).length, l = out.length - w - d;
    const pts = w * 3 + d;
    updateRecords((r) => mode === "151"
      ? (pts > r.c151BestPts ? { ...r, c151BestPts: pts, c151Best: recordStr(w, d, l) } : r)
      : (pts > r.routeBestPts ? { ...r, routeBestPts: pts, routeBest: recordStr(w, d, l) } : r));
    setSimming(false);
  };
  const watchMatch = (i: number) => {
    const me = makeTeam("My XI", "YOU", fid, players as Card[], coachById(coachId), "#f5c542");
    setWatch(simulate(me, gymTeam(LEAGUE[i]), mulberry32(seed.current + i)));
  };
  const reset = () => { rng.current = freshRng(); seed.current = Math.floor(Math.random() * 1e9); setPhase("formation"); setPlayers([]); setOpts(null); setPending(null); setRoute(null); setRerolls(mode === "151" ? 3 : 2); setResults([]); };

  if (watch) return <MatchView result={watch} title={`${title} · Indigo League`} onDone={() => setWatch(null)} doneLabel="Back to season" />;
  const w = results.filter((r) => r.gs > r.ga).length, d = results.filter((r) => r.gs === r.ga).length, l = results.length - w - d;

  return (
    <>
      <h1>{mode === "151" ? <>151 <b>Challenge</b></> : <>Route <b>Draft</b></>}</h1>
      <p className="lead">{mode === "151"
        ? <>Each round rolls <b>one random Pokémon</b> from the original 151. Your only choice is where it plays. 3 rerolls per run.</>
        : <>Each round rolls a <b>Kanto location</b>. Pick 1 of up to 5 Pokémon found there (any evolution stage), then place it. 2 rerolls per run.</>}
        {" "}Fill the XI, pick a coach, then play the <b>Indigo League</b>: 8 Gyms, the Elite Four and Champion Blue. Can you go 13-0? <span className="muted">Best: {mode === "151" ? rec.c151Best : rec.routeBest}</span></p>

      {phase === "formation" && (
        <div className="box"><div className="phase">Choose a formation</div>
          <div className="btns" style={{ marginTop: 10 }}>{FORMATIONS.map((f) => <FormationPreview key={f.id} f={f} onClick={() => { setFid(f.id); setPlayers(f.slots.map(() => null)); setPhase("roll"); }} />)}</div>
        </div>
      )}

      {phase === "roll" && (
        <div className="box">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <div className="phase">Round {Math.min(filled + 1, 11)} of 11</div>
            <div className="progress" style={{ flex: 1, minWidth: 160, margin: 0 }}>{F.slots.map((_, i) => <i key={i} className={i < filled ? "done" : i === filled ? "now" : ""} />)}</div>
            <span className="pill"><small>REROLLS</small>{rerolls}</span>
            <button className="btn ghost sm" disabled={rerolls === 0 || !!rolling || !!pending} onClick={() => { setRerolls(rerolls - 1); doRoll(); }}>Reroll</button>
          </div>
          {rolling && <div style={{ textAlign: "center", font: "800 44px Barlow Condensed", textTransform: "uppercase", padding: "40px 0", color: "var(--accent)" }}>ROLLING… {rolling}</div>}
          {route && !rolling && <div style={{ textAlign: "center", font: "800 30px Barlow Condensed", textTransform: "uppercase", marginTop: 10 }}>📍 {route.name}</div>}
          {opts && !pending && <Reveal options={opts} onPick={setPending} hint={(c) => `${c.pos}${c.alt.length ? " / " + c.alt.join(" / ") : ""}`} />}
          {pending && (
            <div style={{ textAlign: "center", padding: "14px 0" }}>
              <div className="phase">Click an open slot on the pitch to lock in {nice(pending.name)}</div>
              <div className="btns" style={{ justifyContent: "center", marginTop: 8 }}>
                {F.slots.map((s, i) => !players[i] && (
                  <button key={i} className="chip" style={{ cursor: "pointer", color: posFit(pending, s.pos) === "g" ? "var(--good)" : posFit(pending, s.pos) === "o" ? "var(--warn)" : "var(--bad)" }} onClick={() => placeAt(i)}>
                    {slotLabel(s.pos)} · {ovrAt(pending, s.pos)}
                  </button>
                ))}
                {mode === "route" && <button className="chip" style={{ cursor: "pointer" }} onClick={() => setPending(null)}>↩ choose another</button>}
              </div>
            </div>
          )}
        </div>
      )}

      {phase === "coach" && (
        <div className="box"><div className="phase">Choose your coach</div>
          <div className="btns" style={{ marginTop: 10 }}>
            {coachOpts.map((c) => (
              <button key={c.id} className="box" style={{ cursor: "pointer", color: "var(--text)", textAlign: "left", width: 240 }} onClick={() => { setCoachId(c.id); setPhase("season"); }}>
                <div style={{ font: "800 22px Barlow Condensed", textTransform: "uppercase" }}>{c.name}</div>
                <div className="muted" style={{ fontSize: 13 }}>{c.type ? `+1 chem to ${c.type} types` : "+1 chem to every type"}</div>
                <div style={{ fontSize: 13, marginTop: 4 }}><b>{c.tactic}:</b> {c.tacticDesc}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {phase === "season" && (
        <div className="box">
          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <div className="phase">Indigo League</div>
            {results.length > 0 && <b style={{ font: "800 26px Barlow Condensed" }}>{recordStr(w, d, l)}{results.length === LEAGUE.length && l === 0 && d === 0 ? " · PERFECT!" : ""}</b>}
            <div className="spacer" />
            {results.length === 0 && <button className="btn" disabled={simming} onClick={runSeason}>Play season ▶</button>}
            <button className="btn ghost sm" onClick={reset}>New run</button>
          </div>
          <table className="table" style={{ marginTop: 10 }}>
            <thead><tr><th>#</th><th>Opponent</th><th>Score</th><th></th></tr></thead>
            <tbody>
              {LEAGUE.map((g, i) => {
                const r = results[i];
                return (
                  <tr key={g.id}>
                    <td>{i + 1}</td><td>{g.leader} <span className="muted">· {g.badge}</span></td>
                    <td>{r ? <span className={`rt ${r.gs > r.ga ? "" : r.gs === r.ga ? "mid" : "low"}`}>{r.gs}–{r.ga}</span> : "–"}</td>
                    <td>{r && !simming && <button className="btn ghost sm" onClick={() => watchMatch(i)}>Watch</button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {phase !== "formation" && (
        <div className="stagewrap" style={{ marginTop: 14 }}>
          <Stage id="roll-stage" formation={F} cards={F.slots.map((_, i) => players[i] || null)} coach={coachById(coachId)} squadName={title} onSlot={(i) => pending && placeAt(i)} />
        </div>
      )}
    </>
  );
}
