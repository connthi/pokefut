import Card from "../components/Card";
import { card, shinyOf } from "../data";
import { load, getRecords } from "../engine/storage";
import { todayKey } from "../engine/rng";

const TILES = [
  { href: "#/builder", t: "Squad Builder", d: "Build your Kanto XI on the classic squad screen: link lines, chemistry out of 100, coaches. Save it as an image or share a link.", tag: "START HERE" },
  { href: "#/draft", t: "FUT Draft", d: "Pick a formation, a captain, then 1 of 5 for every slot. Then win four knockout matches in a row.", rec: (r: ReturnType<typeof getRecords>) => `Best score: ${r.draftBestScore || "–"}${r.fabled ? " 🌟 FABLED" : ""} · ${r.draftBest}/4 wins` },
  { href: "#/sbc", t: "Daily SBC", d: "A new squad-building challenge every day. Same puzzle for everyone.", rec: () => (load<Record<string, unknown>>("sbcDone", {})[todayKey()] ? "✓ Completed today" : "New challenge available"), tag: "DAILY" },
  { href: "#/c151", t: "151 Challenge", d: "Each round rolls one random Pokémon. All you choose is where it plays. Then take on the Indigo League.", rec: (r: ReturnType<typeof getRecords>) => `Best: ${r.c151Best}` },
  { href: "#/route", t: "Route Draft", d: "Each round rolls a Kanto location. Draft from the Pokémon that live there.", rec: (r: ReturnType<typeof getRecords>) => `Best: ${r.routeBest}` },
  { href: "#/gyms", t: "Gym Ladder", d: "Take your saved XI through 8 Gym Leaders, the Elite Four and Champion Blue. Something waits in Cerulean Cave.", rec: () => `${load<string[]>("badges", []).length}/14 badges` },
  { href: "#/league", t: "Invincibles", d: "A 38-match Kanto League season against all 19 clubs. Can you go unbeaten?", rec: (r: ReturnType<typeof getRecords>) => `Best: ${r.leagueBest}${r.invincibles ? ` · 🏆×${r.invincibles}` : ""}` },
  { href: "#/dex", t: "Card Dex", d: "All 151 cards plus In-Forms. Flip any card to scout its base stats and every position rating." },
];

export default function Home() {
  const r = getRecords();
  const fan = [card("charizard"), card("gengar:inform"), card("mewtwo"), shinyOf("gyarados")];
  return (
    <>
      <div className="hero">
        <div className="phase">Kanto Ultimate Team</div>
        <h1>Poke<b style={{ color: "var(--accent)" }}>FUT</b></h1>
        <p>The original 151 as FIFA 16–20-style player cards. Build squads with real chemistry, draft, open walkouts, and play it out on the pitch.</p>
        <div className="btns" style={{ marginTop: 14 }}>
          <a className="btn" href="#/draft" style={{ textDecoration: "none" }}>Start a Draft</a>
          <a className="btn ghost" href="#/builder" style={{ textDecoration: "none" }}>Squad Builder</a>
        </div>
        <div className="cards">
          {fan.map((c, i) => <Card key={c.key} c={c} w={150} style={{ "--rot": `${(i - 1.5) * 6}deg`, "--ty": `${Math.abs(i - 1.5) * 10}px` } as React.CSSProperties} />)}
        </div>
      </div>
      <div className="tiles">
        {TILES.map((t) => (
          <a key={t.href} className="tile" href={t.href}>
            {t.tag && <span className="tag">{t.tag}</span>}
            <h3>{t.t}</h3><p>{t.d}</p>
            {t.rec && <div className="rec">{t.rec(r)}</div>}
          </a>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 28, fontSize: 12 }}>
        PokeFUT is an unofficial, free, non-profit fan project with no ads or purchases. Not affiliated with or endorsed by Nintendo, The Pokémon Company, Game Freak, Creatures or EA. Pokémon names and sprites belong to their owners.
      </p>
    </>
  );
}
