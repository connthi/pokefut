import { useMemo, useState } from "react";
import { BASE, INFORMS, nice, TYPES } from "../data";
import { posFit } from "../engine/chem";
import { ovrAt } from "../engine/teams";
import type { Card as C } from "../types";
import Card from "./Card";

interface Props {
  title: string;
  slot?: string;
  exclude?: Set<string>;
  pool?: C[];
  onPick: (c: C) => void;
  onClose: () => void;
  onClear?: () => void;
}
const TIERS = ["all", "gold", "silver", "bronze", "icon", "inform"];

export default function Picker({ title, slot, exclude, pool, onPick, onClose, onClear }: Props) {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [tier, setTier] = useState("all");
  const [sort, setSort] = useState(slot ? "fit" : "ovr");
  const list = useMemo(() => {
    let l = (pool || [...BASE, ...INFORMS]).filter((c) => !exclude?.has(c.name));
    if (q) l = l.filter((c) => nice(c.name).toLowerCase().includes(q.toLowerCase()) || String(c.id) === q.replace(/^0+/, ""));
    if (type !== "all") l = l.filter((c) => c.types.includes(type));
    if (tier !== "all") l = l.filter((c) => (tier === "inform" ? c.version === "inform" : c.tier === tier && !c.version));
    const score = (c: C) => (sort === "fit" && slot ? ovrAt(c, slot) + (posFit(c, slot) === "g" ? 4 : 0) + (slot === "GK" ? (c.gk ? 40 : -40) : c.gk ? -40 : 0) : sort === "id" ? -c.id : c.ovr);
    return l.sort((a, b) => score(b) - score(a));
  }, [pool, exclude, q, type, tier, sort, slot]);

  return (
    <div className="modal" onClick={onClose}>
      <div className="sheet2" onClick={(e) => e.stopPropagation()}>
        <div className="head">
          <h3>{title}</h3>
          <input type="search" placeholder="Search name or #" value={q} onChange={(e) => setQ(e.target.value)} autoFocus />
          <select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="all">All types</option>
            {TYPES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={tier} onChange={(e) => setTier(e.target.value)}>
            {TIERS.map((t) => <option key={t} value={t}>{t === "all" ? "All tiers" : t === "inform" ? "In-Form" : t[0].toUpperCase() + t.slice(1)}</option>)}
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {slot && <option value="fit">Best for {slot}</option>}
            <option value="ovr">Highest OVR</option>
            <option value="id">Pokédex #</option>
          </select>
          {onClear && <button className="btn ghost sm" onClick={onClear}>Remove player</button>}
          <button className="x" onClick={onClose}>×</button>
        </div>
        <div className="body">
          <div className="count">{list.length} cards{slot ? ` · sorted by fit at ${slot}` : ""}</div>
          <div className="grid" style={{ "--gw": "150px", marginTop: 10 } as React.CSSProperties}>
            {list.map((c) => {
              const fit = slot ? posFit(c, slot) : null;
              return (
                <div key={c.key} style={{ textAlign: "center" }}>
                  <Card c={c} w={146} onClick={() => onPick(c)} />
                  {slot && <div className="cap" style={{ color: fit === "g" ? "var(--good)" : fit === "o" ? "var(--warn)" : "var(--bad)" }}>{fit === "g" ? "Natural" : fit === "o" ? "Related" : "Out of position"} · {ovrAt(c, slot)} at {slot}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
