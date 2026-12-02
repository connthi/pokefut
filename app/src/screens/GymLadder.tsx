import { useMemo, useState } from "react";
import MatchView from "../components/MatchView";
import Stage from "../components/Stage";
import { nice } from "../data";
import { simulate, type MatchResult } from "../engine/match";
import { freshRng } from "../engine/rng";
import { isComplete, loadSquad, squadTeam } from "../engine/squad";
import { load, save } from "../engine/storage";
import { GYMS, gymTeam } from "../engine/teams";

export default function GymLadder() {
  const squad = useMemo(() => loadSquad(), []);
  const [badges, setBadges] = useState<string[]>(() => load("badges", []));
  const [match, setMatch] = useState<{ id: string; m: MatchResult } | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const champ = badges.includes("blue");
  const ladder = GYMS.filter((g) => !g.hidden || champ);
  const nextIdx = ladder.findIndex((g) => !badges.includes(g.id));
  const complete = isComplete(squad);

  const play = (id: string) => {
    const g = GYMS.find((x) => x.id === id)!;
    setMatch({ id, m: simulate(squadTeam(squad), gymTeam(g), freshRng(), true) });
  };
  if (match) {
    const g = GYMS.find((x) => x.id === match.id)!;
    return <MatchView result={match.m} title={`${g.name} · vs ${g.leader}`} doneLabel={match.m.winner === 0 ? `Collect ${g.badge}` : "Back to ladder"} onDone={() => {
      if (match.m.winner === 0 && !badges.includes(g.id)) { const b = [...badges, g.id]; setBadges(b); save("badges", b); }
      setMatch(null);
    }} />;
  }
  const pv = preview ? gymTeam(GYMS.find((g) => g.id === preview)!) : null;
  return (
    <>
      <h1>Gym <b>Ladder</b></h1>
      <p className="lead">Take your <b>saved Squad Builder XI</b> ({squad.name}) through Kanto: 8 Gym Leaders, the Elite Four, then Champion Blue. Every leader fields a themed XI led by an In-Form ace, and each one is stronger than the last. Knockout rules apply, so draws go to penalties. <b>{badges.filter((b) => GYMS.some((g) => g.id === b && !g.hidden)).length}/13 badges.</b> {champ ? "A strange signal is coming from Cerulean Cave…" : ""}</p>
      {!complete && <div className="box" style={{ marginBottom: 14 }}>Your saved squad isn't complete yet. <a href="#/builder">Finish it in the Squad Builder →</a></div>}
      <div className="ladder">
        {ladder.map((g, i) => {
          const done = badges.includes(g.id), next = i === nextIdx, lock = !done && !next;
          const t = gymTeam(g);
          return (
            <div key={g.id} className={`rung ${done ? "done" : next ? "next" : "lock"}`}>
              <span className="bd" style={{ background: g.color }}>{done ? "✓" : i + 1}</span>
              <small>{g.name}</small><b>{g.leader}</b>
              <small>{g.badge} · Rating {t.rating} · Ace {nice(t.cards.find((c) => c.version === "inform" || c.name === "mewtwo")?.name || t.cards[0].name)}</small>
              <div className="btns" style={{ marginTop: 8 }}>
                <button className="btn sm" disabled={lock || !complete} onClick={() => play(g.id)}>{done ? "Rematch" : "Challenge"}</button>
                <button className="btn sm ghost" onClick={() => setPreview(preview === g.id ? null : g.id)}>Scout</button>
              </div>
            </div>
          );
        })}
      </div>
      {pv && (
        <div className="stagewrap" style={{ marginTop: 14 }}>
          <Stage id="gym-stage" formation={pv.formation} cards={pv.cards} coach={pv.coach} squadName={pv.name} interactive />
        </div>
      )}
    </>
  );
}
