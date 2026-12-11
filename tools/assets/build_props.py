"""Props: ASSET-004 ball, 005 bowl, 006 table, 007 stool, 008 stove+gas, 009 kettle, 010 slipper,
011 fence, 012 plant -> assets/models/prop-*.glb. Origin at the floor, metres, glTF +Y up."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
RESULTS = {}

def ball():
    reset(); b = Builder("prop-bong")
    b.prim("sphere", (0, 0, 0.07), (0.14, 0.14, 0.14), "cream", segs=12, rings=8,
           color_fn=lambda c, n: "ink" if abs(c.z - 0.07) < 0.012 else None)
    return finish_static(b, "prop-bong", (0, 0, 0.07), 0.6, size=(200, 200))

def bowl():
    reset(); b = Builder("prop-bat-an")
    def stripe(c, n):
        if abs(n.z) > 0.6: return "brick" if c.z < 0.02 else None
        k = int(((math.atan2(c.y, c.x) + math.pi) / (2 * math.pi)) * 12) % 2
        return "cream" if k else "brick"
    b.prim("cyl", (0, 0, 0.05), (0.2, 0.2, 0.10), "brick", segs=12, taper=1.4, color_fn=stripe)
    b.prim("cyl", (0, 0, 0.088), (0.26, 0.26, 0.02), "wood", segs=12)
    b.prim("cyl", (0, 0, 0.097), (0.285, 0.285, 0.012), "sun_cream", segs=12)  # lit rim
    b.prim("cyl", (0, 0, 0.101), (0.25, 0.25, 0.006), "wood", segs=12)
    return finish_static(b, "prop-bat-an", (0, 0, 0.05), 0.8, size=(240, 240))

def table():
    reset(); b = Builder("prop-ban-bep")
    box(b, (0, 0.72, 0), (1.2, 0.06, 0.7), "wood")
    for sx in (-1, 1):
        for sz in (-1, 1):
            box(b, (sx * 0.5, 0.345, sz * 0.25), (0.10, 0.69, 0.10), "wood_dark")
    box(b, (0, 0.2, -0.25), (0.9, 0.05, 0.05), "wood"); box(b, (0, 0.2, 0.25), (0.9, 0.05, 0.05), "wood")
    return finish_static(b, "prop-ban-bep", G(0, 0.4, 0), 2.4)

def stool():
    reset(); b = Builder("prop-ghe-dau")
    box(b, (0, 0.385, 0), (0.32, 0.03, 0.32), "wood")
    for sx in (-1, 1):
        for sz in (-1, 1):
            b.limb(G(sx * 0.15, 0.37, sz * 0.15), G(sx * 0.18, 0, sz * 0.18), 0.03, 0.025, "wood_dark", segs=4)
    return finish_static(b, "prop-ghe-dau", G(0, 0.2, 0), 1.1)

def stove():
    reset(); b = Builder("prop-bep-gas")
    box(b, (-0.2, 0.075, 0), (0.7, 0.15, 0.45), "steel")
    for sx in (-0.35, -0.05):
        b.prim("cyl", G(sx, 0.16, 0), (0.16, 0.16, 0.02), "dark", segs=8)
    for sx in (-0.35, -0.05):
        b.prim("cyl", G(sx, 0.175, 0), (0.07, 0.07, 0.02), "ink", segs=6)
    def st(c, n):
        if abs(n.z) > 0.6: return None
        return "cream" if int(((math.atan2(c.y + 0.0, c.x) + math.pi) / (2 * math.pi)) * 8) % 2 else "brick"
    b.prim("cyl", G(0.45, 0.175, 0), (0.30, 0.30, 0.35), "brick", segs=8, color_fn=lambda c, n: "cream" if (abs(n.z) < 0.6 and abs(c.z - 0.175) < 0.05) else None)
    b.prim("cyl", G(0.45, 0.37, 0), (0.1, 0.1, 0.04), "steel", segs=6)
    return finish_static(b, "prop-bep-gas", G(0.1, 0.17, 0), 1.6)

def kettle():
    reset(); b = Builder("prop-am-tich")
    b.prim("sphere", G(0, 0.09, 0), (0.18, 0.18, 0.15), "cream", segs=8, rings=6)
    b.prim("cyl", G(0, 0.185, 0), (0.07, 0.07, 0.03), "brown", segs=6)
    b.prim("sphere", G(0, 0.215, 0), (0.035, 0.035, 0.035), "brown", segs=4, rings=3)
    b.limb(G(0.07, 0.07, 0), G(0.15, 0.14, 0), 0.03, 0.015, "cream", segs=5)
    b.limb(G(-0.06, 0.16, 0), G(-0.12, 0.1, 0), 0.012, 0.012, "brown", segs=4)
    return finish_static(b, "prop-am-tich", G(0, 0.1, 0), 0.7, size=(220, 220))

def slipper():
    reset(); b = Builder("prop-dep-to-ong")
    b.prim("sphere", G(0, 0.015, 0), (0.26, 0.10, 0.03), "orange", segs=8, rings=4)
    box(b, (0.02, 0.04, 0), (0.07, 0.03, 0.10), "sun_shadow", rot=(0, 0, 0))
    box(b, (0.06, 0.035, 0.03), (0.1, 0.025, 0.02), "sun_shadow")
    box(b, (0.06, 0.035, -0.03), (0.1, 0.025, 0.02), "sun_shadow")
    return finish_static(b, "prop-dep-to-ong", G(0, 0.02, 0), 0.6, size=(220, 220))

def fence():
    reset(); b = Builder("prop-hang-rao")
    for x in (-0.45, 0.45):
        box(b, (x, 0.45, 0), (0.1, 0.9, 0.1), "wood_dark")
    box(b, (0, 0.3, 0.06), (1.0, 0.08, 0.03), "wood"); box(b, (0, 0.65, 0.06), (1.0, 0.08, 0.03), "wood")
    box(b, (0, 0.45, -0.06), (0.8, 0.07, 0.03), "wood")
    return finish_static(b, "prop-hang-rao", G(0, 0.45, 0), 2.2)

def plant():
    reset(); b = Builder("prop-chau-cay")
    b.prim("cyl", G(0, 0.15, 0), (0.25, 0.25, 0.3), "brick", segs=8, taper=1.4,
           color_fn=lambda c, n: "cream" if (abs(n.z) < 0.6 and abs(c.z - 0.13) < 0.03) else None)
    b.prim("cyl", G(0, 0.3, 0), (0.4, 0.4, 0.04), "brick", segs=8)
    b.prim("cyl", G(0, 0.325, 0), (0.33, 0.33, 0.02), "dark", segs=8)
    b.prim("box", G(0, 0.62, 0), (0.5, 0.5, 0.4), "grass2", rot=(0, 0, 25))
    b.prim("box", G(0.05, 0.75, 0.03), (0.32, 0.32, 0.28), "leaf", rot=(0, 0, 50))
    return finish_static(b, "prop-chau-cay", G(0, 0.4, 0), 1.9, size=(240, 240))

def build():
    for f in (ball, bowl, table, stool, stove, kettle, slipper, fence, plant):
        RESULTS[f.__name__] = f()
        print("PROP", f.__name__, RESULTS[f.__name__]["tris"], RESULTS[f.__name__]["size"])

if __name__ == "__main__":
    build(); finish(0)
