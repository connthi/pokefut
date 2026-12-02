# PokéFUT: Design Spec (v0.1 draft)

*Scope: the original 151 Pokémon. A FUT-style card game built on All-22's format: one rating engine, many modes stacked on it, shareable everything.*
*Status: planning only, nothing built. Items marked **❓** are open questions (see the end).*

---

## 0. Design pillars (taken from All-22)

1. **One rating engine powers everything.** Cards, chemistry, the builder, draft, SBCs and match sims all read the same numbers. Every mode we add uses that engine; none of them get special math.
2. **Zero-friction entry, depth on demand.** The builder needs no account and no tutorial. Challenges, draft, and club modes sit one click deeper.
3. **Everything is shareable.** Save Image and Copy Link on every squad, card, and result. The share image is the ad.
4. **Scouting is the fun.** Card stats are visible (as in FUT), but the *match strength* math stays qualitative, published only as a Scouting Guide. That keeps the debates going.
5. **Weak links hurt.** A hole in the XI costs more than a star adds. Balanced squads win.
6. **Pokémon flavor everywhere.** Gym Leader opponents, Elite Four, Champion, a hidden Legends match, evolution as player development, shinies.
7. **Ship daily, credit the community.** Public patch notes and Discord from day one.

---

## 1. The player card

### 1.1 Card face (front)
```
┌──────────────────────┐
│ 88   [sprite]        │   OVR + best position
│ ST                   │
│ 🔥 type  🌲 habitat  │   chemistry identity (nation / league / club)
│ CHARIZARD            │
│ 94 PAC   88 DRI      │
│ 91 SHO   62 DEF      │
│ 79 PAS   80 PHY      │
│ ★★★★ SM  ★★★ WF       │   skill moves / weak foot
└──────────────────────┘
```
*(Numbers are illustrative only. Real values come from the formulas in §2.)*

### 1.2 Card back (detail view on hover or long-press, like All-22's hover card)
- Base stats (HP / Atk / Def / SpA / SpD / Spe), height, weight, Pokédex #
- Primary position + alternate positions, with OVR at each
- Sub-attributes (see §2.3)
- PlayStyles / PlayStyles+ (see §1.4)
- Work rates (Att/Def: H/M/L), preferred foot, body type
- Evolution line (links to the other cards in the family)

### 1.3 Card tiers & versions
| Tier | Rule | Approx. count in 151 |
|---|---|---|
| **Bronze** | OVR ≤ 64 | first stages |
| **Silver** | 65–74 | middle stages / weaker finals |
| **Gold** | 75+ | strong finals |
| **Rare** (shiny card frame) | fully evolved or single-stage (Tauros, Lapras, Snorlax…) | — |
| **Common** | can still evolve | — |
| **Icon** | Legendary/Mythical: Articuno, Zapdos, Moltres, Mewtwo, Mew | 5 |
| **In-Form (IF)** | Black-and-gold FIFA 16–20 "IF" card: a boosted (+4) version of a Gym Leader / Elite Four ace or partner Pokémon (D11). Later reusable for a weekly "Gym of the Week" promo | 15 |
| **Shiny** | Rare pull (any card), small stat boost + alternate sprite | — |
| *Promos (later)* | Seasonal: Ghost-type Halloween cards, "Team of the Week" | — |

Tier thresholds get calibrated so that the 151 split is roughly **40% bronze / 35% silver / 25% gold**. All-22-style rarity tuning happens before launch.

