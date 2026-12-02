import { COACHES } from "../data";

const POS: [string, string][] = [
  ["ST", "Shooting first (Attack for power, Sp. Atk for finishing), then pace, dribbling and physicality. Fighting and Fire types get a nudge."],
  ["Wingers", "Dribbling and shooting, with pace and passing. Electric and Flying types get a nudge."],
  ["CAM", "Passing (Sp. Atk = vision, Sp. Def = composure) and dribbling. Psychic types shine."],
  ["CM", "Passing first, then dribbling, defending and physicality."],
  ["CDM", "Defending, passing and physicality. Fighting, Ground and Poison get a nudge."],
  ["Full-backs", "Defending plus pace; passing helps. Water and Flying types get a nudge."],
  ["CB", "Defending and physicality: Defense, HP and weight. Rock, Ground and Steel get a nudge."],
  ["GK", "A hand-picked set of shells, rocks and blobs. Diving (Speed + height), Handling (Defense), Reflexes, Positioning (Sp. Def + HP)."],
];

export default function Guide() {
  return (
    <div className="guide">
      <h1>Scouting <b>Guide</b></h1>
      <p className="lead">How a Pokémon becomes a footballer. Card stats are visible like FUT, but what wins matches is <b>fit + chemistry + coach</b>. Scout by eye; the rest is your call.</p>

      <h2>Face stats</h2>
      <table><tbody>
        <tr><th>PAC</th><td>Speed, with a small penalty for heavy Pokémon (weight counts on a sliding scale)</td></tr>
        <tr><th>SHO</th><td>Attack (shot power) + Sp. Atk (finishing) + a little Speed</td></tr>
        <tr><th>PAS</th><td>Sp. Atk (vision and range) + Sp. Def (composure)</td></tr>
        <tr><th>DRI</th><td>Speed + Sp. Def, with a bonus for small Pokémon</td></tr>
        <tr><th>DEF</th><td>Defense + HP + a little Sp. Def (reading the play)</td></tr>
        <tr><th>PHY</th><td>HP (stamina) + Attack + weight + Defense</td></tr>
      </tbody></table>
      <p className="muted">OVR also blends in overall power (base stat total), so pace matters but doesn't decide everything.</p>

      <h2>Positions</h2>
      <table><tbody>{POS.map(([p, d]) => <tr key={p}><th>{p}</th><td>{d}</td></tr>)}</tbody></table>
      <p className="muted">Flanks are side-agnostic: a natural right-winger plays left wing without penalty. Related positions (W↔M, CM↔CDM, CM↔CAM, CAM↔ST, FB↔WB) show orange.</p>

      <h2>Chemistry (FIFA 16–20 style)</h2>
      <table><tbody>
        <tr><th style={{ color: "var(--good)" }}>Green link</th><td>Same club (Kanto home location), or a shared type <i>and</i> the same habitat</td></tr>
        <tr><th style={{ color: "var(--warn)" }}>Orange link</th><td>A shared type <i>or</i> the same habitat. Icons (legendaries) are always at least orange.</td></tr>
        <tr><th style={{ color: "var(--bad)" }}>Red link</th><td>Nothing in common, or an empty neighbouring slot</td></tr>
        <tr><th>Player chem</th><td>0–10: position fit (up to 3) + average link strength (up to 7). Related position caps at 7, wrong position at 3. +1 from a matching coach.</td></tr>
        <tr><th>Team chem</th><td>Sum of the XI, capped at 100. Low chem lowers a player's effective stats in matches (chem 0 ≈ −8%).</td></tr>
      </tbody></table>

      <h2>Coaches</h2>
      <table><tbody>{COACHES.map((c) => <tr key={c.id}><th>{c.name}</th><td>{c.type ? `+1 chem to ${c.type} types` : c.id === "blue" ? "+1 chem to every player" : "+1 chem to In-Form Pikachu and Eevee"} · <b>{c.tactic}</b>: {c.tacticDesc}</td></tr>)}</tbody></table>

      <h2>Matches</h2>
      <p>Matches are simulated chance by chance. Each move is built from your players' passing, finished by your attackers' shooting against the opponent's defenders and keeper. The <b>type chart applies to shots</b>: a Water striker against a Fire keeper is super effective.</p>
    </div>
  );
}
