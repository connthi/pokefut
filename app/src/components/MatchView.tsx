import { useEffect, useMemo, useRef, useState } from "react";
import { nice } from "../data";
import type { MatchEvent, MatchResult, Side } from "../engine/match";
import { group } from "../engine/chem";
import { spriteSrc, useSettings } from "../settings";
import Card from "./Card";

type XY = [number, number];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const HOME_KIT = "#f5c542";

/** Base position (pitch %, x along length, y across) for a player. Home attacks to the right. */
function basePos(m: MatchResult, side: Side, i: number, att: Side | null, push = 0): XY {
  const slot = m.teams[side].formation.slots[i];
  const isGk = group(slot.pos) === "GK";
  let x = 6 + ((100 - slot.y) / 100) * 52; // GK ≈ 11, ST ≈ 51
  if (!isGk && att !== null) x += att === side ? 16 + push : -4;
  let y = 8 + (slot.x / 100) * 84;
  if (side === 1) { x = 100 - x; y = 100 - y; }
  return [Math.max(3, Math.min(97, x)), y];
}
const jitter = (seed: number): XY => [((Math.sin(seed * 12.9898) * 43758.5453) % 1) * 4, ((Math.sin(seed * 78.233) * 12345.678) % 1) * 4];

export default function MatchView({ result: m, title, onDone, doneLabel = "Continue" }: { result: MatchResult; title?: string; onDone: () => void; doneLabel?: string }) {
  const { sprites } = useSettings();
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(1);
  speedRef.current = speed;
  const [shown, setShown] = useState<MatchEvent[]>([]);
  const [minute, setMinute] = useState(0);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  const [att, setAtt] = useState<Side | null>(null);
  const [push, setPush] = useState<Record<string, number>>({});
  const [ball, setBall] = useState<XY>([50, 50]);
  const [hot, setHot] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ t: string; s?: string; k: number } | null>(null);
  const [done, setDone] = useState(false);
  const runId = useRef(0);
  const [evSeed, setEvSeed] = useState(0);

  const pos = (side: Side, i: number): XY => {
    const b = basePos(m, side, i, att, push[`${side}:${i}`] || 0);
    const j = jitter(evSeed * 31 + side * 11 + i);
    return [b[0] + (group(m.teams[side].formation.slots[i].pos) === "GK" ? 0 : j[0] - 2), b[1] + j[1] - 2];
  };

  useEffect(() => {
    const id = ++runId.current;
    const cancel = { get current() { return runId.current !== id; } };
    const wait = async (ms: number) => { await sleep(ms / speedRef.current); if (cancel.current) throw new Error("cancelled"); };
    (async () => {
      let lastMin = 0;
      for (let k = 0; k < m.events.length; k++) {
        if (cancel.current) return;
        const e = m.events[k];
        // run the clock up to this event
        for (let t = lastMin; t <= e.minute; t += 3) { if (cancel.current) return; setMinute(t); await wait(40); }
        setMinute(e.minute); lastMin = e.minute;
        if (e.kind !== "chance") {
          setAtt(null); setPush({}); setBall([50, 50]); setHot(null);
          setShown((s) => [...s, e]);
          if (e.kind === "half") { setFlash({ t: "HALF-TIME", s: `${e.score[0]} – ${e.score[1]}`, k }); await wait(1300); }
          else await wait(500);
          continue;
        }
        setEvSeed(k);
        const side = e.side, opp: Side = side === 0 ? 1 : 0;
        setAtt(side); setPush({});
        const p0 = basePos(m, side, e.chain[0], side);
        setBall(p0); setHot(`${side}:${e.chain[0]}`);
        await wait(650);
        for (let c = 1; c < e.chain.length; c++) {
          if (cancel.current) return;
          const who = e.chain[c];
          setPush((p) => ({ ...p, [`${side}:${who}`]: 8 + c * 3 }));
          await wait(80);
          const t = basePos(m, side, who, side, 8 + c * 3);
          setBall(t); setHot(`${side}:${who}`);
          await wait(480);
        }
        // the shot
        const goalX = side === 0 ? 99 : 1;
        const gk = m.teams[opp].formation.slots.findIndex((s) => s.pos === "GK");
        let target: XY = [goalX, 50];
        if (e.outcome === "save") target = basePos(m, opp, gk, side);
        if (e.outcome === "miss") target = [goalX, Math.random() < 0.5 ? 38 : 62];
        if (e.outcome === "block") target = basePos(m, opp, e.defender, side);
        setBall(target); setHot(e.outcome === "save" ? `${opp}:${gk}` : e.outcome === "block" ? `${opp}:${e.defender}` : null);
        await wait(420);
        setShown((s) => [...s, e]);
        if (e.outcome === "goal") {
          setScore(e.score);
          const sc = m.teams[side].cards[e.chain[e.chain.length - 1]];
          setFlash({ t: "GOAL!", s: `${nice(sc.name)} ${e.minute}'${e.typeBonus > 1 ? " · SUPER EFFECTIVE" : ""}`, k });
          await wait(1500);
        } else {
          setFlash({ t: e.outcome === "save" ? "SAVED" : e.outcome === "block" ? "BLOCKED" : "WIDE", k });
          await wait(650);
        }
        setFlash(null);
      }
      setAtt(null); setPush({}); setBall([50, 50]); setHot(null);
      setFlash({ t: "FULL-TIME", s: `${m.score[0]} – ${m.score[1]}${m.pens ? ` (${m.pens[0]}–${m.pens[1]} pens)` : ""}`, k: 999 });
      await wait(1400);
      setDone(true);
    })().catch(() => { /* superseded run */ });
    return () => { runId.current++; };
  }, [m]);

  const skipToEnd = () => {
    runId.current++;
    setShown(m.events); setScore(m.score); setMinute(90); setAtt(null); setFlash(null); setDone(true);
  };

  const motm = m.teams[m.motm.side].cards[m.motm.idx];
  const field = useMemo(() => (
    <svg viewBox="0 0 105 62" preserveAspectRatio="none">
      <g fill="none" stroke="rgba(255,255,255,.8)" strokeWidth=".35">
        <rect x="1" y="1" width="103" height="60" /><line x1="52.5" y1="1" x2="52.5" y2="61" /><circle cx="52.5" cy="31" r="7" />
        <rect x="1" y="14" width="16" height="34" /><rect x="1" y="23" width="5.5" height="16" />
        <rect x="88" y="14" width="16" height="34" /><rect x="98.5" y="23" width="5.5" height="16" />
        <rect x="-1" y="27.5" width="2" height="7" fill="rgba(255,255,255,.3)" /><rect x="104" y="27.5" width="2" height="7" fill="rgba(255,255,255,.3)" />
      </g>
    </svg>
  ), []);

  return (
    <div>
      {title && <div className="phase" style={{ marginBottom: 8 }}>{title}</div>}
      <div className="matchwrap">
        <div className="scorebug">
          <div className="t"><i style={{ background: HOME_KIT }} />{m.teams[0].short}</div>
          <div className="sc">{score[0]} – {score[1]}{done && m.pens ? <small style={{ fontSize: 13 }}> ({m.pens[0]}–{m.pens[1]})</small> : null}</div>
          <div className="t">{m.teams[1].short}<i style={{ background: m.teams[1].color }} /></div>
          <div className="clk">{done ? "FT" : `${minute}'`}</div>
        </div>
        <div className="mpitch">
          {field}
          {([0, 1] as Side[]).map((side) =>
            m.teams[side].cards.map((c, i) => {
              const [x, y] = pos(side, i);
              return (
                <div key={`${side}-${i}`} className={`mp ${hot === `${side}:${i}` ? "hot" : ""}`} style={{ left: `${x}%`, top: `${y}%`, "--d": "34px", "--kit": side === 0 ? HOME_KIT : m.teams[1].color, transitionDuration: `${0.55 / speed}s` } as React.CSSProperties}>
                  <div className="disc"><img src={spriteSrc(sprites === "rby" ? "rby" : "pixel", c.id, c.version === "shiny")} alt="" /></div>
                  <div className="nm">{nice(c.name)}</div>
                </div>
              );
            }),
          )}
          <div className="mball" style={{ left: `${ball[0]}%`, top: `${ball[1]}%`, transitionDuration: `${0.4 / speed}s` }} />
          {flash && <div className="flash" key={flash.k + flash.t}>{flash.t}{flash.s && <small>{flash.s}</small>}</div>}
        </div>
        <div className="mctrl">
          <div className="mini-seg">{[1, 2, 4].map((s) => <button key={s} className={speed === s ? "on" : ""} onClick={() => setSpeed(s)}>{s}×</button>)}</div>
          <div className="muted" style={{ fontSize: 13 }}>{m.teams[0].name} vs {m.teams[1].name}</div>
          {!done ? <button className="btn sm ghost" onClick={skipToEnd}>Skip to result</button> : <button className="btn sm" onClick={onDone}>{doneLabel}</button>}
        </div>
        <div className="feed">
          {[...shown].reverse().map((e, k) => (
            <div key={k} className={e.kind === "chance" && e.outcome === "goal" ? "g" : ""}><b>{e.minute}'</b>{e.kind === "chance" ? `${m.teams[e.side].short}: ` : ""}{e.text}</div>
          ))}
        </div>
      </div>
      {done && (
        <div className="post">
          <div className="box">
            <h3>Match report</h3>
            <div className="bars3">
              {[["Possession", m.possession, "%"], ["Shots", m.shots, ""], ["On target", m.onTarget, ""]].map(([l, v, u]) => {
                const [a, b] = v as [number, number];
                return (
                  <FragmentRow key={l as string} l={l as string} a={a} b={b} u={u as string} away={m.teams[1].color} />
                );
              })}
            </div>
            <div style={{ display: "flex", gap: 14, alignItems: "center", marginTop: 14 }}>
              <Card c={motm} w={120} />
              <div><div className="phase">Man of the match</div><b style={{ font: "800 26px Barlow Condensed", textTransform: "uppercase" }}>{nice(motm.name)}</b><div className="muted">Rating {m.lines[m.motm.side][m.motm.idx].rating.toFixed(1)}</div></div>
            </div>
          </div>
          <div className="box">
            <h3>Player ratings</h3>
            <table className="stattbl">
              <thead><tr><th>{m.teams[0].short}</th><th></th><th></th><th>{m.teams[1].short}</th><th></th><th></th></tr></thead>
              <tbody>
                {m.teams[0].cards.map((_, i) => (
                  <tr key={i}>
                    {([0, 1] as Side[]).map((s) => {
                      const c = m.teams[s].cards[i], l = m.lines[s][i];
                      return [
                        <td key={`n${s}`}>{nice(c.name)}{l.goals ? " ⚽".repeat(l.goals) : ""}{l.assists ? " 🅰" : ""}</td>,
                        <td key={`p${s}`} className="muted">{m.teams[s].formation.slots[i].pos.replace(/^[LR](?=CB$|CM$|CDM$|ST$)/, "")}</td>,
                        <td key={`r${s}`} className="n"><span className={`rt ${l.rating < 6 ? "low" : l.rating < 7 ? "mid" : ""}`}>{l.rating.toFixed(1)}</span></td>,
                      ];
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function FragmentRow({ l, a, b, u, away }: { l: string; a: number; b: number; u: string; away: string }) {
  const t = Math.max(1, a + b);
  return (
    <>
      <b>{a}{u}</b>
      <div><div className="muted" style={{ fontSize: 11, textAlign: "center", marginBottom: 2 }}>{l}</div><div className="b"><i style={{ width: `${(a / t) * 100}%`, background: HOME_KIT }} /><i style={{ width: `${(b / t) * 100}%`, background: away }} /></div></div>
      <b>{b}{u}</b>
    </>
  );
}
