# PokeFUT: UX & Card Design Notes (v0.1)

**See it:** [mockups.html](mockups.html), served at `http://localhost:4173/design/mockups.html` via the `mockups` launch config in `.claude/launch.json`. Click cards to flip them, use **Open pick** to try the reveal, and hover players on the pitch.

---

## 1. Sprites: all 151 verified ✅

Downloaded to `assets/sprites/<set>/NNN.png|gif`: 11 sets × 151 = 1,661 files, 0 failures, 99 MB.

| Set | Source | Use |
|---|---|---|
| `artwork` / `artwork-shiny` | PokeAPI sprites repo (official artwork, 475px) | **Default card art** |
| `home` / `home-shiny` | PokeAPI (Pokémon HOME 3D renders) | Alternate "3D" style |
| `animated` / `animated-shiny` | PokeAPI (Showdown animated GIFs) | Walkouts, pitch idle animation |
| `pixel` / `pixel-shiny` | PokeAPI (modern 96px sprites) | Small UI, mini cards on mobile |
| `rby` / `yellow` | PokeAPI (Red/Blue and Yellow, transparent) | **Retro mode**, Game Boy card style |
| `pmd-portrait` | PMD SpriteCollab (CC BY-NC 4.0, fan art) | Coach / dialogue portraits |

- Shinies exist for every set except RBY and Yellow, since Gen 1 had no shinies.
- **Licensing:** the PokeAPI sets are Nintendo/TPC artwork (same fan-use risk as the whole project). PMD SpriteCollab requires credit and **non-commercial** use.
- At build time, serve compressed WebP versions of the artwork (~20 MB → ~3 MB).

---

## 2. Why All-22 is addictive and Poke-Baller isn't

From playing the first moments of a draft in each:

| | All-22 | Poke-Baller |
|---|---|---|
| Choices per pick | **8 big cards**, no scroll | **16+ rows**, scrolling |
| Data display | Large sprites, color-coded stat numbers | 7 tiny numbers per row, overlapping labels |
| The reveal | "ROLLING…" slot-machine animation | Plain text route name |
| Scarcity | 1 type reroll + 1 region reroll, Legends 0/3 | None visible |
| Progress | 22 visible empty slots + segmented progress bar | Empty dots on a node graph |
| Stakes | Best score / Best record / Runs always shown | Records hidden behind a button |
| Look | Dark broadcast scorebug, one accent color | Beige editorial, low contrast |
| Time to first pick | 1 click | 3 screens |

**The psychology All-22 gets right:**
1. **Goal gradient:** visible empty slots pull you toward finishing.
2. **Variable reward:** you don't know what the roll gives you.
3. **Scarcity:** rerolls are precious, so every decision feels heavy.
4. **Hidden information:** the fit is secret, so you argue about it.
5. **Score as identity:** your best run is a number you want to beat and share.
6. **Low friction:** you can't avoid starting.

---

## 3. PokeFUT design principles (what the mockup shows)

1. **The card is the product.** Poke-Baller has FUT stats but no card. Our cards have metal tiers, rare shine lines, a holographic shiny animation and flip-to-back. Players should *want* a card.
2. **Every good pull is an event.** The **"Who's that Pokémon?" silhouette** is the most recognizable reveal in Pokémon; it's our FUT "walkout."
   - Gold+ picks play a full sequence: **Type → Habitat → Club → silhouette → card**, mirroring FUT's Nation → Position → Club → Player.
   - Lesser cards get a quick silhouette flash.
3. **Five choices, never more.** FUT Draft's 1-of-5, as full cards that fit on screen.
4. **The pitch is always on screen,** with chem diamonds (0–3) under every card that update live. **Hovering** a player lights up who he links with.
5. **Scorebug header:** Rating · Chem x/33 · Coach, always visible, like All-22's "TV scorebug."
6. **Scarcity everywhere:** draft rerolls (2), Icon limit, daily SBC = one attempt on the leaderboard.
7. **Everything ends in a share image** (1200×630): your XI, rating, chem, and a "Can you beat it?" line.
8. **One accent color (gold), a dark stadium theme**, condensed sports typography (Barlow Condensed).

---

## 4. Card spec (as built in the mockup)

```
 ┌──────────────────────────┐
 │ 88          ╭──────────╮  │  OVR (large) + position
 │ CAM         │  sprite  │  │
 │ (GHO)(POI)  │  fills   │  │  type dots = nation (chem)
 │  🕳️         │   card   │  │  habitat = league (chem)
 │  ⬢ PT       ╰──────────╯  │  crest = club (chem)
 │         GENGAR            │
 │ ─────[HERO · AGATHA]───── │  badge sits on the rule: PlayStyle / HERO / ICON / SHINY
 │  84 PAC      82 DRI       │
 │  84 SHO      63 DEF       │  FUT order; GK cards: DIV HAN KIC / REF SPD POS
 │  90 PAS      65 PHY       │
 │ ★★★★ SM · ★★★★★ WF · H/L  │
 └──────────────────────────┘
 Back: #, club, habitat, size, foot + alts · base-stat bars · rating at every position · PlayStyles
```

