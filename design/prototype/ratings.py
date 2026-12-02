"""Prototype rating engine v0 (design exploration only). Implements DESIGN.md §2 roughly."""
import json, math, sys, statistics as st
from statistics import NormalDist
data = json.load(open(sys.argv[1])); club_of = json.load(open(sys.argv[2])); out = sys.argv[3]
N = len(data)
def z(vals):
    m, s = st.mean(vals), st.pstdev(vals); return [(v-m)/s for v in vals]
S = lambda k: [p["stats"][k] for p in data]
Z = {k: z(S(k)) for k in ["hp","attack","defense","special-attack","special-defense","speed"]}
Z["logw"] = z([math.log(p["weight_kg"]) for p in data])
Z["h"] = z([min(p["height_m"], 2.2) for p in data])          # height capped (~7'3")
def rankmap(raw, mean=67.2, sd=10.8, lo=38, hi=97):
    order = sorted(range(N), key=lambda i: raw[i]); r = [0]*N
    for rank, i in enumerate(order):
        r[i] = round(min(hi, max(lo, NormalDist(mean, sd).inv_cdf((rank+0.5)/N))))
    return r
def comp(w):  # weighted z composite
    return [sum(wt*Z[k][i] for k, wt in w.items()) for i in range(N)]
A,D,SA,SD,SP,HP,LW,H = "attack","defense","special-attack","special-defense","speed","hp","logw","h"
FACE = {
 "PAC": {SP:.85, LW:-.15},
 "SHO": {A:.45, SA:.40, SP:.15},
 "PAS": {SA:.55, SD:.35, SP:.10},
 "DRI": {SP:.40, SD:.25, SA:.15, A:.05, H:-.15},
 "DEF": {D:.50, HP:.25, SD:.15, A:.10},
 "PHY": {HP:.30, A:.25, LW:.30, D:.15},
}
GKF = {"DIV": {SP:.5, H:.5}, "HAN": {D:.7, HP:.3}, "KIC": {SA:1.0}, "REF": {SP:.5, SD:.5}, "SPD": {SP:1.0}, "POS": {SD:.6, HP:.4}}
face = {k: rankmap(comp(w), mean=66, sd=12) for k, w in FACE.items()}
gkf  = {k: rankmap(comp(w), mean=66, sd=12) for k, w in GKF.items()}
POSW = {
 "ST":  {"SHO":.45,"PAC":.20,"DRI":.15,"PHY":.15,"PAS":.05},
 "W":   {"PAC":.22,"DRI":.26,"SHO":.26,"PAS":.16,"PHY":.10},
 "M":   {"PAC":.20,"DRI":.24,"PAS":.28,"SHO":.12,"DEF":.06,"PHY":.10},
 "CAM": {"PAS":.35,"DRI":.30,"SHO":.20,"PAC":.10,"PHY":.05},
 "CM":  {"PAS":.35,"DRI":.20,"DEF":.15,"PHY":.15,"SHO":.10,"PAC":.05},
 "CDM": {"DEF":.35,"PAS":.25,"PHY":.25,"DRI":.10,"PAC":.05},
 "FB":  {"DEF":.35,"PAC":.25,"PHY":.15,"PAS":.15,"DRI":.10},
 "WB":  {"PAC":.24,"DEF":.28,"PAS":.20,"DRI":.14,"PHY":.14},
 "CB":  {"DEF":.50,"PHY":.35,"PAC":.10,"PAS":.05},
}
NUDGE = {"ST":{"fighting","fire"},"W":{"electric","flying"},"M":{"normal","flying"},"CAM":{"psychic"},"CM":{"normal","psychic"},
         "CDM":{"fighting","ground","poison"},"FB":{"water","flying"},"WB":{"water","flying"},"CB":{"rock","ground","steel"},"GK":{"rock","psychic","steel"}}
GKW = {"DIV":.25,"HAN":.20,"KIC":.05,"REF":.25,"SPD":.05,"POS":.20}
raw = []
for i,p in enumerate(data):
    pos = {g: sum(w*face[k][i] for k,w in ws.items()) for g,ws in POSW.items()}
    # GK needs size: blend keeper stats with reach/bulk
    pos["GK"] = sum(w*gkf[k][i] for k,w in GKW.items())*0.85 + 0.15*(66+12*(0.6*Z[H][i]+0.4*Z[LW][i]))
    for g in pos:
        if set(p["types"]) & NUDGE[g]: pos[g] += 1.5
    raw.append(pos)
# GK specialisation: natural GK only if keeper score beats best outfield by a margin
# keeper-ness: bulk + size, speed barely matters
keeper = [Z[D][i]+Z[SD][i]+0.7*Z[HP][i]+0.6*Z[H][i]+0.5*Z[LW][i]-0.8*Z[SP][i]-0.5*Z[SA][i]-(3 if data[i]["legendary"] else 0) for i in range(N)]
GK_N = 16
GK_LIST = {"geodude","graveler","golem","shellder","cloyster","slowpoke","slowbro","grimer","muk","jigglypuff","wigglytuff",
           "snorlax","lapras","chansey","kangaskhan","onix","omanyte","omastar","lickitung"}   # hand-curated keepers
