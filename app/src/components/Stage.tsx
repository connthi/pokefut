import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { nice } from "../data";
import { chemTone, computeChem, ratingStars, scoreTier, squadRating, type ChemResult } from "../engine/chem";
import { slotLabel } from "../engine/formations";
import type { Card as C, Coach, Formation } from "../types";
import { CardFace } from "./Card";

export const SW = 1160, SH = 860;
const PJ = { top: 150, bot: 900, topW: 600, botW: 1300, k: 0.45 };
export function proj(x: number, v: number): [number, number, number] {
  const g = v / (1 + PJ.k - PJ.k * v);
  return [SW / 2 + (x - 0.5) * (PJ.topW + (PJ.botW - PJ.topW) * g), PJ.top + (PJ.bot - PJ.top) * g, g];
}
const pt = (x: number, v: number) => proj(x, v).slice(0, 2).map((n) => n.toFixed(1)).join(",");

function Field({ id }: { id: string }) {
  return useMemo(() => {
    const N = 20, v0 = -0.12, dv = (1 - v0) / N;
    const W = { stroke: "rgba(255,255,255,.78)", strokeWidth: 2.4, fill: "none" };
    const rect = (x0: number, a: number, x1: number, b: number, k: string) => <polygon key={k} {...W} points={`${pt(x0, a)} ${pt(x1, a)} ${pt(x1, b)} ${pt(x0, b)}`} />;
    const [gx1, gy] = proj(0.45, 0), [gx2] = proj(0.55, 0);
    const [cl1x, cl1y] = proj(0, 0.5), [cl2x, cl2y] = proj(1, 0.5);
    return (
      <>
        <defs>
          <linearGradient id={`fog-${id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#04101a" stopOpacity=".6" /><stop offset=".5" stopColor="#04101a" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".25" />
          </linearGradient>
        </defs>
        {Array.from({ length: N }, (_, i) => {
          const a = v0 + i * dv, b = a + dv;
          return <polygon key={i} fill={i % 2 ? "#3f8f3b" : "#48a044"} points={`${pt(-0.2, a)} ${pt(1.2, a)} ${pt(1.2, b)} ${pt(-0.2, b)}`} />;
        })}
        <rect x="0" y="0" width={SW} height={SH} fill={`url(#fog-${id})`} />
        {rect(0, 0, 1, 1, "o")}
        <line {...W} x1={cl1x} y1={cl1y} x2={cl2x} y2={cl2y} />
        {rect(0.2, 0, 0.8, 0.157, "p1")}{rect(0.37, 0, 0.63, 0.052, "s1")}{rect(0.2, 0.843, 0.8, 1, "p2")}{rect(0.37, 0.948, 0.63, 1, "s2")}
        <polygon {...W} points={Array.from({ length: 48 }, (_, k) => { const t = (k / 48) * 2 * Math.PI; return pt(0.5 + 0.135 * Math.cos(t), 0.5 + 0.087 * Math.sin(t)); }).join(" ")} />
        <polygon points={`${gx1},${gy} ${gx1},${gy - 24} ${gx2},${gy - 24} ${gx2},${gy}`} fill="rgba(255,255,255,.18)" stroke="#fff" strokeWidth={2.6} />
      </>
    );
  }, [id]);
}

/** Scales a fixed-size 1160×860 stage to its container width. */
export function useWidth(ref: React.RefObject<HTMLDivElement>) {
  const [w, setW] = useState(SW);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}

export interface StageProps {
  id: string;
  formation: Formation;
  cards: (C | null)[];
  coach: Coach;
  squadName?: string;
  panels?: boolean;
  interactive?: boolean;
  selected?: number | null;
  onSlot?: (i: number) => void;
  onFormation?: (id: string) => void;
  formations?: Formation[];
  rightExtra?: ReactNode;
  fixedScale?: number;
}

export default function Stage({ id, formation: F, cards, coach, squadName = "My Kanto XI", panels = true, interactive = true, selected = null, onSlot, onFormation, formations, rightExtra, fixedScale }: StageProps) {
  const chem: ChemResult = useMemo(() => computeChem(F, cards, coach), [F, cards, coach]);
  const filled = cards.filter(Boolean) as C[];
  const rating = squadRating(filled.map((c) => c.ovr));
  const P = F.slots.map((s) => proj(s.x / 100, 0.04 + (s.y / 100) * 0.86));
  const [hover, setHover] = useState<number | null>(null);
  const focus = hover ?? (selected ?? null);
  let bestIdx = -1;
  cards.forEach((c, i) => { if (c && (bestIdx < 0 || c.ovr > cards[bestIdx]!.ovr)) bestIdx = i; });
  const infoIdx = focus !== null && cards[focus] ? focus : bestIdx;
  const box = useRef<HTMLDivElement>(null);
  const boxW = useWidth(box);
  // phones: crop the crowd and side margins so the pitch fills the width; panels move into a bar above
  const compact = !fixedScale && boxW < 720;
  const CX = compact ? 95 : 0, CY = compact ? 100 : 0, CW = SW - 2 * CX, CH = SH - CY;
  const scale = fixedScale ?? Math.min(1, boxW / CW);
  const showPanels = panels && !compact;
  const stars = ratingStars(rating);
  const full = filled.length === F.slots.length;
  const score = rating + chem.total, tier = scoreTier(score);
  const hot = (a: number, b: number) => hover !== null && (a === hover || b === hover);
  const linked = new Set<number>();
  if (hover !== null) chem.links.forEach((l) => { if (l.a === hover) linked.add(l.b); if (l.b === hover) linked.add(l.a); });

  const info = infoIdx >= 0 && cards[infoIdx] ? (() => {
    const c = cards[infoIdx]!, pc = chem.players[infoIdx]!, keys = c.gk ? ["DIV", "HAN", "KIC", "REF", "SPD", "POS"] : ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"];
    const col = { g: "#1a9a33", o: "#c77d00", r: "#d22b22" } as const, word = { g: "Strong", o: "Weak", r: "None" } as const;
    return (
      <div className="sel">
        <div className="nm"><span>{nice(c.name)}</span><span>{c.ovr} {slotLabel(F.slots[infoIdx].pos)}</span></div>
        <div className="grid">{keys.map((k) => <div key={k}><span>{k}</span><b>{c.face[k]}</b></div>)}</div>
        {pc.links.map((l, k) => { const o = cards[l.a === infoIdx ? l.b : l.a]!; return <div className="lk" key={k}><span>↔ {nice(o.name)}</span><b style={{ color: col[l.s] }}>{word[l.s]}</b></div>; })}
        <div className="lk"><span>Position</span><b style={{ color: col[pc.fit] }}>{{ g: "Natural", o: "Related", r: "Wrong" }[pc.fit]}</b></div>
        <div className="lk"><span>Chemistry</span><b>{pc.v}/10{pc.coach ? " (+1 coach)" : ""}</b></div>
      </div>
    );
  })() : <div className="sel"><div className="lk"><span>Click an empty slot to add a Pokémon.</span></div></div>;

  return (
    <>
    {panels && compact && (
      <div className="cbar">
        <div><small>Rating</small><b>{filled.length ? rating : "–"}</b></div>
        <div><small>Chem</small><b>{chem.total}</b></div>
        {full && <div><small>Score</small><b style={{ color: tier.color === "#8a99ab" ? undefined : tier.color }}>{score}</b></div>}
        {formations && onFormation ? (
          <select value={F.id} onChange={(e) => onFormation(e.target.value)}>{formations.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
        ) : <div><small>Formation</small><b>{F.name}</b></div>}
        <div className="cbar-coach"><small>Coach</small><b>{coach.name}</b></div>
        {rightExtra && <div className="cbar-extra">{rightExtra}</div>}
      </div>
    )}
    <div ref={box} className="stagefit" style={{ height: CH * scale, width: fixedScale ? SW * scale : undefined }}>
      <div className={`stage ${hover !== null ? "hovering" : ""}`} id={id} style={{ transform: `scale(${scale}) translate(${-CX}px, ${-CY}px)` }}>
        <div className="crowd" />
        <svg className="field" viewBox={`0 0 ${SW} ${SH}`}>
          <Field id={id} />
          <g className="links">
            {chem.links.map((l, k) => <line key={"s" + k} className={`sh ${hot(l.a, l.b) ? "hot" : ""}`} x1={P[l.a][0]} y1={P[l.a][1]} x2={P[l.b][0]} y2={P[l.b][1]} />)}
            {chem.links.map((l, k) => <line key={"l" + k} className={`l ${l.s} ${hot(l.a, l.b) ? "hot" : ""}`} x1={P[l.a][0]} y1={P[l.a][1]} x2={P[l.b][0]} y2={P[l.b][1]} />)}
          </g>
        </svg>
        {F.slots.map((s, i) => {
          const c = cards[i], [x, y, g] = P[i], w = Math.round(124 * (0.84 + 0.16 * g));
          const pc = chem.players[i];
          return (
            <div key={i} className={`pslot ${hover === i || linked.has(i) ? "on" : ""} ${selected === i ? "sel" : ""}`} style={{ left: x, top: y, zIndex: Math.round(y) }}
              onMouseEnter={() => interactive && c && setHover(i)} onMouseLeave={() => setHover(null)} onClick={() => interactive && onSlot?.(i)}>
              {c ? (
                <div className="cardwrap" style={{ "--w": `${w}px` } as React.CSSProperties}><CardFace c={c} chem={pc ? { v: pc.v, t: chemTone(pc.v) } : null} /></div>
              ) : (
                <div className="emptyslot" style={{ "--w": `${w}px` } as React.CSSProperties}>+<span>{slotLabel(s.pos)}</span></div>
              )}
              <div className={`hex ${pc ? pc.fit : "g"}`}>{slotLabel(s.pos)}</div>
            </div>
          );
        })}
        {showPanels && (
          <>
            <div className="panel p-left">
              <h6>Squad</h6><div className="big">{squadName}</div>
              <h6>Formation</h6><div className="big" style={{ fontSize: 19 }}>{F.name}</div>
              <h6>Coach</h6>
              <div className="mgr"><div className="av" style={{ background: `linear-gradient(150deg,#fff,${coach.color})` }}>{coach.short}</div><div><b>{coach.name}</b><small>{coach.gym}<br />{coach.tactic}: {coach.tacticDesc}</small></div></div>
              {info}
            </div>
            <div className="panel p-right">
              <h6>Overall squad</h6>
              <div className="r1"><span>Rating</span><b>{filled.length ? rating : "–"}{filled.length > 0 && <span className="stars">{"★".repeat(Math.floor(stars))}{stars % 1 ? "½" : ""}{"☆".repeat(5 - Math.ceil(stars))}</span>}</b></div>
              <div className="r1"><span>Chemistry</span><b>{chem.total}</b></div>
              <div className="bar"><i style={{ width: `${chem.total}%` }} /></div>
              {full && <div className="r1 score"><span>Squad score</span><b>{score} <em style={{ background: tier.color }}>{tier.label}</em></b></div>}
              {rightExtra}
            </div>
            {formations && onFormation && (
              <div className="ftabs">{formations.map((f) => <button key={f.id} className={f.id === F.id ? "on" : ""} onClick={(e) => { e.stopPropagation(); onFormation(f.id); }}>{f.name}</button>)}</div>
            )}
            <div className="wm">POKEFUT</div>
          </>
        )}
      </div>
    </div>
    </>
  );
}
