import json, sys, urllib.request, concurrent.futures as cf
out = sys.argv[1]
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent":"pokefut-research"}), timeout=30) as r:
        return json.load(r)
def one(i):
    p = get(f"https://pokeapi.co/api/v2/pokemon/{i}")
    enc = get(f"https://pokeapi.co/api/v2/pokemon/{i}/encounters")
    sp = get(f"https://pokeapi.co/api/v2/pokemon-species/{i}")
    locs = {}
    for e in enc:
        vs = [v["version"]["name"] for v in e["version_details"] if v["version"]["name"] in ("red","blue","yellow")]
        if vs:
            rate = max(v["max_chance"] for v in e["version_details"] if v["version"]["name"] in ("red","blue","yellow"))
            locs[e["location_area"]["name"]] = {"v": vs, "rate": rate}
    return {"id": i, "name": p["name"], "types": [t["type"]["name"] for t in p["types"]],
            "habitat": (sp["habitat"] or {}).get("name"),
            "chain": sp["evolution_chain"]["url"].rstrip("/").split("/")[-1],
            "from": (sp["evolves_from_species"] or {}).get("name"),
            "legendary": sp["is_legendary"] or sp["is_mythical"],
            "stats": {s["stat"]["name"]: s["base_stat"] for s in p["stats"]},
            "locs": locs}
with cf.ThreadPoolExecutor(8) as ex:
    data = list(ex.map(one, range(1,152)))
json.dump(data, open(out,"w"), indent=1)
print(len(data))
