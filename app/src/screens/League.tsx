import { useMemo, useRef, useState } from "react";
import MatchView from "../components/MatchView";
import { recordStr, sortTable, type TableRow } from "../engine/challenges";
import { simulate, type MatchResult } from "../engine/match";
import { mulberry32 } from "../engine/rng";
import { isComplete, loadSquad, squadTeam } from "../engine/squad";
import { getRecords, updateRecords } from "../engine/storage";
import { clubTeam, CLUBS, type Team } from "../engine/teams";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
interface Fixture { md: number; home: number; away: number; gs?: number; ga?: number; seed: number }

/** 20-team double round robin: you + the 19 Kanto clubs = 38 matchdays. */
function schedule(n: number, seed: number): Fixture[] {
  const ids = Array.from({ length: n }, (_, i) => i);
  const out: Fixture[] = [];
  const rot = ids.slice(1);
  for (let r = 0; r < n - 1; r++) {
    const round = [ids[0], ...rot];
    for (let k = 0; k < n / 2; k++) {
      const a = round[k], b = round[n - 1 - k];
      const flip = (r + k) % 2 === 0;
      out.push({ md: r, home: flip ? a : b, away: flip ? b : a, seed: seed + out.length });
    }
    rot.unshift(rot.pop()!);
  }
  return [...out, ...out.map((f, i) => ({ ...f, md: f.md + n - 1, home: f.away, away: f.home, seed: seed + 1000 + i }))];
}

export default function League() {
  const squad = useMemo(() => loadSquad(), []);
  const complete = isComplete(squad);
  const teams: Team[] = useMemo(() => (complete ? [squadTeam(squad), ...CLUBS.map(clubTeam)] : []), [squad, complete]);
  const seed = useRef(Math.floor(Math.random() * 1e9));
  const [fixtures, setFixtures] = useState<Fixture[]>([]);
  const [md, setMd] = useState(-1);
  const [running, setRunning] = useState(false);
  const [watch, setWatch] = useState<MatchResult | null>(null);
  const rec = getRecords();

  const start = async () => {
    seed.current = Math.floor(Math.random() * 1e9);
    const fx = schedule(teams.length, seed.current);
    setFixtures(fx); setRunning(true);
    for (let d = 0; d < 38; d++) {
      for (const f of fx.filter((x) => x.md === d)) {
        const m = simulate(teams[f.home], teams[f.away], mulberry32(f.seed));
        f.gs = m.score[0]; f.ga = m.score[1];
      }
      setMd(d); setFixtures([...fx]);
      await sleep(90);
    }
    setRunning(false);
    const mine = fx.filter((f) => f.home === 0 || f.away === 0);
    const w = mine.filter((f) => (f.home === 0 ? f.gs! > f.ga! : f.ga! > f.gs!)).length;
    const dr = mine.filter((f) => f.gs === f.ga).length, l = 38 - w - dr, pts = w * 3 + dr;
    updateRecords((r) => ({ ...r, invincibles: r.invincibles + (l === 0 ? 1 : 0), ...(pts > r.leagueBestPts ? { leagueBestPts: pts, leagueBest: recordStr(w, dr, l) } : {}) }));
  };

  if (watch) return <MatchView result={watch} title="Kanto League" onDone={() => setWatch(null)} doneLabel="Back to the table" />;

  const rows: TableRow[] = teams.map((t, i) => ({ name: t.name, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0, you: i === 0 }));
  for (const f of fixtures) {
    if (f.gs === undefined) continue;
    const H = rows[f.home], A = rows[f.away];
    H.p++; A.p++; H.gf += f.gs; H.ga += f.ga!; A.gf += f.ga!; A.ga += f.gs;
    if (f.gs > f.ga!) { H.w++; A.l++; H.pts += 3; } else if (f.gs < f.ga!) { A.w++; H.l++; A.pts += 3; } else { H.d++; A.d++; H.pts++; A.pts++; }
  }
  const table = sortTable(rows.slice());
  const mine = fixtures.filter((f) => (f.home === 0 || f.away === 0) && f.gs !== undefined).sort((a, b) => a.md - b.md);
  const me = rows[0];
  const unbeaten = me && me.l === 0 && me.p > 0;

  return (
    <>
      <h1><b>Invincibles</b></h1>
      <p className="lead">Your <b>saved Squad Builder XI</b> joins the Kanto League alongside all <b>19 clubs</b> (Pallet Town, Viridian Forest, Safari Zone…), each built from its own Pokémon. 38 matches, home and away. Go the whole season unbeaten to become an Invincible. <span className="muted">Best: {rec.leagueBest}{rec.invincibles ? ` · Invincible seasons: ${rec.invincibles}` : ""}</span></p>
      {!complete ? <div className="box">Your saved squad isn't complete yet. <a href="#/builder">Finish it in the Squad Builder →</a></div> : (
        <div className="row2">
          <div className="box">
            <h3>{squad.name}</h3>
            <div className="kv2"><span>Matchday</span><b>{md + 1}/38</b><span>Record</span><b>{me ? recordStr(me.w, me.d, me.l) : "–"}</b><span>Points</span><b>{me?.pts ?? 0}</b><span>Position</span><b>{fixtures.length ? table.findIndex((r) => r.you) + 1 : "–"}</b></div>
            {unbeaten && md === 37 && <div style={{ font: "800 26px Barlow Condensed", color: "var(--accent)", marginTop: 10 }}>🏆 INVINCIBLES!</div>}
            <button className="btn wide" style={{ marginTop: 12 }} disabled={running} onClick={start}>{fixtures.length ? "Play another season" : "Kick off the season ▶"}</button>
            <h3 style={{ marginTop: 14 }}>Your results</h3>
            <div className="results">
              {mine.map((f, i) => { const gf = f.home === 0 ? f.gs! : f.ga!, ga = f.home === 0 ? f.ga! : f.gs!; const r = gf > ga ? "W" : gf === ga ? "D" : "L"; return <span key={i} className={r} title={`${teams[f.home === 0 ? f.away : f.home].name} ${gf}-${ga}`}>{r}</span>; })}
            </div>
            {!running && mine.length > 0 && (
              <>
                <h3 style={{ marginTop: 14 }}>Watch a match</h3>
                <select onChange={(e) => { const f = mine[+e.target.value]; if (f) setWatch(simulate(teams[f.home], teams[f.away], mulberry32(f.seed))); }} defaultValue="">
                  <option value="" disabled>Pick a fixture…</option>
                  {mine.map((f, i) => <option key={i} value={i}>MD{f.md + 1}: {teams[f.home].short} {f.gs}–{f.ga} {teams[f.away].short}</option>)}
                </select>
              </>
            )}
          </div>
          <div className="box">
            <table className="table">
              <thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>GD</th><th>Pts</th></tr></thead>
              <tbody>{table.map((r, i) => <tr key={r.name} className={r.you ? "you" : ""}><td>{i + 1}</td><td>{r.name}</td><td>{r.p}</td><td>{r.w}</td><td>{r.d}</td><td>{r.l}</td><td>{r.gf}</td><td>{r.ga}</td><td>{r.gf - r.ga}</td><td><b>{r.pts}</b></td></tr>)}</tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
}
