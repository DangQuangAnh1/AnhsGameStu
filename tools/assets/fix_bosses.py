"""Story 007 fix for the boss dogs (assets/models/char-boss-*.glb). Edits the existing meshes in place:
- chanh-vang: neon yellow-green texture -> warm lemon yellow (hue/sat/value remap, cream chest kept), body 1.4x wider,
  thicker legs, shorter + thicker tail (was a thorn).
- banh-bao: longer + thicker legs (were tiny, under the body), the streaky top of the back repainted with the body cream.
Back up the .glb first. Run: blender --background --factory-startup --python tools/assets/fix_bosses.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import numpy as np


def load(name):
    reset()
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, name + ".glb"))
    obj = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    mw = obj.matrix_world.copy(); obj.parent = None; obj.matrix_world = mw
    bpy.ops.object.select_all(action="DESELECT"); obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = obj.data
    img = next(n.image for n in me.materials[0].node_tree.nodes if n.type == "TEX_IMAGE")
    return obj, me, img


def get_px(img):
    W, H = img.size
    px = np.empty(W * H * 4, dtype=np.float32); img.pixels.foreach_get(px)
    return px.reshape(H, W, 4)


def put_px(img, px):
    img.pixels.foreach_set(px.reshape(-1)); img.update(); img.pack()


def to_srgb(c):
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(np.maximum(c, 0), 1 / 2.4) - 0.055)


def to_lin(c):
    return np.where(c <= 0.04045, c / 12.92, np.power((c + 0.055) / 1.055, 2.4))


def rgb2hsv(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx, mn = rgb.max(-1), rgb.min(-1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rc = m & (mx == r); gc = m & (mx == g) & ~rc; bc = m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / d[rc]) % 6; h[gc] = (b - r)[gc] / d[gc] + 2; h[bc] = (r - g)[bc] / d[bc] + 4
    return h / 6, np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0), mx


def hsv2rgb(h, s, v):
    i = np.floor(h * 6).astype(int) % 6; f = h * 6 - np.floor(h * 6)
    p, q, t = v * (1 - s), v * (1 - f * s), v * (1 - (1 - f) * s)
    r = np.choose(i, [v, q, p, p, t, v]); g = np.choose(i, [t, v, v, q, p, p]); b = np.choose(i, [p, p, t, v, v, q])
    return np.stack([r, g, b], -1)


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)


def thicken_legs(me, zmax_full, zmax_fade, k, ymid=None):
    """Push every vertex of the four leg columns away from its leg centre in x,y (k = factor at the foot)."""
    vs = me.vertices
    zs = [v.co.z for v in vs]; z0, z1 = min(zs), max(zs); H = z1 - z0
    leg = [v for v in vs if v.co.z < z0 + zmax_fade * H]
    cx = sum(v.co.x for v in vs) / len(vs)
    cy = (min(v.co.y for v in vs) + max(v.co.y for v in vs)) / 2 if ymid is None else ymid
    groups = {}
    for v in leg:
        groups.setdefault((v.co.x > cx, v.co.y > cy), []).append(v)
    for g in groups.values():
        lowv = [v for v in g if v.co.z < z0 + zmax_full * H] or g
        mx = sum(v.co.x for v in lowv) / len(lowv); my = sum(v.co.y for v in lowv) / len(lowv)
        for v in g:
            w = 1 - smooth(zmax_full * H, zmax_fade * H, v.co.z - z0)
            f = 1 + (k - 1) * w
            v.co.x = mx + (v.co.x - mx) * f; v.co.y = my + (v.co.y - my) * f


def ground(me):
    zs = [v.co.z for v in me.vertices]; xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]
    off = Vector(((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, min(zs)))
    for v in me.vertices:
        v.co -= off
    me.update()


def chanh_vang():
    obj, me, img = load("char-boss-chanh-vang")
    # 1. colour: yellow-green neon -> warm lemon (#F2C230 ~ hue 0.12), cream chest kept
    px = get_px(img); rgb = px[..., :3]  # byte images: bpy returns the stored (sRGB-encoded) values
    h, s, v = rgb2hsv(rgb)
    yel = smooth(0.30, 0.50, s)  # 0 = cream/white, 1 = saturated yellow
    nh = h + (0.125 - h) * yel * (np.abs(h - 0.17) < 0.12)
    ns = s * (1 - yel) + (0.80 * yel * np.clip(0.55 + v, 0, 1)) + s * 0.0
    ns = np.where(yel > 0, np.minimum(ns, 0.80), np.minimum(s, 0.22))
    nv = np.where(yel > 0, 0.80 + 0.2 * np.clip(v, 0, 1), np.minimum(v + 0.1, 0.97))
    out = np.clip(hsv2rgb(nh % 1, ns, nv), 0, 1)
    cream = np.array([0.96, 0.88, 0.70])
    low = (s < 0.30)[..., None]  # pale areas -> warm cream
    out = np.where(low, np.clip(out * 0.6 + cream * 0.4 * (out.mean(-1, keepdims=True) > 0.55), 0, 1), out)
    px[..., :3] = out; put_px(img, px)
    # 2. shape: wider body, thicker legs, short thick tail
    zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs); H = z1 - z0
    ys = [v.co.y for v in me.vertices]; y0, y1 = min(ys), max(ys); L = y1 - y0
    cx = sum(v.co.x for v in me.vertices) / len(me.vertices)
    for v in me.vertices:
        v.co.x = cx + (v.co.x - cx) * 1.4
    ytail = y0 + 0.22 * L
    tail = [v for v in me.vertices if v.co.y < ytail and v.co.z > z0 + 0.45 * H]
    if tail:
        tcx = sum(v.co.x for v in tail) / len(tail)
        for v in tail:
            w = smooth(0.0, 1.0, (ytail - v.co.y) / (0.22 * L))
            v.co.y = ytail + (v.co.y - ytail) * (1 - 0.45 * w)  # shorten
            tz = z0 + 0.45 * H
            v.co.x = tcx + (v.co.x - tcx) * (1 + 1.2 * w)
            v.co.z = tz + (v.co.z - tz) * (1 + 0.9 * w * 0.0) 
    thicken_legs(me, 0.18, 0.42, 1.45)
    ground(me); me.update()
    for p in me.polygons:
        p.use_smooth = True
    export_glb(os.path.join(MODELS, "char-boss-chanh-vang.glb"), animated=False)


def banh_bao():
    obj, me, img = load("char-boss-banh-bao")
    zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs); H = z1 - z0
    # 1. repaint the top of the back (streaks) with the cream of the sides/back, before moving vertices
    px = get_px(img); Wd, Hd = img.size
    uv = me.uv_layers.active.data
    side = []
    for p in me.polygons:
        if abs(p.normal.z) < 0.5 and p.center.z > z0 + 0.35 * H:
            l = p.loop_indices[0]
            side.append(px[min(Hd - 1, int(uv[l].uv[1] * Hd)), min(Wd - 1, int(uv[l].uv[0] * Wd)), :3])
    base = np.median(np.array(side), axis=0)
    rng = np.random.default_rng(3)
    for p in me.polygons:
        if p.normal.z > 0.55 and p.center.y < (min(v.co.y for v in me.vertices) + max(v.co.y for v in me.vertices)) / 2 + 0.02:
            pass
        if p.normal.z > 0.55 and p.center.z > z0 + 0.6 * H:
            us = np.array([[uv[l].uv[0] * Wd, uv[l].uv[1] * Hd] for l in p.loop_indices])
            x0, x1 = int(us[:, 0].min()) - 1, int(us[:, 0].max()) + 2; y0_, y1_ = int(us[:, 1].min()) - 1, int(us[:, 1].max()) + 2
            x0, y0_ = max(0, x0), max(0, y0_); x1, y1_ = min(Wd, x1), min(Hd, y1_)
            if x1 > x0 and y1_ > y0_:
                px[y0_:y1_, x0:x1, :3] = np.clip(base * (1 + rng.uniform(-0.03, 0.03)), 0, 1)
    put_px(img, px)
    # 2. longer legs: stretch the lowest 20 % of the height to 32 %, then thicken the legs
    cut = z0 + 0.20 * H; grow = 0.12 * H
    for v in me.vertices:
        z = v.co.z - z0
        v.co.z = z0 + (z * (0.32 / 0.20) if v.co.z < cut else (0.32 * H + (z - 0.20 * H) * (0.80 * H - 0.0) / (0.80 * H)))
    thicken_legs(me, 0.15, 0.40, 1.5)
    # keep the real size: height back to ~0.50 m
    zs = [v.co.z for v in me.vertices]; k = 0.50 / (max(zs) - min(zs))
    for v in me.vertices:
        v.co.z *= k
    ground(me); me.update()
    export_glb(os.path.join(MODELS, "char-boss-banh-bao.glb"), animated=False)


if __name__ == "__main__":
    only = [a.split("=")[1] for a in sys.argv if a.startswith("only=")]
    only = only[0].split(",") if only else ["chanh", "banh"]
    if "chanh" in only: chanh_vang()
    if "banh" in only: banh_bao()
    finish(0)
