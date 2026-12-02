# Pokémon Spin-off Game: Research & Brainstorm

*Compiled 2026-10-22. I used all22pokemon.com and poke-baller.com hands-on. PokéBonk's guest play is behind a Cloudflare human check, so that section comes from its landing page, press coverage, and guides.*

---

## 1. What each game does well

### Pokémon All-22: all22pokemon.com
**What it is:** You build an 11-player offense and an 11-player defense of Pokémon, then grade, draft, simulate, or actually play with that team.
**Origin:** @OldTownJB posted a "Pokémon All-22" lineup on X on Oct 8, 2026. @ColeThereum turned it into a site **the same day**.

**The big thing it gets right: one rating system, many ways to use it.** One hidden "fit rating" per position drives everything:

| Layer | What it adds | Added |
|---|---|---|
| Lineup Builder | Zero friction: pick, drag, **Save Image / Copy Link**. No grading. | Oct 8 |
| Formations & gens | 3-4/4-3 defense, FB/Slot offense, kicker, Gen 1–9, Legendaries toggle, 3 sprite styles | Oct 9 |
| 17–0 Challenge | 22 rounds, each rolls a *region + type*; fill any slot; team score /1000 then 17-game season | Oct 9 |
| 151 Challenge | One random Gen-1 Pokémon per round, you only pick *where* it plays; 5 rerolls | Oct 9 |
| Leaderboards | Today and all-time boards, sign in with X | Oct 9 |
| Fantasy Draft | Snake draft with 3–6 friends, no sign-in, CPU fills empty seats, league chat, shared "season broadcast" | Oct 10 |
| ALL-22 BOWL / PRO | Two *playable* games: Tecmo-style side-view, and Madden-style "Mode 7" with hot routes, kick meter, replays | Oct 10 |
| Scouting Guide | Qualitative chart of which stats matter per position; exact numbers stay secret | Oct 11 |
| Franchise | Full GM sim: salary cap, trades, free agency, draft classes, **evolution as player development**, practice squad, commissioners, friend leagues | ~Oct 13–19 |
| Online multiplayer | Room codes, regional servers, controller/touch/keyboard, 60s reconnect | Oct 17 |
| Baseball | Second sport on the same engine: builder, the Indigo Series challenge, SLUGGER arcade game | Oct 21 |

**Design details worth copying:**
- **Hidden ratings, a published "what to look for."** "Scouting players by eye is half the fun." People argue, the arguments spread the game, and you never have to defend exact numbers.
- **Stats are reinterpreted, not used literally.** Sp. Atk = "arm and touch" (QB), Sp. Def = "composure and reading the play." Weight counts on a log scale (50→100 lb is worth the same as 400→800 lb). Height caps at 7'3". Types give a small nudge, never a rescue.
- **Weak links are penalized harder than stars are rewarded.** Holes hurt more than one star helps, which forces balanced teams.
- **Rarity is tuned on purpose:** ~1% of seasons go 17–0, 1 in 1,000 reaches 950, a perfect 1000 is ~1 in 10,000. Shinies roll 1 in 1,365 per pick (≈1 per 60 runs).
- **Pokémon flavor everywhere:** you play against gym clubs, then the Elite Four, the Champion, and a hidden Legends game. Trade evolutions fire when the Pokémon is traded. Always-female species are "she."
- **Shipping speed and public patch notes** that thank Discord players by name. Roughly 5–10 changes per day for two weeks.
- **Credit and legal posture:** credits the idea's originator, has a free/non-affiliated disclaimer, Report Abuse, Privacy, Terms.

**How deep it goes:** extremely deep. The core math (per-position stat weights, size curves, type nudges, formation swaps, weak-link penalty) is clever but small. The depth comes from stacking modes on top of it. **Weaknesses:** it's US-sport-centric, newcomers face a lot of menu, and clones are already up (pokemonall22.com, poke22.app, all22pokemon.online).

### PokéBonk: pokebonk.com
**What it is:** A free 3D Pokémon "survivor" (Vampire Survivors / **Megabonk**-style) in the browser, by Charcher. Announced Oct 14. It was on beta v0.6.3 when Dexerto covered it and is on v0.8.25 a week later.

