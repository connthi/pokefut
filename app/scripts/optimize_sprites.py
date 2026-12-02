"""Build the deployable sprite folder: copy small pixel sets, convert big sets to resized WebP."""
import os, shutil, sys
from PIL import Image, features
src, dst = sys.argv[1], sys.argv[2]
assert features.check("webp"), "Pillow lacks WebP"
if os.path.islink(dst): os.unlink(dst)
os.makedirs(dst, exist_ok=True)
COPY = ["pixel", "pixel-shiny", "rby"]
WEBP = ["artwork", "artwork-shiny", "home", "home-shiny"]
ANIM = ["animated", "animated-shiny"]
def size(d): return sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d))
for s in COPY:
    shutil.copytree(os.path.join(src, s), os.path.join(dst, s), dirs_exist_ok=True)
for s in WEBP:
    o = os.path.join(dst, s); os.makedirs(o, exist_ok=True)
    for f in sorted(os.listdir(os.path.join(src, s))):
        im = Image.open(os.path.join(src, s, f)).convert("RGBA")
        im.thumbnail((320, 320), Image.LANCZOS)
        im.save(os.path.join(o, f.replace(".png", ".webp")), "WEBP", quality=82, method=6)
for s in ANIM:
    o = os.path.join(dst, s); os.makedirs(o, exist_ok=True)
    for f in sorted(os.listdir(os.path.join(src, s))):
        p = os.path.join(src, s, f)
        im = Image.open(p)
        out = os.path.join(o, f.replace(".gif", ".webp"))
        im.save(out, "WEBP", save_all=True, lossless=True, method=6)
        if os.path.getsize(out) >= os.path.getsize(p):  # keep GIF where it's already smaller
            os.remove(out); shutil.copy(p, os.path.join(o, f))
for s in COPY + WEBP + ANIM:
    d = os.path.join(dst, s); exts = {f.rsplit(".", 1)[1] for f in os.listdir(d)}
    print(f"{s:15s} {len(os.listdir(d)):4d} files {size(d)/1e6:6.1f} MB  (was {size(os.path.join(src, s))/1e6:5.1f} MB) {sorted(exts)}")

# record which animated sprites stayed GIF so the app requests the right extension
import json
gifs = [f"{s}/{f[:-4]}" for s in ANIM for f in sorted(os.listdir(os.path.join(dst, s))) if f.endswith(".gif")]
json.dump(gifs, open(os.path.join(os.path.dirname(dst.rstrip("/")), "..", "src", "data", "anim-gif.json"), "w"))
print(len(gifs), "animated sprites kept as GIF")
