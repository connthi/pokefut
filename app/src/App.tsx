import { useRoute } from "./router";
import { useSettings, type CardStyle, type SpriteSet } from "./settings";
import Home from "./screens/Home";
import Dex from "./screens/Dex";
import Builder from "./screens/Builder";
import Draft from "./screens/Draft";
import Sbc from "./screens/Sbc";
import RollChallenge from "./screens/RollChallenge";
import GymLadder from "./screens/GymLadder";
import League from "./screens/League";
import Guide from "./screens/Guide";
import PacksPreview from "./screens/PacksPreview";

const NAV: [string, string][] = [["/", "Home"], ["/builder", "Squad Builder"], ["/draft", "Draft"], ["/sbc", "Daily SBC"], ["/gyms", "Gym Ladder"], ["/league", "Invincibles"], ["/packs", "Packs ✦"], ["/dex", "Card Dex"], ["/guide", "Scouting Guide"]];

export default function App() {
  const path = useRoute();
  const { sprites, setSprites, style, setStyle } = useSettings();
  let screen;
  switch (path) {
    case "/dex": screen = <Dex />; break;
    case "/builder": screen = <Builder />; break;
    case "/draft": screen = <Draft />; break;
    case "/sbc": screen = <Sbc />; break;
    case "/c151": screen = <RollChallenge mode="151" key="151" />; break;
    case "/route": screen = <RollChallenge mode="route" key="route" />; break;
    case "/gyms": screen = <GymLadder />; break;
    case "/league": screen = <League />; break;
    case "/guide": screen = <Guide />; break;
    case "/packs": screen = <PacksPreview />; break;
    default: screen = <Home />;
  }
  return (
    <>
      <div className="topbar">
        <div className="in">
          <a className="logo" href="#/">Poke<b>FUT</b></a>
          <nav className="nav">{NAV.map(([p, l]) => <a key={p} href={"#" + p} className={path === p ? "on" : ""}>{l}</a>)}</nav>
          <div className="spacer" />
          <div className="mini-seg" title="Card style">
            {(["A", "B", "C"] as CardStyle[]).map((s) => <button key={s} className={style === s ? "on" : ""} onClick={() => setStyle(s)}>{{ A: "Stadium", B: "Type", C: "Game Boy" }[s]}</button>)}
          </div>
          <div className="mini-seg" title="Sprites">
            {(["pixel", "artwork", "home", "animated", "rby"] as SpriteSet[]).map((s) => <button key={s} className={sprites === s ? "on" : ""} onClick={() => setSprites(s)}>{{ pixel: "Pixel", artwork: "Art", home: "3D", animated: "Anim", rby: "R/B" }[s]}</button>)}
          </div>
        </div>
      </div>
      <main className="page">{screen}</main>
    </>
  );
}