**What it does well:**
- **"Hit game X, but Pokémon."** Megabonk is a proven, popular genre loop, so the pitch explains itself in one line.
- **3D in the browser, no download.** Guest play saves progress to the server, tied to your device; making an account is optional.
- **Pokémon mechanics mapped onto the survivor loop:** pick a starter, your partner auto-attacks, level-up upgrade cards (new moves, stronger attacks, vitamins), evolutions as power spikes, Ultimates on R, all 151 Kanto Pokémon.
- **Two modes:** Classic (zones, guardians, a shrine) and endless Survival.
- **Social layer:** clans pool their members' best runs; leaderboards per map, global, and endless.
- **Live ops already:** a Halloween seasonal theme, a language selector, Discord, and a **Cloudflare bot check**.
- **Credibility signals:** "no ads, purchases or donations," a Content Removal link, and credited sprites (**PMD SpriteCollab, CC BY-NC 4.0**). The dev says openly that they used AI tools.

**How deep it goes:** moderate. The depth is in the build-crafting of a roguelite run. The limit is content (one region, 151 Pokémon). The 3D presentation is its moat: it's much harder to clone than a 2D builder.

### What they have in common
**(viral meme OR proven hit genre) × Pokémon stats as a ready-made balance sheet × browser with zero install × something to share or rank × daily shipping with a Discord.**
Both were covered by Dexerto within days. Both got cheap clones. Speed is the moat.

---

## 2. Similar games: the landscape

**Sports or team drafts using Pokémon**
| Game | Notes |
|---|---|
| **Poke-Baller** (poke-baller.com) | ⚠️ **Already does Pokémon soccer.** "38-0-0" mode: pick one of 7 formations (4-3-3 … 5-4-1), each with 16–18 **chemistry links**. Each pick spins a *real route* (e.g. "Whirl Islands & sea routes 40–41"), and you draft from that route's Pokémon. **FIFA-style visible ratings** (PAC/SHO/PAS/DRI/DEF/PHY + GK) with a best position for each. Also basketball (82-0), Journey (gyms and Elite Four), Draft Battle (auction 12, local PvP), and a persistent Manager mode. 649 Pokémon (Gen 1–5). Almost no press coverage. |
| PokeFootball (poke-football.vercel.app) | American-football draft-and-season clone |
| pokedraft (GitHub, pnascimento9596) | Private soccer-formation draft for a friend group |
| All-22 clones | pokemonall22.com, poke22.app, all22pokemon.online, ultimatepicker.com |

**Genre ports**
| Game | Genre it borrows from |
|---|---|
| PokéBonk (also an unrelated look-alike by Touchzada at pokebonk.solais.cloud) | Megabonk / Vampire Survivors |
| PokéRogue | Roguelite turn-based battles; the most-cited Pokémon browser game |
| Pokémon Auto Chess | Teamfight Tactics / auto-battler; open source (GPL v3), 8-player matches |
| PokéClicker | Idle / clicker |
| Pokémon Showdown | Competitive battle simulator; the longest-running and most used |
| Pokémon Vortex | Persistent browser RPG |

**Daily puzzles:** Pokédle, Squirdle (Wordle), PokéDoku (Immaculate Grid; added an Unlimited mode).

**Non-Pokémon reference points for your idea:** FUT Draft simulators (FUTWIZ, FUTMind), Soccer Draft Game (soccerdraftgame.com), Immaculate Grid. Original FUT Draft: pick a formation, then a captain from 5, then 1 of 5 choices per slot.

---

## 3. Gaps that look untapped or underused

These are based on what I found. "Not found" means my searches didn't turn it up, not that it can't exist.

**About your soccer idea:** Poke-Baller already has the core (formation + chemistry + soccer ratings + season + manager). A straight "All-22 but soccer" would be arriving second. It's still very winnable, because Poke-Baller has had little reach and leaves FUT's most addictive parts unused:

1. **The card is the product.** FUT's cultural unit is the *card* (OVR, position, six face stats, a tier color), not the formation. A "**What's your favorite Pokémon's FUT card?**" generator for all 1,025 is a one-weekend build, endlessly shareable, and argument fuel ("Snorlax is NOT an 84"). Card tiers: bronze / silver / gold by BST. Special cards for Legendaries ("Icons"), shinies ("TOTY"), and Mega/regional forms.
2. **FUT-accurate chemistry** that maps cleanly:
   - Nation → **Type**
   - League → **Region / Generation**
   - Club → **Evolution line or Egg Group**
   - Position chem → natural position vs. played position

   Players already know this mental model, so there's nothing new to teach.
