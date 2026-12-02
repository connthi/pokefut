import { useEffect, useState } from "react";
import MatchView from "../components/MatchView";
import SquadEditor from "../components/SquadEditor";
import { BASE } from "../data";
import { squadRating } from "../engine/chem";
import { formationById } from "../engine/formations";
import { simulate, type MatchResult } from "../engine/match";
import { freshRng, shuffle } from "../engine/rng";
import { DEFAULT_SQUAD, exportStage, isComplete, loadSquad, saveSquad, squadCards, squadFromHash, squadTeam, squadToLink } from "../engine/squad";
import { autoXI, draftOpponent } from "../engine/teams";
import type { Squad } from "../types";

export default function Builder() {
  const [squad, setSquad] = useState<Squad>(() => squadFromHash() || loadSquad());
  const [toast, setToast] = useState<string | null>(null);
  const [match, setMatch] = useState<MatchResult | null>(null);
  useEffect(() => saveSquad(squad), [squad]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 2200); return () => clearTimeout(t); } }, [toast]);

  const complete = isComplete(squad);
  const randomize = () => {
    const r = freshRng();
    const f = formationById(squad.formation);
    const xi = autoXI(shuffle(r, BASE).slice(0, 60), f);
    setSquad({ ...squad, players: xi.map((c) => c.key) });
  };
  const friendly = () => {
    const r = freshRng();
    const me = squadTeam(squad);
    const rating = squadRating(squadCards(squad).map((c) => c!.ovr));
    setMatch(simulate(me, draftOpponent(r, rating), r));
  };
  if (match) return <MatchView result={match} title="Friendly" onDone={() => setMatch(null)} doneLabel="Back to squad" />;

  return (
    <>
      <h1>Squad <b>Builder</b></h1>
      <p className="lead">Build your XI. <b>Links</b> are green for the same club, or a shared type plus the same habitat; orange for a shared type or habitat; red for no link. The <b>hex badge</b> shows how well the position fits, and <b>CHEM</b> is that player's chemistry out of 10. Your squad saves automatically and is the team you take into the Gym Ladder and Invincibles.</p>
      <div className="filters">
        <input type="text" value={squad.name || ""} maxLength={28} onChange={(e) => setSquad({ ...squad, name: e.target.value })} placeholder="Squad name" />
        <button className="btn sm" onClick={() => exportStage("builder-stage", `${(squad.name || "pokefut").replace(/\W+/g, "-")}.png`).then(() => setToast("Image saved"))}>Save image</button>
        <button className="btn sm ghost" onClick={() => { navigator.clipboard?.writeText(squadToLink(squad)); setToast("Link copied"); }}>Copy link</button>
        <button className="btn sm ghost" onClick={randomize}>Randomize</button>
        <button className="btn sm ghost" onClick={() => setSquad({ ...squad, players: squad.players.map(() => null) })}>Clear</button>
        <button className="btn sm ghost" onClick={() => setSquad(DEFAULT_SQUAD)}>Reset</button>
        <div className="spacer" />
        <button className="btn sm" disabled={!complete} onClick={friendly} title={complete ? "" : "Fill all 11 slots first"}>Play friendly ▶</button>
      </div>
      <SquadEditor squad={squad} setSquad={setSquad} stageId="builder-stage" />
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
