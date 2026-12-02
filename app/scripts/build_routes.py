"""Build Route Draft data: Kanto locations (R/B/Y) -> species found there, expanded to whole evolution families."""
import json, re, sys
gen1 = json.load(open(sys.argv[1])); out = sys.argv[2]
by_chain = {}
for p in gen1: by_chain.setdefault(p["chain"], []).append(p["name"])
NAMES = {"pallet-town":"Pallet Town","viridian-forest":"Viridian Forest","mt-moon":"Mt. Moon","rock-tunnel":"Rock Tunnel",
  "digletts-cave":"Diglett's Cave","power-plant":"Power Plant","pokemon-tower":"Pokémon Tower","pokemon-mansion":"Pokémon Mansion",
  "seafoam-islands":"Seafoam Islands","safari-zone":"Safari Zone","cerulean-cave":"Cerulean Cave","victory-road":"Victory Road",
  "celadon-city-prize-corner":"Celadon Game Corner","cinnabar-island-cinnabar-lab":"Cinnabar Lab","saffron-city-fighting-dojo":"Fighting Dojo",
  "saffron-city-silph-co":"Silph Co.","celadon-city-celadon-mansion":"Celadon Mansion","underground-path":"Underground Path"}
def norm(k):
    k = re.sub(r"^kanto-", "", k); k = re.sub(r"-area$", "", k)
    k = re.sub(r"-(\d+f|b\d+f|\d+-\d+f|middle|\d+-(east|north|west))$", "", k)
    k = re.sub(r"^(route-\d+).*$", r"\1", k); k = re.sub(r"^sea-route-(\d+)$", r"route-\1", k)
    k = re.sub(r"^victory-road-2.*$", "victory-road", k); k = re.sub(r"^saffron-city-silph-co.*$", "saffron-city-silph-co", k)
    k = re.sub(r"-ss-anne-dock$", "", k); k = re.sub(r"^safari-zone.*$", "safari-zone", k)
    return k
locs = {}
for p in gen1:
    for k in p["locs"]:
        locs.setdefault(norm(k), set()).add(p["name"])
routes = []
for k, names in locs.items():
    fam = set()
    for n in names:
        ch = next(p["chain"] for p in gen1 if p["name"] == n); fam.update(by_chain[ch])
    label = NAMES.get(k) or k.replace("-", " ").title().replace("Route ", "Route ")
    if len(fam) >= 4:
        routes.append({"id": k, "name": label, "wild": sorted(names), "pool": sorted(fam, key=lambda n: next(p["id"] for p in gen1 if p["name"]==n))})
routes.sort(key=lambda r: r["name"])
json.dump(routes, open(out, "w"), indent=1)
print(len(routes), "routes;", sum(len(r["pool"]) for r in routes)/len(routes), "avg pool")
