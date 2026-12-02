import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { crestColor, HAB_ICON, HAB_NAME, TYPE_COLOR } from "../data";
import { spriteSrc, useSettings } from "../settings";
import type { Card as C } from "../types";
import Card from "./Card";

/* FIFA 17–20 style walkout: type → habitat → club → "Who's that Pokémon?" silhouette → card. */
type Step = { k: "type" | "hab" | "club" | "sil" | "card"; c: C } | null;
const Ctx = createContext<(c: C) => Promise<void>>(async () => {});
export const useWalkout = () => useContext(Ctx);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function WalkoutProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState<Step>(null);
  const skip = useRef(false);
  const { sprites } = useSettings();
  const play = useCallback(async (c: C) => {
    skip.current = false;
    const seq: NonNullable<Step>["k"][] = ["type", "hab", "club", "sil", "card"];
    const dur = { type: 950, hab: 950, club: 950, sil: 1250, card: 1800 };
    for (const k of seq) {
      if (skip.current && k !== "card") continue;
      setStep({ k, c });
      await sleep(skip.current ? 900 : dur[k]);
    }
    setStep(null);
  }, []);
  const c = step?.c;
  const h = Math.min(220, Math.round(window.innerHeight * 0.45));
  return (
    <Ctx.Provider value={play}>
      {children}
      {step && c && (
        <div className={`walkout on ${step.k === "card" ? "final" : ""}`} onClick={() => (skip.current = true)}>
          <div className="rays" />
          <div className="wbox">
            <div className="clue show" key={step.k}>
              {step.k === "type" && <><small>TYPE</small>{c.types.map((t, i) => <span key={t} style={{ color: TYPE_COLOR[t] }}>{i ? " / " : ""}{t.toUpperCase()}</span>)}</>}
              {step.k === "hab" && <><small>HABITAT</small>{HAB_ICON[c.habitat]} {HAB_NAME[c.habitat]}</>}
              {step.k === "club" && <><small>CLUB</small><span style={{ color: crestColor(c.club).replace("38%", "62%") }}>{c.club}</span></>}
              {step.k === "sil" && <><small>WHO'S THAT POKÉMON?</small><img src={spriteSrc(sprites, c.id, false)} style={{ height: h, imageRendering: "pixelated", filter: "brightness(0) drop-shadow(0 0 14px #3fd0ff)" }} /></>}
              {step.k === "card" && <Card c={c} w={Math.min(280, Math.round((window.innerHeight * 0.72) / 1.4))} />}
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}
