import sys, os, urllib.request, concurrent.futures as cf, json
root = sys.argv[1]
B = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon"
SETS = {
 "rby":            (B+"/versions/generation-i/red-blue/transparent/{i}.png", "png"),
 "yellow":         (B+"/versions/generation-i/yellow/transparent/{i}.png", "png"),
 "pixel":          (B+"/{i}.png", "png"),
 "pixel-shiny":    (B+"/shiny/{i}.png", "png"),
 "artwork":        (B+"/other/official-artwork/{i}.png", "png"),
 "artwork-shiny":  (B+"/other/official-artwork/shiny/{i}.png", "png"),
 "home":           (B+"/other/home/{i}.png", "png"),
 "home-shiny":     (B+"/other/home/shiny/{i}.png", "png"),
 "animated":       (B+"/other/showdown/{i}.gif", "gif"),
 "animated-shiny": (B+"/other/showdown/shiny/{i}.gif", "gif"),
 "pmd-portrait":   ("https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master/portrait/{p}/Normal.png", "png"),
}
def job(args):
    name, i = args
    url, ext = SETS[name]
    u = url.format(i=i, p=f"{i:04d}")
    d = os.path.join(root, name); os.makedirs(d, exist_ok=True)
    f = os.path.join(d, f"{i:03d}.{ext}")
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent":"pokefut"}), timeout=30) as r:
            b = r.read()
        sig = b[:4]
        ok = sig.startswith(b"\x89PNG") or sig.startswith(b"GIF8")
        if not ok: return (name, i, "not-image")
        open(f, "wb").write(b); return (name, i, len(b))
    except Exception as e:
        return (name, i, f"ERR {e}")
jobs = [(n, i) for n in SETS for i in range(1, 152)]
with cf.ThreadPoolExecutor(16) as ex: res = list(ex.map(job, jobs))
summ = {}
for n, i, r in res:
    s = summ.setdefault(n, {"ok":0, "bytes":0, "fail":[]})
    if isinstance(r, int): s["ok"] += 1; s["bytes"] += r
    else: s["fail"].append((i, r))
for n, s in summ.items():
    print(f"{n:15s} {s['ok']:3d}/151  {s['bytes']/1e6:6.1f} MB  fails={s['fail'][:5]}")