3. **Daily SBC (Squad Building Challenges).** Example: "Build an XI with 3+ Water types, 2+ Johto, no Legendaries, team rating ≥ 80, chem ≥ 30." It's a daily puzzle (Wordle habit) crossed with team-building, with a share card. **I found no Pokémon SBC.** This is the highest-value, lowest-cost idea on the list.
4. **The authentic FUT Draft flow:** captain pick from 5, then 1 of 5 per slot, then a 4-match knockout with a reward that scales with wins. Pack-opening animations (free, no money) for the dopamine hit.
5. **Playable arcade soccer.** All-22 proved that "your drafted team, playable" is a big jump in engagement. Nobody has fan-made Pokémon arcade soccer (Mario Strikers / Rocket League-lite, top-down 5v5), with **type moves as super shots** (Water Gun volley, Psychic curve, Ground slide tackle). It's a bigger build, and it's the strongest moat against clones.
6. **International reach.** Football (US) is regional; soccer is global. Ship in EN/ES/PT/FR from day one. EA FC 27 launched in late September, so FUT season is live right now.

**Other unclaimed "popular format × Pokémon" spin-offs**
| Idea | Format it borrows | Why it might work |
|---|---|---|
| **Pokémon Grand Prix (fantasy F1)** | F1 Fantasy: budget cap, 5 drivers + 2 constructors | Price = BST; race sim from Speed/weight/type on track types (wet track → Water bonus). Not found. |
| **Pokémon Heist / Crew Builder** | Assign roles (mastermind, hacker, driver, muscle, lookout, safecracker) | All-22's mechanic with no sport knowledge needed; any audience gets it. Easy to remix into a D&D party, a band, or a kitchen brigade. Not found. |
| **Pokémon Survivor / Big Brother sim** | BrantSteele-style text simulators | Natures become personality, stats become challenge wins, types become alliances; episodes are shareable. Natures are almost never used as personality. |
| **Pokémon Combine** | NFL Combine / draft big board | 40-yard dash, bench press, vertical computed from stats; quick share-card toy. |
| **Pokémon cricket XI** | Dream11-style fantasy cricket | Huge audience in India/UK/AUS; I found nothing. |
| Pokémon Balatro-like | Roguelite deck builder | Crowded already (Dicefolk is commercial and there are community mods), so not recommended. |
| Survivor / auto-chess / roguelite | — | Already taken by PokéBonk, Auto Chess, and PokéRogue. |

---

## 4. Recommended direction

**"PokéFUT"**: lead with the *card* and the *daily SBC*, then grow into draft, season, and finally playable soccer. That puts you on ground Poke-Baller doesn't hold (the card culture, a daily habit, global audience, sharing). All-22 shows the growth path: ship the shareable toy in a day, then stack modes on one rating engine.

### Draft stat → soccer mapping (to tune later)
| Card stat | Derived from |
|---|---|
| **PAC** | Speed, with a small penalty for heavy weight (log scale) |
| **SHO** | max(Atk, Sp.Atk) for power, plus Sp.Atk for finishing |
| **PAS** | Sp.Atk (vision), Sp.Def (composure) |
| **DRI** | Speed, Sp.Def, and a bonus for low height (low center of gravity) |
| **DEF** | Defense, HP |
| **PHY** | HP, Attack, weight (log scale), height capped like All-22's 7'3" |
| **GK** | Defense, Sp.Def, HP, height for reach; type nudge for Steel/Rock/Psychic |

The position fit is a weighted mix by position (ST, W, CAM, CM, CDM, FB, CB, GK). OVR shown on the card is the best-position fit. **Choice to make:** show card ratings openly (true to FUT) but keep team-score and chemistry math qualitative (the All-22 "scout by eye" debate).

---

## 5. What building and publishing would look like

### Tech (cheap, fast, solo-friendly)
- **Frontend:** a static site (Vite + React/Svelte + TypeScript). All game logic runs client-side; season sims run in a Web Worker.
- **Data:** snapshot PokéAPI (stats, types, height/weight, egg groups, evolution chains, generation) into JSON **at build time**. Don't call the API live.
- **Sprites:** the PokéAPI sprites repo, Showdown sprites, or PMD SpriteCollab. Credit the license; CC BY-NC means **no monetization, ever**.
- **Sharing:** encode the lineup in the URL. Render a share image with canvas (html-to-image), plus a dynamic Open Graph image so links unfurl on X and Discord.
- **Daily challenges:** use a date-seeded RNG so everyone gets the same rolls without a server.
- **Leaderboards and accounts (later):** Supabase or Cloudflare D1, with Cloudflare Turnstile against bots. Shiny-farming bots were a real issue for All-22.
- **Hosting:** Vercel or Cloudflare Pages free tier. Analytics: Plausible or Umami.

