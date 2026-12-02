import { useEffect, useRef, useState } from "react";
import { spriteSrc, useSettings } from "../settings";
import type { Card as C } from "../types";
import { CardFace } from "./Card";
import { useWalkout } from "./Walkout";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
export const isWalkout = (c: C) => c.ovr >= 80 || c.version === "inform" || c.version === "shiny" || c.tier === "icon";

/** Face-down options that flash a "Who's that Pokémon?" silhouette, then flip. The best special pull gets a full walkout. */
export default function Reveal({ options, onPick, w = 170, hint }: { options: C[]; onPick: (c: C) => void; w?: number; hint?: (c: C) => React.ReactNode }) {
  const [flipped, setFlipped] = useState<boolean[]>(() => options.map(() => false));
  const [sil, setSil] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const walkout = useWalkout();
  const { sprites } = useSettings();
  const runId = useRef(0);
  useEffect(() => {
    const id = ++runId.current;
    const alive = { get current() { return runId.current === id; } };
    setFlipped(options.map(() => false)); setReady(false);
    const best = options.filter(isWalkout).sort((a, b) => b.ovr - a.ovr)[0];
    (async () => {
      await sleep(250);
      for (let i = 0; i < options.length; i++) {
        if (!alive.current) return;
        if (options[i] === best) await walkout(options[i]);
        else { setSil(i); await sleep(420); if (!alive.current) return; setSil(null); }
        if (!alive.current) return;
        setFlipped((f) => f.map((v, k) => (k === i ? true : v)));
        await sleep(180);
      }
      setReady(true);
    })();
    return () => { runId.current++; };
  }, [options, walkout]);
  return (
    <div className="optrow">
      {options.map((c, i) => (
        <div key={c.key + i} style={{ textAlign: "center" }}>
          <div className={`cardwrap pickable ${flipped[i] ? "flipped" : ""} ${sil === i ? "sil" : ""}`} style={{ "--w": `${w}px` } as React.CSSProperties}
            onClick={() => ready && onPick(c)}>
            <div className="cardin">
              <div className="face shape cardback">
                <div className="ball" />
                <div className="sil"><img src={spriteSrc(sprites, c.id, false)} alt="" /></div>
                <div className="who">Who's that Pokémon?</div>
              </div>
              <CardFace c={c} className="back" />
            </div>
          </div>
          {ready && hint && <div className="cap">{hint(c)}</div>}
        </div>
      ))}
    </div>
  );
}
