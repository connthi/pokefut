import { useMemo, useState } from "react";
import Card from "../components/Card";
import { BASE, HAB_NAME, INFORMS, nice, TYPES } from "../data";
import { group } from "../engine/chem";

const POS = ["all", "GK", "CB", "FB", "CDM", "CM", "CAM", "M", "W", "ST"];

export default function Dex() {
  const [q, setQ] = useState("");
  const [type, setType] = useState("all");
  const [pos, setPos] = useState("all");
  const [tier, setTier] = useState("all");
  const [hab, setHab] = useState("all");
  const [sort, setSort] = useState("id");
  const list = useMemo(() => {
    let l = [...BASE, ...INFORMS];
    if (q) l = l.filter((c) => nice(c.name).toLowerCase().includes(q.toLowerCase()) || c.club.toLowerCase().includes(q.toLowerCase()));
    if (type !== "all") l = l.filter((c) => c.types.includes(type));
    if (pos !== "all") l = l.filter((c) => group(c.pos) === pos || (pos === "FB" && group(c.pos) === "WB"));
    if (hab !== "all") l = l.filter((c) => c.habitat === hab);
    if (tier !== "all") l = l.filter((c) => (tier === "inform" ? c.version === "inform" : tier === "rare" ? c.rare && !c.version : c.tier === tier && !c.version));
    return l.sort((a, b) => (sort === "ovr" ? b.ovr - a.ovr : a.id - b.id || (a.version ? 1 : -1)));
  }, [q, type, pos, tier, hab, sort]);
  return (
    <>
      <h1>Card <b>Dex</b></h1>
      <p className="lead">All 151 Pokémon as player cards, plus the 15 In-Forms (Gym and Elite Four aces). <b>Click a card to flip it</b> and scout base stats, size and the rating at every position.</p>
      <div className="filters">
        <input type="search" placeholder="Search name or club" value={q} onChange={(e) => setQ(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}><option value="all">All types</option>{TYPES.map((t) => <option key={t} value={t}>{t[0].toUpperCase() + t.slice(1)}</option>)}</select>
        <select value={pos} onChange={(e) => setPos(e.target.value)}>{POS.map((p) => <option key={p} value={p}>{p === "all" ? "All positions" : p === "W" ? "Wingers" : p === "M" ? "Wide mids" : p === "FB" ? "Full-backs" : p}</option>)}</select>
        <select value={hab} onChange={(e) => setHab(e.target.value)}><option value="all">All habitats</option>{Object.entries(HAB_NAME).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select value={tier} onChange={(e) => setTier(e.target.value)}>{["all", "gold", "silver", "bronze", "rare", "icon", "inform"].map((t) => <option key={t} value={t}>{t === "all" ? "All tiers" : t === "inform" ? "In-Form" : t[0].toUpperCase() + t.slice(1)}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}><option value="id">Pokédex #</option><option value="ovr">Highest OVR</option></select>
        <span className="count">{list.length} cards</span>
      </div>
      <div className="grid" style={{ "--gw": "190px" } as React.CSSProperties}>
        {list.map((c) => <Card key={c.key} c={c} w={186} flip />)}
      </div>
    </>
  );
}