### Roadmap
| Phase | Ships | Rough effort |
|---|---|---|
| 0 | Rating engine + card generator for all 1,025 + Starting XI builder with share image and link | 1 weekend |
| 1 | Daily SBC + FUT Draft (captain + 1-of-5 picks, chemistry) + simple match sim + "Today" leaderboard | ~1 week |
| 2 | Friends draft room (snake draft, room codes), season/cup mode, Discord, patch-notes page | 1–2 weeks |
| 3 | Manager/career mode with evolutions as player development, transfers | weeks |
| 4 | Playable arcade 5v5 soccer with type super-shots | 1–2 months |

### Launch playbook (what worked for both)
- **Ship within hours of a moment.** Ride a meme, a FUT promo, a transfer window, or a big match weekend.
- **Post your own lineup or card** and invite disagreement. The share image *is* the ad.
- **Channels:** X (sports and Pokémon crossover accounts), r/pokemon, r/EASportsFC, TikTok/Shorts (pack openings, "rating every starter"), Discord from day one.
- **Pitch the gaming press** (Dexerto, games.gg, PokéQuery, Lv1Gaming). They covered both games within about a week of launch.
- **Patch notes that credit players** keep the community invested and show you're ahead of clones.

### Legal reality (read before investing heavily)
- **No Pokémon fan game is legally safe.** Nintendo and The Pokémon Company have issued hundreds of takedowns (Pokémon Uranium, Prism, and others). The survivors share the same posture: **free, no ads, purchases or donations**, prominent non-affiliation disclaimer, Content Removal contact, credited asset licenses, no official logos.
- Treat the Pokémon version as a **reach and portfolio play, not a business.**
- **Hedge:** build the engine IP-agnostic (any creature dataset, stats → card → team). If it takes off or gets a C&D, you can re-skin it with original monsters, or another sport, and keep the community and codebase.
- Avoid putting "pokemon" in the domain if possible (All-22 does it, which is a risk). Use a distinctive name you can carry forward.

---

## Sources
- all22pokemon.com: [builder](https://all22pokemon.com/), [Scouting Guide](https://all22pokemon.com/scouting), [Patch Notes](https://all22pokemon.com/patch-notes)
- [Poke-Baller](https://www.poke-baller.com/)
- [pokebonk.com](https://pokebonk.com/); [Dexerto: PokéBonk](https://www.dexerto.com/pokemon/pokemon-fan-game-turns-kanto-into-megabonk-in-your-browser-3419791/); [PokéBonk official vs copies](https://portedgames.com/pokebonk/)
- [Dexerto: All-22](https://www.dexerto.com/pokemon/pokemon-browser-game-lets-fans-draft-fantasy-football-teams-and-play-full-seasons-3417793/); [@OldTownJB original post](https://x.com/OldTownJB/status/2108255031028015484); [@ColeThereum launch post](https://x.com/ColeThereum/status/2108392888983846963); [Lv1 Gaming](https://lv1gaming.com/pokemon-nfl-team-builder/)
- [pokedraft (GitHub)](https://github.com/pnascimento9596/pokedraft); [PokeFootball](https://poke-football.vercel.app/); [Soccer Draft Game](https://soccerdraftgame.com/)
- [FUTWIZ Draft Simulator](https://www.futwiz.com/draft); [FUTMind](https://futmind.com/es/fut-draft-simulator)
- [Pokémon Auto Chess (GitHub)](https://hellogithub.com/en/repository/keldaanCommunity/pokemonAutoChess); [Pokémon browser games roundup](https://dinogame.gg/blog/best-browser-pokemon-games/); [PokéDoku Unlimited (Destructoid)](https://destructoid.com/pokedoku-unlimited-mode-lets-you-play-your-daily-obsession-multiple-times-a-day)
- [Axios: fan games can't escape Nintendo](https://www.axios.com/2022/01/24/fan-made-game-escapes-nintendo); [Kotaku: Pokémon Prism takedown](https://kotaku.com/another-pokemon-fan-game-says-nintendo-shut-them-down-1790360365)