**Tiers:**

| Tier | Look |
|---|---|
| Bronze | Brushed copper |
| Silver | Steel |
| Gold | Gold |
| Rare (fully evolved / single-stage) | Diagonal shine lines over the tier metal |
| Hero | Gym-badge purple with a gold rim, `HERO · <Gym Leader>` badge |
| Icon | Cream and antique gold, glow |
| Shiny | Animated holographic gradient + ✦ twinkle + shiny sprite |

**Three style directions** (toggle in the mockup):
- **A · Stadium:** FUT-faithful metals. *My recommendation:* instantly reads as "FUT card."
- **B · Type:** the background is the primary type's color, with the tier shown as a rim. More Pokémon-like, less FUT-like, and tiers are harder to read at a glance.
- **C · Game Boy:** DMG green with RBY sprites. Great as a **Retro mode skin**, too niche as the default.

---

## 5. New mechanics proposed while designing

| Idea | Why |
|---|---|
| **Side-agnostic flanks:** LW≡RW, LB≡RB, LM≡RM, LWB≡RWB for chemistry | Pokémon don't have a strong foot. Fixes the L/R imbalance in the 151 and makes squads easier to fill. *(Mockup uses this.)* |
| **Dual types use the better type's count** (not the sum) for a player's own chem | Prevents dual types from being overpowered while still counting toward both types for teammates (D7). *(Mockup uses this.)* |
| **Silhouette walkout** | See §3. It's the signature moment. |
| **Animated sprites on walkout and pitch idle** | The Showdown GIFs make the pitch feel alive. |
| **Weak foot = type versatility** | Weak foot is flavor-only for Pokémon, so tie it to something meaningful: +1★ for dual types. |

---

## 6. What the prototype rating engine taught us

The engine is in `design/prototype/ratings.py`, writes `design/cards.json`, and implements DESIGN.md §2.

- **Top of the 151:** Mewtwo 97, Jolteon 92, Alakazam 90, Rhydon 89, Electrode 88, Mew 87.
- **Bottom:** Caterpie 42, Kakuna 46, Jigglypuff 38 (as GK).
- **Tier split:** 61 bronze / 52 silver / 33 gold / 5 icon. That's close to the 40/35/25 target.
- **Speed dominates.** Jolteon and Electrode outrank most legendaries. That needs a decision: either it's a feature ("pace is king" is very FIFA), or Speed's weight gets toned down.
- **Positions need a curation pass.** The automatic assignment gives too many RW (32) and CDM (23), and only 7 CB.
  - Plan: auto-assign, then hand-review all 151 the same way clubs were curated.
- **Goalkeepers are hand-curated (19):** shells, rocks and blobs across all tiers. Examples:
  - Snorlax 75, Lapras 78, Kangaskhan 78, Onix 72, Golem 68
  - Geodude and Shellder as bronze keepers

  Choosing keepers automatically picked absurd ones (Mewtwo, Ekans).
- **Some legendaries need position overrides** (Mew came out as RB, Articuno as LB).

---

## 7. Decisions (2026-10-22)

| Question | Decision |
|---|---|
| Default look | **Stadium style + Pixel sprites.** Type, Game Boy, Artwork, 3D and Animated remain options. Red/Blue sprites scaled up. |
| Chemistry | **FIFA 17–20 model** (DESIGN.md §3): link lines green/orange/red, position tags, player chem 0–10, team chem 0–100. |
| Pitch view | **v3: FUT 16–20 squad screen.** Perspective stadium pitch (mowing stripes, crowd, floodlights); full cards with stats and **CHEM** on the card; thick green/orange/red link lines; **hex position badges** colored by fit; FIFA 16-style panels (Overall Squad rating ★ + chemistry bar; squad/formation/coach/selected-player); formation tabs; **SUBS / RES strip**; In-Form, Icon and Shiny cards mixed into the XI. Hover isolates links and fills the player panel. |
| Heroes | Became black **In-Form** cards. |
| Chem styles | Natures with classic FUT names. |
| Pace | Softened (D13). |
| Card shape | Arched-top FUT 17–20-inspired silhouette (SVG mask), replacing the octagon. **Inspired by, not copied:** EA's exact card art is their trade dress. |
| Known bugs to fix in the real build | Back-of-card content overflows on some cards; the walkout overlay can misplace in emulated viewports; mini-card sprites vary in size between sets. |
