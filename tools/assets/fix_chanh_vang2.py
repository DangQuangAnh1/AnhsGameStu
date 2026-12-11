"""Story 007, second pass on char-boss-chanh-vang.glb (back it up first). The texture was one flat mustard yellow:
- yellow texels -> lemon #F5C518 (brightness variation kept),
- cream chest + belly (#FFF1CC) painted from the triangle position (head = +Y in Blender axes, legs thick),
- black nose at the muzzle tip.
Run: blender --background --factory-startup --python tools/assets/fix_chanh_vang2.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fix_bosses import *


def paint_tri(px, uv, me, p, col, rng, Wd, Hd):
    us = np.array([[uv[l].uv[0] * Wd, uv[l].uv[1] * Hd] for l in p.loop_indices])
    x0, x1 = max(0, int(us[:, 0].min()) - 1), min(Wd, int(us[:, 0].max()) + 2)
    y0, y1 = max(0, int(us[:, 1].min()) - 1), min(Hd, int(us[:, 1].max()) + 2)
    if x1 > x0 and y1 > y0:
        px[y0:y1, x0:x1, :3] = np.clip(col * (1 + rng.uniform(-0.03, 0.03)), 0, 1)


def main():
    obj, me, img = load("char-boss-chanh-vang")
    px = get_px(img); Wd, Hd = img.size
    lin = px[..., :3]
    h, s, v = rgb2hsv(lin)
    yel = smooth(0.30, 0.55, s)[..., None]
    target = np.array([0xF5, 0xC5, 0x18], dtype=np.float32) / 255.0   # stored values are sRGB-encoded bytes
    shade = np.clip(0.80 + 0.35 * (v - np.median(v)), 0.7, 1.12)[..., None]
    px[..., :3] = lin * (1 - yel) + np.clip(target * shade, 0, 1) * yel
    zs = [q.co.z for q in me.vertices]; ys = [q.co.y for q in me.vertices]; xs = [q.co.x for q in me.vertices]
    z0, z1, y0, y1, x0, x1 = min(zs), max(zs), min(ys), max(ys), min(xs), max(xs)
    H, L, Wx = z1 - z0, y1 - y0, x1 - x0
    cx = (x0 + x1) / 2
    uv = me.uv_layers.active.data
    cream = np.array([1.0, 0.945, 0.80]); rng = np.random.default_rng(5)
    n = 0
    for p in me.polygons:
        c = p.center; ty = (c.y - y0) / L; tz = (c.z - z0) / H; dx = abs(c.x - cx) / Wx
        belly = p.normal.z < -0.15 and 0.15 < tz < 0.62 and 0.18 < ty < 0.78 and dx < 0.22
        chest = ty > 0.52 and 0.22 < tz < 0.72 and p.normal.y > 0.2 and dx < 0.20
        throat = ty > 0.6 and 0.45 < tz < 0.62 and p.normal.y > 0.35 and p.normal.z < 0.4 and dx < 0.07
        nose = c.y > y1 - 0.012 * L and 0.55 < tz < 0.85 and p.normal.y > 0.5 and dx < 0.05
        if nose:
            paint_tri(px, uv, me, p, np.array([0.02, 0.02, 0.02]), rng, Wd, Hd); n += 1
        elif belly or chest or throat:
            paint_tri(px, uv, me, p, cream, rng, Wd, Hd); n += 1
    print("PAINT tris", n)
    put_px(img, px)
    export_glb(os.path.join(MODELS, "char-boss-chanh-vang.glb"), animated=False)


main()
sys.stdout.flush()
finish(0)
