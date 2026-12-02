import type { Formation } from "../types";

export default function FormationPreview({ f, onClick, on }: { f: Formation; onClick?: () => void; on?: boolean }) {
  return (
    <button onClick={onClick} className="box" style={{ cursor: "pointer", width: 150, padding: 10, borderColor: on ? "var(--accent)" : undefined, color: "var(--text)" }}>
      <svg viewBox="0 0 100 110" style={{ width: "100%", background: "#2f7a33", borderRadius: 8 }}>
        <rect x="4" y="4" width="92" height="102" fill="none" stroke="rgba(255,255,255,.4)" />
        <line x1="4" y1="55" x2="96" y2="55" stroke="rgba(255,255,255,.4)" />
        {f.links.map(([a, b], k) => <line key={k} x1={f.slots[a].x} y1={f.slots[a].y * 1.08} x2={f.slots[b].x} y2={f.slots[b].y * 1.08} stroke="rgba(255,255,255,.55)" strokeWidth="1.2" />)}
        {f.slots.map((s, i) => <circle key={i} cx={s.x} cy={s.y * 1.08} r="5" fill="#f5c542" stroke="#111" />)}
      </svg>
      <div style={{ font: "800 20px Barlow Condensed", marginTop: 6 }}>{f.name}</div>
    </button>
  );
}
