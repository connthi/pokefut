import { useEffect, useMemo, useState } from "react";
import SquadEditor from "../components/SquadEditor";
import { coachById } from "../data";
import { dailySbc, reqLabel, reqMet } from "../engine/challenges";
import { computeChem, squadRating } from "../engine/chem";
import { formationById } from "../engine/formations";
import { todayKey } from "../engine/rng";
import { squadCards } from "../engine/squad";
import { load, save } from "../engine/storage";
import type { Card, Squad } from "../types";

interface Done { rating: number; chem: number; at: string }

export default function Sbc() {
  const day = todayKey();
  const sbc = useMemo(() => dailySbc(day), [day]);
  const [squad, setSquad] = useState<Squad>(() => load<Squad>("sbc:" + day, { formation: "433", players: Array(11).fill(null), coach: "oak", name: `Daily SBC · ${day}` }));
  const [done, setDone] = useState<Record<string, Done>>(() => load("sbcDone", {}));
  useEffect(() => save("sbc:" + day, squad), [squad, day]);
  const cards = squadCards(squad);
  const full = cards.filter(Boolean) as Card[];
  const chem = computeChem(formationById(squad.formation), cards, coachById(squad.coach));
  const rating = squadRating(full.map((c) => c.ovr));
  const complete = full.length === 11;
  const met = sbc.reqs.map((q) => complete && reqMet(q, full, rating, chem));
  const allMet = met.every(Boolean);
  const streak = (() => { let n = 0; const d = new Date(); for (;;) { const k = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; if (!done[k]) break; n++; d.setDate(d.getDate() - 1); } return n; })();
  const submit = () => {
    const prev = done[day];
    const next = { ...done, [day]: { rating, chem: chem.total, at: new Date().toISOString() } };
    if (!prev || rating + chem.total > prev.rating + prev.chem) { setDone(next); save("sbcDone", next); }
  };
  const panel = (
    <div style={{ marginTop: 10, borderTop: "1px solid #c9d5e0", paddingTop: 8 }}>
      <h6 style={{ margin: 0, font: "800 12px Barlow Condensed", letterSpacing: ".14em", color: "#5a6c80" }}>REQUIREMENTS</h6>
      {sbc.reqs.map((q, i) => <div key={i} style={{ font: "600 12px Inter", display: "flex", gap: 6, marginTop: 4, color: met[i] ? "#1a9a33" : "#14202c" }}><span>{met[i] ? "✓" : "○"}</span>{reqLabel(q)}</div>)}
    </div>
  );
  return (
    <>
      <h1>Daily <b>SBC</b> · {sbc.title}</h1>
      <p className="lead">The same squad-building challenge for everyone today ({day}). Meet every requirement, then submit. Your best submission (rating + chem) is kept. <b>Streak: {streak} day{streak === 1 ? "" : "s"}</b>{done[day] ? ` · ✓ Completed today: ${done[day].rating} rated, ${done[day].chem} chem` : ""}</p>
      <div className="row2">
        <div className="box">
          <h3>Requirements</h3>
          <div className="reqs">
            <div className={`req ${complete ? "ok" : ""}`}><i>{complete ? "✓" : "·"}</i>Starting XI complete ({full.length}/11)</div>
            {sbc.reqs.map((q, i) => <div key={i} className={`req ${met[i] ? "ok" : ""}`}><i>{met[i] ? "✓" : "·"}</i>{reqLabel(q)}</div>)}
          </div>
          <div className="kv2" style={{ marginTop: 12 }}><span>Squad rating</span><b>{rating}</b><span>Team chemistry</span><b>{chem.total}</b></div>
          <button className="btn wide" style={{ marginTop: 12 }} disabled={!allMet || !complete} onClick={submit}>{done[day] ? "Resubmit (keeps best)" : "Submit SBC"}</button>
          <button className="btn ghost wide sm" style={{ marginTop: 8 }} onClick={() => setSquad({ ...squad, players: Array(11).fill(null) })}>Clear squad</button>
        </div>
        <div><SquadEditor squad={squad} setSquad={setSquad} stageId="sbc-stage" rightExtra={panel} /></div>
      </div>
    </>
  );
}
