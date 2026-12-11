"""Shared geometry helpers for the story-005 expanded environments and furniture props.

All coordinates are glTF space (metres, +Y up, -Z = model front). `Xf` places a local-space
object in the world with a yaw (same convention as three.js rotation.y and data `yawDeg`).
Furniture functions build around a local origin on the floor with the FRONT toward -Z, so the
same function makes a standalone prop (Xf at the origin) or a baked part of a shell.
Palette: only names from common.PAL (shared 32 colours); one Builder = one material.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *


class Xf:
    """Local -> world transform: translate (x, y, z) after a rotation of `yaw` degrees about +Y."""

    def __init__(self, x=0.0, y=0.0, z=0.0, yaw=0.0):
        self.x, self.y, self.z, self.yaw = x, y, z, yaw
        a = math.radians(yaw)
        self.c, self.s = math.cos(a), math.sin(a)

    def p(self, c):
        return (self.x + c[0] * self.c + c[2] * self.s, self.y + c[1], self.z - c[0] * self.s + c[2] * self.c)

    def d(self, v):
        return (v[0] * self.c + v[2] * self.s, v[1], -v[0] * self.s + v[2] * self.c)


ID = Xf()


def fbox(b, t, c, s, color, ry=0.0):
    return box(b, t.p(c), s, color, rot=(0, 0, t.yaw + ry))


def fcyl(b, t, c, d, h, color, segs=8, taper=1.0):
    return b.prim("cyl", G(*t.p(c)), (d, d, h), color, segs=segs, taper=taper)


def fsph(b, t, c, d, color, segs=8, rings=5, dy=None):
    return b.prim("sphere", G(*t.p(c)), (d, d, dy or d), color, segs=segs, rings=rings)


def fquad(b, t, pts, color, toward):
    return vquad(b, [t.p(p) for p in pts], color, t.d(toward))


def flat(b, x0, x1, z0, z1, y, color):
    return vquad(b, [(x0, y, z0), (x0, y, z1), (x1, y, z1), (x1, y, z0)], color, (0, 1, 0))


# ------------------------------------------------------------------ walls / openings
def wall(b, axis, fixed, t0, t1, h, th, color, openings=(), band=None):
    """Wall along `axis` ('x': runs along x at z=fixed; 'z': runs along z at x=fixed).
    openings: (a, c, y0, y1) cut-outs along the wall."""
    segs, cur = [], t0
    for a, c, ya, yb in sorted(openings):
        if a > cur:
            segs.append((cur, a, 0.0, h))
        if ya > 0:
            segs.append((a, c, 0.0, ya))
        if yb < h:
            segs.append((a, c, yb, h))
        cur = c
    if cur < t1:
        segs.append((cur, t1, 0.0, h))
    for ta, tb, ya, yb in segs:
        pieces = [(ya, yb, color)]
        if band:  # (colour A, colour B, band height): alternating horizontal tile courses
            ca, cb, hb = band
            pieces, y = [], ya
            while y < yb - 1e-6:
                k = int(y / hb + 1e-6)
                y2 = min(yb, (k + 1) * hb)
                pieces.append((y, y2, ca if k % 2 == 0 else cb))
                y = y2
        for y0, y1, col in pieces:
            tc, yc = (ta + tb) / 2, (y0 + y1) / 2
            if axis == "x":
                box(b, (tc, yc, fixed), (tb - ta, y1 - y0, th), col)
            else:
                box(b, (fixed, yc, tc), (th, y1 - y0, tb - ta), col)


def _wb(b, axis, fixed, tc, y, wt, hy, dn, color):
    if axis == "x":
        box(b, (tc, y, fixed), (wt, hy, dn), color)
    else:
        box(b, (fixed, y, tc), (dn, hy, wt), color)


def window(b, axis, fixed, a, c, ya, yb, glass, frame, th=0.1, bars=True):
    """Glass (both faces) + frame + sill + cross bars in a wall opening."""
    P = (lambda tc, y: (tc, y, fixed)) if axis == "x" else (lambda tc, y: (fixed, y, tc))
    n = (0, 0, 1) if axis == "x" else (1, 0, 0)
    pts = [P(a, ya), P(a, yb), P(c, yb), P(c, ya)]
    vquad(b, pts, glass, n)
    vquad(b, pts, glass, (-n[0], 0, -n[2]))
    dn = th + 0.06
    mid, w, hh, ym = (a + c) / 2, c - a, yb - ya, (ya + yb) / 2
    _wb(b, axis, fixed, mid, yb, w + 0.12, 0.08, dn, frame)
    _wb(b, axis, fixed, mid, ya, w + 0.24, 0.07, dn + 0.12, frame)
    _wb(b, axis, fixed, a, ym, 0.07, hh, dn, frame)
    _wb(b, axis, fixed, c, ym, 0.07, hh, dn, frame)
    if bars:
        _wb(b, axis, fixed, mid, ym, 0.04, hh, th * 0.5, frame)
        _wb(b, axis, fixed, mid, ym, w, 0.04, th * 0.5, frame)


def doorway_frame(b, axis, fixed, a, c, h, color, th=0.1):
    dn = th + 0.04
    _wb(b, axis, fixed, a, h / 2, 0.08, h, dn, color)
    _wb(b, axis, fixed, c, h / 2, 0.08, h, dn, color)
    _wb(b, axis, fixed, (a + c) / 2, h, c - a + 0.16, 0.08, dn, color)


def fence_run(b, x0, z0, x1, z1, post=1.0, h=0.9, c_post="wood_dark", c_rail="wood"):
    """Axis-aligned fence: posts every `post` m, two rails and one picket per bay."""
    L = abs(x1 - x0) + abs(z1 - z0)
    n = max(1, int(round(L / post)))
    dx, dz = (x1 - x0) / n, (z1 - z0) / n
    for i in range(n + 1):
        box(b, (x0 + dx * i, h / 2, z0 + dz * i), (0.1, h, 0.1), c_post)
    along_x = abs(dx) > abs(dz)
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    for y in (0.3, 0.65):
        box(b, (cx, y, cz), (L, 0.07, 0.035) if along_x else (0.035, 0.07, L), c_rail)
    for i in range(n):
        mx, mz = x0 + dx * (i + 0.5), z0 + dz * (i + 0.5)
        box(b, (mx, 0.42, mz), (0.06, 0.7, 0.03) if along_x else (0.03, 0.7, 0.06), c_rail)


def gable(b, t, w, depth, y0, rise, c_slope, c_end, o=0.25):
    """Gable roof over a body that spans local z in [-depth, 0], ridge along local x."""
    zc, hd = -depth / 2, depth / 2
    for s in (1, -1):
        fquad(b, t, [(-w / 2 - o, y0, zc + s * (hd + o)), (w / 2 + o, y0, zc + s * (hd + o)),
                     (w / 2 + o, y0 + rise, zc), (-w / 2 - o, y0 + rise, zc)], c_slope, (0, 1, s))
    for s in (1, -1):
        fquad(b, t, [(s * w / 2, y0, zc + hd), (s * w / 2, y0, zc - hd), (s * w / 2, y0 + rise, zc)], c_end, (s, 0, 0))
    fquad(b, t, [(-w / 2 - o, y0, zc + hd + o), (w / 2 + o, y0, zc + hd + o), (w / 2 + o, y0, zc - hd - o),
                 (-w / 2 - o, y0, zc - hd - o)], "beige", (0, -1, 0))
    fbox(b, t, (0, y0 + rise, zc), (w + 2 * o, 0.1, 0.16), c_end)


# ------------------------------------------------------------------ outdoor pieces
def tree(b, t):
    fcyl(b, t, (0, 1.1, 0), 0.3, 2.2, "brown", segs=6, taper=0.7)
    fsph(b, t, (0, 3.0, 0), 2.4, "grass2", segs=7, rings=4, dy=2.0)
    fsph(b, t, (0.55, 3.6, 0.15), 1.5, "leaf", segs=6, rings=4)
    fsph(b, t, (-0.6, 2.7, 0.3), 1.4, "grass", segs=6, rings=4)


def lamp_post(b, t):
    fcyl(b, t, (0, 0.15, 0), 0.36, 0.3, "dark", segs=6, taper=0.7)
    fcyl(b, t, (0, 1.9, 0), 0.12, 3.6, "dark", segs=6)
    fbox(b, t, (0, 3.75, 0), (0.42, 0.34, 0.42), "sun_cream")
    fbox(b, t, (0, 3.98, 0), (0.56, 0.1, 0.56), "dark")


def bench(b, t):
    for z in (-0.1, 0.0, 0.1):
        fbox(b, t, (0, 0.46, z), (1.6, 0.04, 0.12), "wood")
    for y in (0.62, 0.78):
        fbox(b, t, (0, y, 0.24), (1.6, 0.1, 0.03), "wood")
    for sx in (-0.7, 0.7):
        fbox(b, t, (sx, 0.23, 0.0), (0.08, 0.46, 0.4), "dark")
        fbox(b, t, (sx, 0.55, 0.24), (0.08, 0.7, 0.05), "dark")


def bush(b, t, d=0.9, color="grass2"):
    fsph(b, t, (0, d * 0.4, 0), d, color, segs=6, rings=4, dy=d * 0.8)


# ------------------------------------------------------------------ furniture (front = -Z)
def furn_fridge(b, t):
    fbox(b, t, (0, 0.85, 0), (0.7, 1.7, 0.7), "white")
    fbox(b, t, (0, 0.05, -0.0), (0.72, 0.1, 0.72), "dark")
    fbox(b, t, (0, 1.2, -0.355), (0.68, 0.025, 0.02), "steel")
    fbox(b, t, (0.28, 1.45, -0.375), (0.03, 0.26, 0.05), "steel")
    fbox(b, t, (0.28, 0.9, -0.375), (0.03, 0.5, 0.05), "steel")
    fbox(b, t, (-0.15, 1.5, -0.36), (0.12, 0.1, 0.02), "orange")
    fbox(b, t, (-0.1, 1.38, -0.36), (0.1, 0.12, 0.02), "mint")


def furn_dining_table(b, t):
    fbox(b, t, (0, 0.74, 0), (1.6, 0.06, 0.9), "wood")
    fbox(b, t, (0, 0.775, 0), (0.45, 0.012, 0.92), "brick")
    for sx in (-1, 1):
        for sz in (-1, 1):
            fbox(b, t, (sx * 0.7, 0.36, sz * 0.38), (0.09, 0.72, 0.09), "wood_dark")
    fbox(b, t, (0, 0.62, -0.38), (1.4, 0.08, 0.04), "wood_dark")
    fbox(b, t, (0, 0.62, 0.38), (1.4, 0.08, 0.04), "wood_dark")
    fcyl(b, t, (0, 0.86, 0), 0.12, 0.18, "sun", segs=6, taper=0.8)
    fsph(b, t, (0, 1.0, 0), 0.22, "leaf", segs=6, rings=4)


def furn_chair(b, t):
    fbox(b, t, (0, 0.44, 0), (0.42, 0.04, 0.42), "wood")
    for sx in (-1, 1):
        for sz in (-1, 1):
            fbox(b, t, (sx * 0.18, 0.21, sz * 0.18), (0.04, 0.42, 0.04), "wood_dark")
    fbox(b, t, (0, 0.74, 0.2), (0.42, 0.04, 0.04), "wood")
    for sx in (-0.19, 0.19):
        fbox(b, t, (sx, 0.72, 0.2), (0.04, 0.56, 0.04), "wood_dark")
    fbox(b, t, (0, 0.62, 0.2), (0.34, 0.12, 0.03), "wood")
    fbox(b, t, (0, 0.475, 0), (0.36, 0.03, 0.36), "brick")


def furn_shelf(b, t):
    for sx in (-0.48, 0.48):
        fbox(b, t, (sx, 0.9, 0), (0.04, 1.8, 0.35), "wood_dark")
    fbox(b, t, (0, 0.9, 0.16), (1.0, 1.8, 0.03), "wood")
    cols = ["brick", "navy", "sun", "mint2", "orange", "maroon", "cream"]
    for k, y in enumerate((0.03, 0.46, 0.9, 1.34, 1.78)):
        fbox(b, t, (0, y, 0), (1.0, 0.04, 0.35), "wood_dark")
        if k < 4:
            x = -0.4
            for i in range(6):
                w = 0.07 + 0.02 * ((i + k) % 3)
                h = 0.28 + 0.05 * ((i * 2 + k) % 3)
                fbox(b, t, (x + w / 2, y + 0.02 + h / 2, -0.02), (w, h, 0.22), cols[(i + k * 2) % len(cols)])
                x += w + 0.015
                if x > 0.38:
                    break


def furn_floor_lamp(b, t):
    fcyl(b, t, (0, 0.02, 0), 0.3, 0.04, "dark", segs=8)
    fcyl(b, t, (0, 0.8, 0), 0.04, 1.6, "dark", segs=6)
    fcyl(b, t, (0, 1.65, 0), 0.4, 0.3, "sun_cream", segs=8, taper=0.7)


def furn_sofa(b, t, main="maroon", cushion="brick"):
    fbox(b, t, (0, 0.22, 0), (2.1, 0.34, 0.9), main)
    for sx in (-1, 1):
        fbox(b, t, (sx * 1.0, 0.38, 0), (0.2, 0.62, 0.9), main)
    fbox(b, t, (0, 0.66, 0.36), (2.1, 0.7, 0.18), main)
    for sx in (-0.5, 0.5):
        fbox(b, t, (sx, 0.5, -0.05), (0.98, 0.14, 0.7), cushion)
        fbox(b, t, (sx, 0.66, 0.25), (0.92, 0.5, 0.14), cushion)
    fbox(b, t, (-0.7, 0.66, -0.02), (0.3, 0.3, 0.1), "sun", ry=20)
    for sx in (-0.95, 0.95):
        for sz in (-0.4, 0.4):
            fbox(b, t, (sx, 0.02, sz), (0.1, 0.04, 0.1), "dark")


def furn_coffee_table(b, t):
    fbox(b, t, (0, 0.38, 0), (1.1, 0.05, 0.6), "wood_dark")
    fbox(b, t, (0, 0.14, 0), (0.95, 0.03, 0.5), "wood")
    for sx in (-1, 1):
        for sz in (-1, 1):
            fbox(b, t, (sx * 0.5, 0.18, sz * 0.25), (0.06, 0.36, 0.06), "wood_dark")
    fbox(b, t, (-0.25, 0.425, 0.05), (0.3, 0.04, 0.22), "navy")
    fcyl(b, t, (0.25, 0.45, -0.05), 0.09, 0.09, "cream", segs=6)


def furn_tv_stand(b, t):
    fbox(b, t, (0, 0.25, 0), (1.7, 0.5, 0.45), "wood_dark")
    for sx in (-0.4, 0.4):
        fbox(b, t, (sx, 0.25, -0.23), (0.7, 0.36, 0.02), "wood")
    fbox(b, t, (0, 0.56, 0), (0.34, 0.1, 0.16), "dark")
    fbox(b, t, (0, 0.98, 0), (1.3, 0.76, 0.06), "ink")
    fbox(b, t, (0, 0.98, -0.036), (1.2, 0.66, 0.02), "navy2")
    fbox(b, t, (0.3, 1.1, -0.048), (0.3, 0.2, 0.01), "navy")
    fbox(b, t, (0.55, 0.64, -0.036), (0.03, 0.02, 0.01), "sun")


def furn_rug(b, t):
    fbox(b, t, (0, 0.01, 0), (3.0, 0.02, 2.0), "maroon")
    fbox(b, t, (0, 0.014, 0), (2.6, 0.02, 1.6), "brick")
    fbox(b, t, (0, 0.018, 0), (2.2, 0.02, 1.2), "maroon")
    fbox(b, t, (0, 0.022, 0), (0.8, 0.02, 0.5), "sun_shadow", ry=0)


def furn_cabinet(b, t):
    fbox(b, t, (0, 0.9, 0), (1.0, 1.8, 0.45), "wood_dark")
    for sx in (-0.25, 0.25):
        fbox(b, t, (sx, 0.55, -0.23), (0.44, 0.9, 0.02), "wood")
        fbox(b, t, (sx, 1.45, -0.23), (0.44, 0.5, 0.02), "wood")
    fbox(b, t, (-0.06, 0.9, -0.25), (0.03, 0.14, 0.03), "sun")
    fbox(b, t, (0.06, 0.9, -0.25), (0.03, 0.14, 0.03), "sun")
    fbox(b, t, (0, 1.82, 0), (1.06, 0.04, 0.5), "wood")


# ------------------------------------------------------------------ preview / export
def finish_env(b, name, center, dist, eyes, iso_views, size=(560, 440), lens=35):
    """Build, export and render previews. center is glTF space; eyes = [(name, pos, target)] glTF space."""
    b.build()
    info = export_glb(os.path.join(MODELS, name + ".glb"), animated=False)
    c = Vector(G(*center))
    shots = []
    for n, az, el in iso_views:
        a, e = math.radians(az), math.radians(el)
        shots.append((n, c + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist, c, lens))
    for n, pos, tgt in eyes:
        shots.append((n, G(*pos), G(*tgt), 24))
    render_shots(os.path.join(EVIDENCE, name), shots, size=size)
    return info


def merge_scene(filename, new):
    """Write data/scenes/<file>: existing keys (look, npc) are kept, `reuse` is dropped, new keys win."""
    path = os.path.join(SCENES, filename)
    old = {}
    if os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            old = json.load(f)
    old.pop("reuse", None)
    old.update(new)
    write_json(path, old)
