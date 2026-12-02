import json, sys, re, collections
data = {p["name"]: p for p in json.load(open(sys.argv[1]))}
byid = {p["id"]: p for p in data.values()}
# club -> (blurb, [family root species])
CLUBS = [
 ("Pallet Town", "Professor Oak's starters", ["bulbasaur","charmander","squirtle"]),
 ("Viridian Forest", "The first forest: bugs and a wild Pikachu", ["caterpie","weedle","pikachu"]),
 ("Route 1 Rovers", "Early Routes 1–4: the birds and rodents every trainer meets first", ["pidgey","rattata","spearow","jigglypuff"]),
 ("Route 22", "The road to the Indigo Plateau, home of the Nidoran", ["nidoran-f","nidoran-m","mankey"]),
 ("Mt. Moon", "Brock's backyard cave: Clefairy, Zubat, Paras", ["clefairy","zubat","paras"]),
 ("Cerulean City", "Misty's town: the Cerulean Gym, its fishing spots and the Jynx trade", ["psyduck","goldeen","krabby","staryu","jynx"]),
 ("Nugget Bridge", "Routes 24–25 north of Cerulean", ["oddish","bellsprout","venonat"]),
 ("Vermilion", "Vermilion, Route 11 and Diglett's Cave", ["ekans","sandshrew","diglett","drowzee","farfetchd"]),
 ("Pokémon Tower", "Lavender Town's haunted tower", ["gastly","cubone"]),
 ("Celadon City", "Celadon Mansion, the Game Corner (Team Rocket), Routes 7–8", ["eevee","porygon","meowth","growlithe","vulpix"]),
 ("Saffron City", "Silph Co., the Fighting Dojo and Sabrina's Gym", ["abra","hitmonlee","mr-mime","lapras"]),
 ("Silence Bridge", "Route 12's fishing pier", ["slowpoke","magikarp","poliwag"]),
 ("Cycling Road", "Routes 16–18, with Snorlax at the gate", ["doduo","ponyta","lickitung","snorlax"]),
 ("Safari Zone", "Fuchsia's rare-catch preserve", ["exeggcute","rhyhorn","chansey","kangaskhan","scyther","pinsir","tauros","dratini"]),
 ("Seafoam Islands", "Icy caves and the sea routes; Articuno's roost", ["seel","shellder","horsea","tentacool","articuno"]),
 ("Power Plant", "The abandoned plant; Zapdos's roost", ["voltorb","magnemite","electabuzz","zapdos"]),
 ("Cinnabar Lab", "Fossil revivals and lab trades", ["omanyte","kabuto","aerodactyl","tangela"]),
 ("Pokémon Mansion", "Burned-out lab where Mewtwo was made from Mew", ["grimer","koffing","magmar","ditto","mew","mewtwo"]),
 ("Victory Road", "The final cave before the League; Moltres's roost", ["machop","geodude","onix","moltres"]),
]
# family = chain id
chain = collections.defaultdict(list)
for p in sorted(data.values(), key=lambda p: p["id"]): chain[p["chain"]].append(p["name"])
assigned = {}
for club, _, roots in CLUBS:
    for r in roots:
        for m in chain[data[r]["chain"]]:
            assert m not in assigned, (m, club, assigned.get(m))
            assigned[m] = club
missing = [p["name"] for p in byid.values() if p["name"] not in assigned]
assert not missing, missing
def nice(n): return {"nidoran-f":"Nidoran♀","nidoran-m":"Nidoran♂","mr-mime":"Mr. Mime","farfetchd":"Farfetch'd"}.get(n, n.capitalize())
def loc(p):
    ls = sorted(p["locs"].items(), key=lambda kv: -kv[1]["rate"])[:2]
    return ", ".join(re.sub(r"^kanto-","",k).replace("-area","").replace("-"," ") for k,_ in ls) or "evolve"
out = []
sizes = []
for club, blurb, roots in CLUBS:
    mem = sorted([data[n] for n,c in assigned.items() if c==club], key=lambda p:p["id"])
    sizes.append((club, len(mem)))
    hab = collections.Counter(p["habitat"] for p in mem)
    out.append(f"### {club} ({len(mem)})\n*{blurb}*\n\n| # | Pokémon | Type | Habitat (league) | Where in R/B/Y |\n|---|---|---|---|---|")
    for p in mem:
        out.append(f"| {p['id']:03d} | {nice(p['name'])}{' ⭐' if p['legendary'] else ''} | {'/'.join(t.capitalize() for t in p['types'])} | {p['habitat']} | {loc(p)} |")
    out.append("")
open(sys.argv[2],"w").write("\n".join(out))
print("total", len(assigned)); print(sizes)
print("habitats", collections.Counter(p["habitat"] for p in byid.values()))
print("types", collections.Counter(t for p in byid.values() for t in p["types"]))