### 1.4 Traits
- **PlayStyles** (FUT's special traits) come from type and signature moves. Examples:
  - Electric: *Rapid*
  - Flying: *Aerial*
  - Psychic: *Incisive Pass*
  - Fighting: *Power Shot*
  - Rock/Steel: *Bruiser*
  - Water: *Press Proven*
  - Ghost: *Trickster*
  - Ice: *Intercept*
  - Signature examples: Kadabra/Alakazam *Teleport → First Touch+*, Snorlax *Rest → Relentless+*
- **PlayStyle+** (the stronger version) only on Rare golds and Icons.
- **Skill Moves (1–5★):** from Speed + Sp.Def + low weight.
- **Weak Foot (1–5★):** dual-typed Pokémon get +1★ (versatility). Pure flavor otherwise.
- **Work rates:** Atk-heavy profiles are H/L, Def-heavy are L/H, balanced are M/M.

---

## 2. Rating engine

### 2.1 Inputs (per Pokémon)
Base stats, types, height, weight, evolution stage, habitat, egg group. Snapshot from PokéAPI at build time. Modern stats and types (D2).

### 2.2 Face stats (All-22-style reinterpretation of Pokémon stats)
| Face stat | Built from | Football meaning |
|---|---|---|
| **PAC** | Speed (key), lightness (small) | acceleration, sprint |
| **SHO** | Attack (key, shot power), Sp.Atk (key, finishing), Speed (small) | power + placement |
| **PAS** | Sp.Atk (key, vision/range), Sp.Def (helps, composure) | range + decision making |
| **DRI** | Speed (key), Sp.Def (helps), smallness (small) | close control, balance |
| **DEF** | Defense (key), HP (helps), Sp.Def (small, reading play) | tackling, positioning |
| **PHY** | HP (key, stamina), Attack (helps), weight (key, log scale), Defense (small) | strength, stamina |

**GK cards** have their own six stats (as in FUT):
- **DIV:** Speed + height
- **HAN:** Defense
- **KIC:** Sp.Atk
- **REF:** Speed + Sp.Def
- **SPD:** Speed
- **POS:** Sp.Def + HP

**Size rules** (from All-22):
- Weight counts on a log scale (50→100 lb is worth the same as 400→800 lb).
- Height helps headers and GK reach up to a cap (~7'), with no extra credit above that.
- Tiny Pokémon get a small DRI/agility bump.

**Scaling:** raw composites are percentile-mapped onto the FUT range (≈ 40–95) so cards feel like FUT cards, not Pokémon numbers.

### 2.3 Sub-attributes (D6)
FUT's 29 in-game attributes, derived the same way:
- **Pace:** Acceleration, Sprint Speed
- **Shooting:** Finishing, Shot Power, Long Shots, Volleys, Penalties, Positioning
- **Passing:** Vision, Crossing, Short, Long, Curve, FK Accuracy
- **Dribbling:** Agility, Balance, Reactions, Ball Control, Dribbling, Composure
- **Defending:** Interceptions, Heading, Def. Awareness, Standing Tackle, Sliding Tackle
- **Physical:** Jumping, Stamina, Strength, Aggression

### 2.4 Positions (FC-current set, 14)
GK · CB · LB · RB · LWB · RWB · CDM · CM · CAM · LM · RM · LW · RW · ST

- **OVR at a position** is a weighted mix of face stats, plus a small **type nudge**: a tiebreaker, never a rescue. Draft nudges:

  | Position | Type nudge |
  |---|---|
  | ST | Fighting, Fire |
  | Wingers | Electric, Flying |
  | CAM | Psychic |
  | CM | Normal, Psychic |
  | CDM | Fighting, Ground, Poison |
  | CB | Rock, Ground |
  | Full-backs | Water, Flying |
  | GK | Rock, Psychic |

- **Primary position** is the best fit. **Alternate positions** are any within ~3 OVR of the primary that also make positional sense (like FC24+'s alt positions).
- **Out of position** (not primary or alternate) means 0 chemistry and a visible OVR drop.
- **Natural GK pool target:** ≥ 12 of the 151, so every draft has keepers (e.g. Snorlax, Golem, Cloyster, Onix, Slowbro).

### 2.5 Two team numbers
| Number | Visible? | Used for |
|---|---|---|
| **Squad Rating** | ✅ | FUT's formula: XI average, plus a bonus for players above the average. Used in SBC requirements and on share cards. |
| **Match Strength** | ❌ (Scouting Guide only) | Fit + chemistry + coach + All-22 **weak-link penalty**, weighted by line (GK and CBs matter a lot). Drives every sim. |

---

## 3. Chemistry (FIFA 17–20 era, D9)

Classic FUT chemistry, for nostalgia: **player chem 0–10, team chem 0–100, colored link lines.**

### 3.1 Identities
| Identity | FUT equivalent | Pokémon mapping |
|---|---|---|
| Nation | Nationality | **Type** (dual types match on either type, D7) |
| League | League | **Habitat** (9) |
| Club | Club | **Kanto home location** (19 clubs, see ROSTER.md) |

### 3.2 Links
**Links** connect neighboring positions in each formation's link graph (16–18 links per formation, like FUT). Each link is colored:

| Link | Rule (FUT original) | PokeFUT rule |
|---|---|---|
| 🟩 **Green** (strong) | same club, or same league + nation | same **club**, or shared **type** + same **habitat** |
| 🟧 **Orange** (weak) | same league *or* nation | shared type *or* same habitat |
| 🟥 **Red** | nothing | nothing |

- **Icons:** link at least orange with everyone (as FUT 18–20 Icons did); green with a shared type.
- **In-Forms** link like their base card (no special link rule), as in FUT 16–20.

### 3.3 Position fit
Shown as a colored position tag under the card:

| Tag | Meaning |
|---|---|
| 🟩 **Natural** | Primary or alternate position. Flanks are side-agnostic: LW ≡ RW, LB ≡ RB, LM ≡ RM, LWB ≡ RWB. |
| 🟧 **Related** | FUT position-change pairs: W↔M, CM↔CDM, CM↔CAM, CAM↔ST, W↔ST, FB↔WB, M↔WB |
| 🟥 **Wrong** | Anything else |

### 3.4 Player chem (0–10)
- `chem = round(3 × position factor + 7 × avg link value / 2)`
  - Position factor: natural 1, related 0.5, wrong 0
  - Link values: green 2, orange 1, red 0
- Related position is capped at 7; wrong position is capped at 3.
- **Coach bonus:** +1 if the player shares the coach's type (FUT managers gave +1 for nation/league).
- **Loyalty → Friendship** (My Club phase): +1 after 10 matches for your club, like FUT loyalty.
- The result is capped at 10.

*EA never published its exact table. This formula reproduces the FUT 17–20 feel: all-green links in position gives 10, all-orange in position gives ~7, out of position gives ≤ 3.*

### 3.5 Team chem (0–100)
Team chem is the sum of the 11 players' chem, capped at **100** (11 × 10 = 110 leaves room for a red link or two).

### 3.6 What chem does
As in FUT 17–20, **low chem lowers a player's effective stats in matches**, and chem styles boost more at high chem.
- Proposed effective-stat modifier: chem 10 = +0 (full stats); each point below 7 = −1% to all face stats in the sim (chem 0 ≈ −7%). Tune later.
- Chem styles (below) scale with player chem.

### 3.7 Chem Styles = Natures × classic FUT styles (D12)

Shown as **"Jolly · Hunter"**. The boost scales with player chem (FUT 17–20 style).

| Nature (+/−) | FUT style | Boosts |
|---|---|---|
| Jolly (+Spe −SpA) | Hunter | PAC, SHO |
| Timid (+Spe −Atk) | Catalyst | PAC, PAS |
| Hasty (+Spe −Def) | Engine | PAC, PAS, DRI |
| Naive (+Spe −SpD) | Hawk | PAC, SHO, PHY |
| Adamant (+Atk −SpA) | Finisher | SHO, PHY |
| Lonely (+Atk −Def) | Sniper | SHO, DRI |
| Brave (+Atk −Spe) | Gladiator | SHO, DEF |
| Naughty (+Atk −SpD) | Marksman | SHO, DRI, PHY |
| Modest (+SpA −Atk) | Deadeye | SHO, PAS |
| Mild (+SpA −Def) | Maestro | SHO, PAS, DRI |
| Quiet (+SpA −Spe) | Architect | PAS, PHY |
| Rash (+SpA −SpD) | Artist | PAS, DRI |
| Bold (+Def −Atk) | Guardian | DRI, DEF |
| Relaxed (+Def −Spe) | Sentinel | DEF, PHY |
| Impish (+Def −SpA) | Anchor | PAC, DEF, PHY |
| Lax (+Def −SpD) | Shadow | PAC, DEF |
| Calm (+SpD −Atk) | Powerhouse | PAS, DEF |
| Careful (+SpD −SpA) | Backbone | PAS, DEF, PHY |
| Gentle (+SpD −Def) | Artist | PAS, DRI |
| Sassy (+SpD −Spe) | Architect | PAS, PHY |
| Hardy / Docile / Serious / Bashful / Quirky | Basic | small boost to all |

**GK cards** map by the "+" stat:

| "+" stat | GK style |
|---|---|
| +Def | **Wall** |
| +SpD | **Shield** |
| +Spe | **Cat** |
| +SpA | **Glove** |
| +Atk or neutral | **Basic** |

---|---|---|---|
| Jolly | +Spe / −SpA | Hunter-like | PAC, SHO |
| Timid | +Spe / −Atk | Hawk-like | PAC, DRI |
| Adamant | +Atk / −SpA | Gladiator-like | SHO, PHY |
| Modest | +SpA / −Atk | Architect-like | PAS, SHO |
| Bold | +Def / −Atk | Anchor-like | DEF, PHY |
| Calm | +SpD / −Atk | Shadow-like | DEF, PAS |
| Careful / Impish / Brave … | | | (full 20 non-neutral natures mapped) |
| Neutral (Hardy, Serious…) | — | Basic | small boost to all |

GK styles: *Wall* (HAN/POS), *Shield* (DIV/REF), *Cat* (REF/SPD), *Glove* (HAN/KIC).

---

## 4. Coaches (FUT Managers)

| Coach | Type (chem) | Tactical identity ✅ |
|---|---|---|
| Brock | Rock | Low block: +DEF for CBs/CDMs |
| Misty | Water | Possession: +PAS for CMs |
| Lt. Surge | Electric | Counter-attack: +PAC for wingers/ST |
| Erika | Grass | Balanced, +stamina late |
| Koga | Poison | High press: +DEF for midfield, −stamina |
| Sabrina | Psychic | Tiki-taka: +PAS/DRI |
| Blaine | Fire | All-out attack: +SHO, −DEF |
| Giovanni | Ground | Direct / long ball: +PHY |
| Lorelei, Bruno, Agatha, Lance | Ice / Fighting / Ghost / Dragon | Elite tier (harder to get) |
| Blue (Champion) | none (+1 to every type) | Icon coach |
| Prof. Oak | none | Starter coach: "Development", faster evolutions in club mode |

- **Base (FUT-faithful):** the coach only adds +1 to the count for his type.
- **Optional:** each coach also carries one tactical style (like All-22 Franchise's Air / Ground / Blitz play-calling).

---

## 5. Formations

**Launch set (10 most-used FUT shapes):** 4-3-3, 4-3-3 (Holding), 4-2-3-1, 4-4-2, 4-1-2-1-2 (Narrow), 4-2-2-2, 4-5-1, 3-5-2, 3-4-3, 5-3-2.
More shapes get added later (FUT has ~29).

**Squad structure:** 11 starters + 7 subs (+ reserves in club mode). The subs bench appears on the builder and the share image.

---

## 6. Modes (All-22's stacking ladder, FUT flavor)

| # | Mode | All-22 analog | FUT analog | Needs persistence? |
|---|---|---|---|---|
| 1 | **Card Dex**: browse, filter, and compare all 151 cards | Builder picker | FUTBIN database | No |
| 2 | **Squad Builder**: formation, drag-and-drop, live chem and rating, Save Image / Copy Link, 3 sprite styles (Red/Blue pixel, modern pixel, artwork) | Lineup Builder | Squad Builder | No (URL-encoded) |
| 3 | **Daily SBC**: one puzzle a day, same for everyone (date-seeded), plus a library of SBCs | 17–0 "Today" board | SBCs | Leaderboard only |
| 4 | **Draft**: pick formation (1 of 5), captain (1 of 5), each slot (1 of 5), coach (1 of 3), subs; then a 4-match knockout | 17–0 Challenge | FUT Draft | Leaderboard only |
| 5 | **Route Draft**: each round rolls a Kanto route/location, you pick a Pokémon found there | 17–0 region+type roll | — | Leaderboard only |
| 6 | **151 Challenge**: one random Pokémon per round, you only pick its position; 3 rerolls | 151 Challenge | — | Leaderboard only |
| 7 | **Gym Ladder** (Squad Battles): beat 8 Gym Leader XIs → Elite Four → Champion Blue → hidden **Cerulean Cave** match vs a Mewtwo XI | Gym Challenge / Legends game | Squad Battles | Light |
| 8 | **Invincibles Season**: a 38-match league, go unbeaten | 17–0 season | — | Leaderboard only |
| 9 | **Friends Draft**: snake draft for 2–8, room code, chat, CPU fills seats, shared season broadcast | Fantasy Draft | — | Realtime room |
| 10 | **My Club**: free packs, collection, a coins-only (no real money) transfer list, **Evolutions = Pokémon evolution** via objectives (play 5 matches with Charmander → Charmeleon card). FUT 16–20 items (D14): **Nature/chem-style items**, **position-change cards** (e.g. LW→LM, CM→CDM), **contracts + fitness** (Potions / Rest as healing items), **loyalty = Friendship** (+1 chem after 10 matches) | Franchise | Ultimate Team core | Yes (account), later phase (D4) |
| 11 | *Later:* Rivals (async PvP), playable arcade soccer | ALL-22 PRO | Rivals / matches | Yes |

**Shinies:** any pick or pack can roll shiny. Odds tuned like All-22 (they use 1/1,365, about 1 per 60 runs).

---

## 7. Match simulation (v1)

- Event-based sim: ~20–30 chances per match. Each chance pits attackers' SHO/PAS/DRI against defenders' DEF/PHY and the GK. Weights follow position, chem, coach, and Match Strength.
- Type matchups give a small edge: a Water striker vs a Fire keeper gets a few % bonus. The type chart is the Pokémon twist no FIFA game has.
- Output:
  - Scoreline
  - Goal log ("34' Jolteon ⚡ from Alakazam")
  - Player ratings (6.0–10.0)
  - Man of the Match
  - Box score
  - Share card

---

## 8. Screens (v1)

1. **Home**: mode tiles, Daily SBC countdown, today's leaderboard top 3.
2. **Squad Builder**:
   - Dark top-down pitch (FUT 17–20 squad screen), mini cards on link lines.
   - Header: Rating (stars) · Chemistry bar 0–100 · Coach slot. Link lines are green/orange/red; under each card is a position tag + chem 0–10.
   - Bench row.
   - Left panel (like All-22's Team Sheet): formation, filters, sprite style, Randomize / Reset / Clear.
3. **Card picker**: search by name/#, filter by type/habitat/position/tier, sort by OVR or any stat.
4. **Draft screen**: 5 cards fanned, pitch on the right showing which slot is being filled.
5. **SBC screen**: requirement checklist that turns green live as you build.
6. **Match result**: scorebug styled like a TV broadcast (All-22's "challenges read like a TV scorebug").
7. **Scouting Guide**, **Patch Notes**, **About / Content Removal / Privacy**.

---

## 9. Build phases

| Phase | Ships |
|---|---|
| **0** | Data snapshot + rating engine + card renderer + Card Dex |
| **1** | Squad Builder + chemistry + coaches + Save Image/Link. **First public launch.** |
| **2** | Daily SBC + Draft + match sim + leaderboards + Scouting Guide |
| **3** | Gym Ladder, Route Draft, 151 Challenge, Invincibles |
| **4** | Friends Draft (realtime) |
| **5** | My Club (packs, evolutions, collection), then Rivals / arcade play |

---

## 10. Legal / naming
- Free; no ads, purchases or donations; non-affiliation disclaimer; Content Removal contact; credited sprite sources.
- **"FUT" is EA's trademark** and "Poké" is The Pokémon Company's, so the final name should avoid both if possible (D8: decide before launch).
- Keep the engine IP-agnostic (dataset in, cards out) so it can be re-skinned.

---

## Decisions
| # | Decision | Date |
|---|---|---|
| D1 | Club chemistry = **Kanto home location** (hand-curated) | 2026-10-22 |
| D2 | **Modern** base stats (Sp.Atk/Sp.Def split) and **modern typings** (17 types appear in the 151, every type except Dark; Magnemite/Magneton are Steel, the Clefairy and Jigglypuff lines and Mr. Mime are Fairy) | 2026-10-22 |
| D3 | Coaches give **chem (+1 to their type) + one tactical style** that nudges the sim | 2026-10-22 |
| D4 | **My Club** (packs, collection, coins, evolutions) is in the plan as a **later phase**; launch is stateless | 2026-10-22 |

| D5 | ~~Heroes tier~~ → superseded by D11. ~15 cards: each Gym Leader / Elite Four signature Pokémon + partners Pikachu and Eevee (exact list to curate) | 2026-10-22 |
| D6 | **Face stats + all 29 sub-attributes** (card back); the sim reads sub-stats | 2026-10-22 |
| D7 | **Dual types count toward both types** for chemistry | 2026-10-22 |
| D9 | **Chemistry = FIFA 17–20 model**: player chem 0–10, team 0–100, green/orange/red link lines; target era FIFA 16–20 for nostalgia | 2026-10-22 |
| D10 | Defaults: **Stadium card style + Pixel sprites**; Type, Game Boy, Artwork, 3D and Animated stay as options | 2026-10-22 |
| D11 | Gym/E4 aces + partners become black **In-Form** cards (FIFA 16–20 era), not purple Heroes | 2026-10-22 |
| D12 | Chem styles = **Natures shown with classic FUT names** ("Jolly · Hunter") | 2026-10-22 |
| D13 | **Soften pace**: OVR blends 35% overall power (base stat total) into position fit; top is now Mewtwo 97, Mew 92, Dragonite 90, Zapdos 89 | 2026-10-22 |
| D14 | My Club includes chem-style items, position-change cards, contracts + fitness, loyalty (all earned, no real money) | 2026-10-22 |
| D15 | **First full build** = core loop (Card Dex, Squad Builder + chemistry + share, FUT Draft with walkouts, match sim, 4-match knockout) + challenges (Daily SBC, 151 Challenge, Route Draft, Gym Ladder, Invincibles). Friends Draft and My Club come later | 2026-10-22 |
| D16 | **Desktop-first** FIFA squad screen; phones get a stacked/swipeable version | 2026-10-22 |
| D17 | Matches shown on a **2D animated top-down pitch** | 2026-10-22 |
| D18 | Saving is **local-first** (browser storage, no accounts); online leaderboards later | 2026-10-22 |
| D19 | **Squad score = rating + chem**, FUT-draft style. Landmarks: 170 Solid · 180 Elite · 185 World Class · 190 Legendary · **193 the Fabled** (the all-time ceiling) | 2026-10-22 |
| D20 | Balance for higher scores: In-Forms **+10**, goalkeepers **+6** OVR, shinies **+3**, orange link worth 1.15 (green 2), Draft offers weighted toward higher OVR. Simulated Drafts: median ~178, 185+ ~13%, 190+ ~1%, 193 essentially never | 2026-10-22 |
| D21 | **Icons are never red**: at least orange with everyone, green with anyone sharing a type (FIFA 18–20 Icon/nation rule) | 2026-10-22 |
| D8 | Working codename **PokeFUT**; pick a launch-safe name before going public | 2026-10-22 |

## Open questions
1. ❓ Final public name (before Phase 1 launch)
2. ❓ Platform: web-first assumed (like both reference games)
3. ❓ Hero list and the 151 club assignments: drafted in ROSTER.md, awaiting review

---

## Build status (2026-10-22)
The first full build is in `app/` (see `app/README.md`). It includes everything in D15:
- Card Dex
- Squad Builder (stadium screen, chemistry, coaches, save image / copy link, friendlies)
- FUT Draft (silhouette reveals, walkouts, 2 rerolls, 4-match knockout)
- Daily SBC (seeded, live checklist, streak)
- 151 Challenge and Route Draft (13-match Indigo League)
- Gym Ladder (13 rungs + hidden Mewtwo XI, penalties)
- Invincibles (38-match, 20-team league)
- Scouting Guide

Matches play on a 2D animated pitch (D17). Saves are local (D18). The match engine is calibrated to ~2.5 goals per game, ~25% draws between equal sides.

## Packs preview (2026-11-30)
A mockup of the pack-based My Club is at `#/packs` in the app (nav: **Packs ✦**), using a mock save:
- **Store:** four Poké Ball packs with their odds.
- **Opening:** drop → wobble ×3 with a glow that hints at the best card (bronze/silver/gold/In-Form/Icon/rainbow for a shiny) → *click* with a star burst → walkout → staggered reveal with NEW / duplicate → Rare Candy tags.
- **Pokédex:** silhouettes vs. caught, Mew locked until 150, and club-set progress.
- **Preview toggles** force an In-Form, Icon or shiny pull.

Odds are first-pass (`app/src/engine/packs.ts`). Not yet built: earning coins, a Club squad limited to owned cards, Rare Candy evolutions, and objectives.
