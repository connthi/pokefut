import { useState, type ReactNode } from "react";
import { COACHES, coachById } from "../data";
import { FORMATIONS, formationById, slotLabel } from "../engine/formations";
import { squadCards } from "../engine/squad";
import type { Card, Squad } from "../types";
import Picker from "./Picker";
import Stage from "./Stage";

/** Squad screen with click-to-pick and click-two-to-swap editing. Shared by the Builder and Daily SBC. */
export default function SquadEditor({ squad, setSquad, stageId, rightExtra, pool }: { squad: Squad; setSquad: (s: Squad) => void; stageId: string; rightExtra?: ReactNode; pool?: Card[] }) {
  const [sel, setSel] = useState<number | null>(null);
  const [picking, setPicking] = useState<number | null>(null);
  const F = formationById(squad.formation);
  const cards = squadCards(squad);
  const coach = coachById(squad.coach);
  const setPlayers = (players: (string | null)[]) => setSquad({ ...squad, players });

  const onSlot = (i: number) => {
    if (sel !== null && sel !== i) {
      const p = squad.players.slice();
      [p[sel], p[i]] = [p[i], p[sel]];
      setPlayers(p);
      setSel(null);
      return;
    }
    if (sel === i || !cards[i]) { setSel(null); setPicking(i); return; }
    setSel(i);
  };
  const taken = new Set(cards.filter(Boolean).map((c) => c!.name));
  return (
    <>
      <div className="stagewrap">
        <Stage id={stageId} formation={F} cards={cards} coach={coach} squadName={squad.name} selected={sel} onSlot={onSlot}
          formations={FORMATIONS} onFormation={(id) => setSquad({ ...squad, formation: id, players: Array.from({ length: formationById(id).slots.length }, (_, k) => squad.players[k] ?? null) })}
          rightExtra={rightExtra} />
      </div>
      <div className="filters" style={{ marginTop: 10 }}>
        <span className="muted" style={{ fontSize: 13 }}>{sel !== null ? `Selected ${slotLabel(F.slots[sel].pos)}. Click another player to swap, or click it again to replace.` : "Click an empty slot to add a player. Click a player to select, then click another to swap."}</span>
        <div className="spacer" />
        <label className="muted" style={{ fontSize: 13 }}>Coach </label>
        <select value={squad.coach} onChange={(e) => setSquad({ ...squad, coach: e.target.value })}>
          {COACHES.map((c) => <option key={c.id} value={c.id}>{c.name} · {c.type ? c.type : "all types"} · {c.tactic}</option>)}
        </select>
      </div>
      {picking !== null && (
        <Picker title={`Pick ${slotLabel(F.slots[picking].pos)}`} slot={F.slots[picking].pos} pool={pool}
          exclude={new Set([...taken].filter((n) => n !== cards[picking]?.name))}
          onClose={() => setPicking(null)}
          onClear={cards[picking] ? () => { const p = squad.players.slice(); p[picking] = null; setPlayers(p); setPicking(null); } : undefined}
          onPick={(c) => { const p = squad.players.slice(); p[picking] = c.key; setPlayers(p); setPicking(null); }} />
      )}
    </>
  );
}