gk_set = {i for i,p in enumerate(data) if p["name"] in GK_LIST}
OVERRIDE = {"mew":"CAM","mewtwo":"CAM","articuno":"CB","zapdos":"W","moltres":"ST","charizard":"ST","dragonite":"CB"}
# outfield primary = position where this Pokemon stands out most vs the field (spreads positions)
OUT = [g for g in POSW]
mu = {g: st.mean(r[g] for r in raw) for g in OUT}; sd = {g: st.pstdev([r[g] for r in raw]) for g in OUT}
PRIOR = {"ST":0,"W":.15,"M":.05,"CAM":.05,"CM":.15,"CDM":.1,"FB":.2,"WB":0,"CB":-.25}   # nudge toward a usable spread
prim = [ "GK" if i in gk_set else OVERRIDE.get(data[i]["name"]) or max(OUT, key=lambda g: (raw[i][g]-mu[g])/sd[g] + PRIOR[g]) for i in range(N)]
# soften pace: blend in overall power (base stat total) so legendaries / big finals rise
bstz = z([sum(p["stats"].values()) for p in data])
POWER = 0.35
best_raw = [(1-POWER)*raw[i][prim[i]] + POWER*(66+12*bstz[i]) for i in range(N)]
ovr = rankmap(best_raw)  # 40/35/25 bronze/silver/gold target
# keepers were capped in the high 70s while outfielders reach 97; lift them toward FUT's GK range
ovr = [min(95, o + 6) if i in gk_set else o for i, o in enumerate(ovr)]
legend = {i for i,p in enumerate(data) if p["legendary"]}
full_evo = set()
evolves = {p["from"] for p in data if p["from"]}
for i,p in enumerate(data):
    if p["name"] not in evolves: full_evo.add(i)
def side(i): return "L" if (data[i]["id"]*7) % 4 == 0 else "R"   # ~25% left-footed, deterministic
def label(g, i):
    s = side(i); return {"W":s+"W","M":s+"M","FB":s+"B","WB":s+"WB"}.get(g, g)
HEROES = {"onix":"Brock","starmie":"Misty","raichu":"Lt. Surge","vileplume":"Erika","weezing":"Koga","alakazam":"Sabrina",
          "arcanine":"Blaine","rhydon":"Giovanni","lapras":"Lorelei","machamp":"Bruno","gengar":"Agatha","dragonite":"Lance",
          "pidgeot":"Blue","pikachu":"Prof. Oak","eevee":"Prof. Oak"}
PLAYSTYLE = {"electric":"Rapid","flying":"Aerial","psychic":"Incisive Pass","fighting":"Power Shot","rock":"Bruiser","steel":"Bruiser",
             "water":"Press Proven","ghost":"Trickster","ice":"Intercept","fire":"Finesse Shot","grass":"Tiki Taka","poison":"Jockey",
             "ground":"Block","bug":"Quick Step","dragon":"Long Ball Pass","normal":"Relentless","fairy":"Whipped Pass"}
cards = []
for i,p in enumerate(data):
    r = raw[i]; isgk = i in gk_set
    primary = prim[i]
    off = ovr[i] - raw[i][primary]
    alts = [] if isgk else [g for g in sorted(r, key=lambda g:-r[g]) if g not in ("GK",primary) and r[primary]-r[g] <= 2.5][:2]
    tier = "bronze" if ovr[i] <= 64 else "silver" if ovr[i] <= 74 else "gold"
    rare = i in full_evo
    fs = {k: face[k][i] for k in FACE}
    sm = 5 if fs["DRI"]>=88 else 4 if fs["DRI"]>=80 else 3 if fs["DRI"]>=68 else 2 if fs["DRI"]>=55 else 1
    wf = max(2, min(5, 3 + (len(p["types"])>1) + (fs["PAS"]>=82) - (fs["PAS"]<52)))
    a, dd = p["stats"]["attack"]+p["stats"]["special-attack"], p["stats"]["defense"]+p["stats"]["special-defense"]
    wr = ("H/L" if a > dd*1.25 else "L/H" if dd > a*1.25 else "M/M")
    ps = [PLAYSTYLE[t] for t in p["types"]]
    c = {"id":p["id"],"name":p["name"],"types":p["types"],"habitat":p["habitat"],"club":club_of[p["name"]],
         "ovr":ovr[i],"pos":label(primary,i),"alt":[label(g,i) for g in alts],
         "posOvr": {label(g,i): round(r[g]+off) for g in r},
         "face": fs if not isgk else {k: gkf[k][i] for k in GKF}, "gk": isgk,
         "tier":tier,"rare":rare,"icon":i in legend,"sm":sm,"wf":wf,"wr":wr,"foot":"Left" if side(i)=="L" else "Right",
         "playstyles":ps,"plus": rare and tier=="gold",
         "height_m":p["height_m"],"weight_kg":p["weight_kg"],"base":p["stats"],"chain":p["chain"],"from":p["from"]}
    if i in legend: c["tier"]="icon"
    cards.append(c)
    if p["name"] in HEROES:
        h = json.loads(json.dumps(c)); h["version"]="inform"; h["coach"]=HEROES[p["name"]]
        h["ovr"] = min(99, c["ovr"]+10); h["face"] = {k:min(99,v+10) for k,v in c["face"].items()}; h["tier"]="inform"
        cards.append(h)
json.dump(cards, open(out,"w"))
base = [c for c in cards if "version" not in c]
from collections import Counter
print("tiers", Counter(c["tier"] for c in base)); print("positions", Counter(c["pos"] for c in base))
print("GKs", [c["name"] for c in base if c["gk"]])
print("top", [(c["name"],c["ovr"],c["pos"]) for c in sorted(base,key=lambda c:-c["ovr"])[:15]])
print("bottom", [(c["name"],c["ovr"],c["pos"]) for c in sorted(base,key=lambda c:c["ovr"])[:8]])
for n in ["pikachu","charizard","snorlax","gengar","magikarp","gyarados","mewtwo","machamp","jolteon","alakazam","dragonite","onix"]:
    c = next(c for c in base if c["name"]==n); print(n, c["ovr"], c["pos"], c["alt"], c["face"], c["sm"], c["wf"], c["wr"])
