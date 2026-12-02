import { useState, type CSSProperties } from "react";
import { clubAbbr, crestColor, HAB_ICON, HAB_NAME, nice, pad3, TYPE_COLOR } from "../data";
import type { Card as C, Fit } from "../types";
import { spriteClass, spriteSrc, useSettings } from "../settings";

const OUTK = ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"], GKK = ["DIV", "HAN", "KIC", "REF", "SPD", "POS"];
const RIM_PATH = "M100,2 C128,2 156,8 180,20 L192,30 Q198,35 198,42 L198,246 Q198,254 190,258 L110,276 Q100,279 90,276 L10,258 Q2,254 2,246 L2,42 Q2,35 8,30 L20,20 C44,8 72,2 100,2 Z";
const Rim = () => (
  <svg className="rim" viewBox="0 0 200 280" preserveAspectRatio="none">
    <path transform="translate(100 140) scale(.93 .95) translate(-100 -140)" d={RIM_PATH} />
  </svg>
);

export function badgeText(c: C) {
  if (c.version === "inform") return `IN-FORM · ${c.coach}`;
  if (c.tier === "icon") return "ICON";
  if (c.version === "shiny") return "SHINY";
  return c.plus ? c.playstyles[0] + "+" : c.playstyles[0];
}

interface FaceProps { c: C; mini?: boolean; chem?: { v: number; t: Fit } | null; className?: string; posLabel?: string }
export function CardFace({ c, mini, chem, className = "face", posLabel }: FaceProps) {
  const { sprites } = useSettings();
  const keys = c.gk ? GKK : OUTK;
  const L = keys.slice(0, 3), R = keys.slice(3);
  return (
    <div className={`${className} card ${mini ? "mini" : ""} t-${c.tier} ${c.rare ? "rare" : ""}`} style={{ "--tc": TYPE_COLOR[c.types[0]] } as CSSProperties}>
      <div className="shape bg" /><div className="shape gloss" /><div className="shape sheen" /><Rim />
      <div className="ovr">{c.ovr}</div>
      <div className="pos">{posLabel || c.pos}</div>
      <div className="ids">
        {c.types.map((t) => <div key={t} className="tdot" style={{ background: TYPE_COLOR[t] }} title={t}>{t.slice(0, 3).toUpperCase()}</div>)}
        <div className="hab" title={HAB_NAME[c.habitat]}>{HAB_ICON[c.habitat]}</div>
        <div className="crest" style={{ background: crestColor(c.club) }} title={c.club}>{clubAbbr(c.club)}</div>
      </div>
      <div className="sprite"><img className={spriteClass(sprites)} src={spriteSrc(sprites, c.id, c.version === "shiny")} alt={nice(c.name)} draggable={false} /></div>
      <div className="name">{nice(c.name)}</div>
      <div className="rule" />
      <div className="stats">
        {[0, 1, 2].map((i) => (
          <span key={i} style={{ display: "contents" }}>
            <div><b>{c.face[L[i]]}</b><span>{L[i]}</span></div>
            <div><b>{c.face[R[i]]}</b><span>{R[i]}</span></div>
          </span>
        ))}
      </div>
      <div className="badge">{badgeText(c)}</div>
      {chem ? (
        <div className="foot chemfoot">{c.wr} · CHEM<em className={chem.t}>{chem.v}</em></div>
      ) : (
        <div className="foot">{"★".repeat(c.sm)} SM · {"★".repeat(c.wf)} WF · {c.wr}</div>
      )}
    </div>
  );
}

export function CardBack({ c }: { c: C }) {
  const b = c.base;
  const order = ["ST", "LW", "RW", "CAM", "LM", "RM", "CM", "CDM", "LWB", "RWB", "LB", "RB", "CB", "GK"];
  const ft = Math.floor((c.height_m * 39.37) / 12), inch = Math.round((c.height_m * 39.37) % 12), lb = Math.round(c.weight_kg * 2.2046);
  return (
    <div className={`back card t-${c.tier}`} style={{ "--tc": TYPE_COLOR[c.types[0]] } as CSSProperties}>
      <div className="shape bg" /><div className="shape gloss" /><Rim />
      <div className="backin">
        <h4>#{pad3(c.id)} {nice(c.name)}</h4>
        <div className="kv">
          <i>Club</i><span>{c.club}</span><i>Habitat</i><span>{HAB_NAME[c.habitat]}</span>
          <i>Size</i><span>{ft}'{String(inch).padStart(2, "0")}" · {lb} lb</span><i>Alt pos</i><span>{c.alt.join(", ") || "–"}</span>
        </div>
        <div className="bars">
          {([["HP", "hp"], ["ATK", "attack"], ["DEF", "defense"], ["SP.A", "special-attack"], ["SP.D", "special-defense"], ["SPE", "speed"]] as const).map(([l, k]) => (
            <div key={k}><span>{l}</span><em style={{ "--p": `${Math.min(100, (b[k] / 200) * 100)}%` } as CSSProperties} /><span>{b[k]}</span></div>
          ))}
        </div>
        <div className="posgrid">
          {order.filter((p) => c.posOvr[p] !== undefined).slice(0, 10).map((p) => (
            <div key={p} className={p === c.pos ? "hi" : ""}>{p}<br /><b>{c.posOvr[p]}</b></div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface CardProps { c: C; w?: number; mini?: boolean; flip?: boolean; chem?: { v: number; t: Fit } | null; onClick?: () => void; className?: string; style?: CSSProperties; posLabel?: string }
export default function Card({ c, w = 200, mini, flip, chem, onClick, className = "", style, posLabel }: CardProps) {
  const [flipped, setFlipped] = useState(false);
  const wrapStyle = { "--w": `${w}px`, ...style } as CSSProperties;
  if (!flip)
    return (
      <div className={`cardwrap ${className}`} style={wrapStyle} onClick={onClick}>
        <CardFace c={c} mini={mini} chem={chem} posLabel={posLabel} />
      </div>
    );
  return (
    <div className={`cardwrap ${flipped ? "flipped" : ""} ${className}`} style={wrapStyle} onClick={() => (onClick ? onClick() : setFlipped((f) => !f))}>
      <div className="cardin"><CardFace c={c} mini={mini} /><CardBack c={c} /></div>
    </div>
  );
}
