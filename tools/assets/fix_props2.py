"""Story 007, second model pass (props). Run (back up assets/models/*.glb first):
  blender --background --factory-startup --python tools/assets/fix_props2.py -- [only=chau-cay,binh-gas,ghe,binh-hoa,bep,lich]
- prop-chau-cay: rebuilt procedurally; stems join the pot, leaf clumps sit on the stems (was a floating box).
- prop-binh-gas: rebuilt procedurally as a bright blue LPG cylinder (the img-to-3d scan had a broken base).
- prop-lich: rebuilt, red header + white page + 7x5 day-number cells (both faces).
- prop-ghe-nhua-do / -xanh, prop-binh-hoa, prop-bep-ga-doi: vertex colours re-tinted in place (shading kept).
All: real size kept, origin on the floor, one material, tris far below 5000."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import common
common.PAL.update({
    "gas_blue": "1E6EE0", "gas_blue2": "1857B8", "red_valve": "D93A2B", "paper": "FBF7EC",
    "cal_red": "C8372D", "cal_ink": "3A3A44", "cal_gold": "E8B84A",
})
from kit import *


def plant():
    reset(); b = Builder("prop-chau-cay")
    b.prim("cyl", G(0, 0.15, 0), (0.25, 0.25, 0.3), "brick", segs=10, taper=1.4,
           color_fn=lambda c, n: "cream" if (abs(n.z) < 0.6 and abs(c.z - 0.13) < 0.03) else None)
    b.prim("cyl", G(0, 0.3, 0), (0.4, 0.4, 0.04), "brick", segs=10)
    b.prim("cyl", G(0, 0.325, 0), (0.33, 0.33, 0.02), "dark", segs=10)
    # stems start inside the soil and end inside the leaf clumps -> one connected plant
    stems = [((0, 0.32, 0), (0, 0.62, 0)), ((0, 0.4, 0), (0.17, 0.66, 0.08)), ((0, 0.4, 0), (-0.17, 0.62, -0.08)),
             ((0, 0.4, 0), (0.06, 0.58, -0.2)), ((0, 0.4, 0), (-0.08, 0.56, 0.2)), ((0, 0.55, 0), (0.02, 0.8, 0.02))]
    for a, c in stems:
        b.limb(G(*a), G(*c), 0.022, 0.014, "grass2", segs=5)
    clumps = [((0, 0.7, 0), 0.34, "grass2"), ((0.2, 0.68, 0.1), 0.26, "leaf"), ((-0.2, 0.64, -0.08), 0.28, "grass"),
              ((0.06, 0.6, -0.22), 0.24, "grass2"), ((-0.1, 0.58, 0.22), 0.24, "leaf"), ((0.02, 0.84, 0.02), 0.22, "grass")]
    for (x, y, z), d, col in clumps:
        b.prim("sphere", G(x, y, z), (d, d, d * 0.8), col, segs=8, rings=5)
    return finish_static(b, "prop-chau-cay", G(0, 0.45, 0), 1.9, size=(240, 240))


def gas():
    reset(); b = Builder("prop-binh-gas")
    b.prim("cyl", G(0, 0.02, 0), (0.30, 0.30, 0.04), "navy", segs=12)          # foot ring
    b.prim("cyl", G(0, 0.25, 0), (0.30, 0.30, 0.40), "gas_blue", segs=12,
           color_fn=lambda c, n: "gas_blue2" if abs(n.z) < 0.5 and abs(c.z - 0.25) < 0.035 else None)
    b.prim("sphere", G(0, 0.43, 0), (0.30, 0.30, 0.20), "gas_blue", segs=12, rings=5)   # rounded shoulder
    b.prim("cyl", G(0, 0.52, 0), (0.11, 0.11, 0.05), "steel", segs=8)            # collar
    b.prim("cyl", G(0, 0.56, 0), (0.05, 0.05, 0.05), "red_valve", segs=6)        # valve
    b.prim("box", G(0, 0.595, 0), (0.12, 0.03, 0.03), "red_valve")               # handle
    for sx in (-1, 1):
        b.limb(G(sx * 0.13, 0.46, 0), G(sx * 0.1, 0.57, 0), 0.012, 0.012, "steel", segs=4)  # guard
    b.limb(G(-0.1, 0.57, 0), G(0.1, 0.57, 0), 0.012, 0.012, "steel", segs=4)
    return finish_static(b, "prop-binh-gas", G(0, 0.3, 0), 1.4, size=(240, 240))


def calendar():
    reset(); b = Builder("prop-lich")
    W, H, T = 0.39, 0.55, 0.02
    box(b, (0, H / 2, 0), (W, H, T), "paper")
    box(b, (0, H - 0.07, 0), (W + 0.02, 0.14, T + 0.008), "cal_red")
    box(b, (0, H - 0.07, 0), (0.13, 0.07, T + 0.012), "cal_gold")                  # month badge
    box(b, (0, H + 0.005, 0), (W * 0.6, 0.01, T), "cal_ink")                        # hanger
    x0, y0, dx, dy = -W / 2 + 0.035, 0.05, (W - 0.07) / 6, 0.062
    for r in range(5):
        for c in range(7):
            col = "cal_red" if c == 0 else "cal_ink"
            for s in (-1, 1):
                box(b, (x0 + c * dx, y0 + (4 - r) * dy + 0.02, s * (T / 2 + 0.002)), (0.032, 0.036, 0.004), col)
    return finish_static(b, "prop-lich", G(0, 0.28, 0), 1.2, size=(240, 240))


def retint(name, fn):
    """Re-tint the 'Color' vertex-colour attribute of an existing glb; fn(face centre z-frac, angle, linear rgb) -> rgb."""
    reset()
    bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, name + ".glb"))
    obj = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    mw = obj.matrix_world.copy(); obj.parent = None; obj.matrix_world = mw
    bpy.ops.object.select_all(action="DESELECT"); obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = obj.data
    a = me.color_attributes[0]
    zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs)
    for p in me.polygons:
        c = p.center
        zf = (c.z - z0) / (z1 - z0)
        ang = math.atan2(c.y, c.x)
        for l in p.loop_indices:
            col = a.data[l].color
            a.data[l].color = (*fn(zf, ang, tuple(col[:3])), 1.0)
    export_glb(os.path.join(MODELS, name + ".glb"), animated=False)


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def shade_to(target_hex, ref):
    t = srgb_to_lin(target_hex)
    def f(zf, ang, c):
        k = min(1.25, max(0.55, lum(c) / ref))
        return tuple(min(1.0, x * k) for x in t)
    return f


def vase(zf, ang, c):
    blue = srgb_to_lin("1F4FB5")
    band = (0.07 < zf < 0.13) or (0.52 < zf < 0.58) or (0.86 < zf < 0.93)
    flower = 0.18 < zf < 0.48 and int(((ang + math.pi) / (2 * math.pi)) * 8 + zf * 9) % 2 == 0
    base = tuple(x * 0.93 for x in c)
    if band or flower:
        k = min(1.2, max(0.6, lum(c) / 0.9))
        return tuple(min(1.0, x * k) for x in blue)
    return base


def stove(zf, ang, c):
    L = lum(c)
    if L > 0.45:  # blown-out white cabinet -> warm light grey
        return (c[0] * 0.62, c[1] * 0.60, c[2] * 0.54)
    return c


if __name__ == "__main__":
    only = [a.split("=")[1] for a in sys.argv if a.startswith("only=")]
    only = only[0].split(",") if only else ["chau-cay", "binh-gas", "ghe", "binh-hoa", "bep", "lich"]
    if "chau-cay" in only: plant()
    if "binh-gas" in only: gas()
    if "lich" in only: calendar()
    if "ghe" in only:
        retint("prop-ghe-nhua-do", shade_to("C4262A", 0.31))
        retint("prop-ghe-nhua-xanh", shade_to("1F4FD0", 0.30))
    if "binh-hoa" in only: retint("prop-binh-hoa", vase)
    if "bep" in only: retint("prop-bep-ga-doi", stove)
    sys.stdout.flush()
    finish(0)
