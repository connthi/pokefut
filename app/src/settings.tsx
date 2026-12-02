import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { load, save } from "./engine/storage";

export type SpriteSet = "pixel" | "artwork" | "home" | "animated" | "rby";
export type CardStyle = "A" | "B" | "C";
interface Settings { sprites: SpriteSet; style: CardStyle; setSprites: (s: SpriteSet) => void; setStyle: (s: CardStyle) => void }
const Ctx = createContext<Settings>(null!);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [sprites, setSprites] = useState<SpriteSet>(() => load("sprites", "pixel"));
  const [style, setStyle] = useState<CardStyle>(() => load("style", "A"));
  useEffect(() => save("sprites", sprites), [sprites]);
  useEffect(() => {
    save("style", style);
    document.body.classList.remove("dirB", "dirC");
    if (style !== "A") document.body.classList.add("dir" + style);
  }, [style]);
  return <Ctx.Provider value={{ sprites, style, setSprites, setStyle }}>{children}</Ctx.Provider>;
}
export const useSettings = () => useContext(Ctx);

export function spriteSrc(set: SpriteSet, id: number, shiny: boolean) {
  const s = set === "rby" ? "rby" : shiny ? `${set}-shiny` : set;
  return `sprites/${s}/${String(id).padStart(3, "0")}.${s.startsWith("animated") ? "gif" : "png"}`;
}
export const spriteClass = (set: SpriteSet) => ({ pixel: "px pad", rby: "px rby", animated: "px" } as Record<string, string>)[set] || "";
