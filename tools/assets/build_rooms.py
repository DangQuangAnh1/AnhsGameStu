"""Story 005: the four scene SHELLS (rooms, shop front, yard) and their data/scenes/<id>.json.

Blender only builds the shell (walls, floor, windows, ceiling, street dressing); the furniture is the
prepared models of tools/assets/prep_props.py placed through the json `props` list.
World coords == glb coords (metres, +Y up, -Z forward). Colliders: x,z = centre, w along x, d along z.
Run: blender --background --factory-startup --python-exit-code 1 --python tools/assets/build_rooms.py -- [only=kitchen,pettown,livingroom,yard] [json=1]
(without json=1 only the .glb shells are rebuilt; data/scenes/*.json are left as hand-tuned)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from env_kit import *


# ------------------------------------------------------------------ small helpers
def ceiling(b, x0, x1, z0, z1, y, color):
    """One quad facing DOWN: invisible from above (iso previews), visible from the dog."""
    vquad(b, [(x0, y, z0), (x0, y, z1), (x1, y, z1), (x1, y, z0)], color, (0, -1, 0))


def diamond(b, cx, cz, r, y, color):
    vquad(b, [(cx - r, y, cz), (cx, y, cz + r), (cx + r, y, cz), (cx, y, cz - r)], color, (0, 1, 0))


def tile_hoa(b, x0, x1, z0, z1, step, cA, cB, cD, cD2=None):
    """Patterned tile floor: checker + a diamond (+ small second diamond) on every tile."""
    nx, nz = int(round((x1 - x0) / step)), int(round((z1 - z0) / step))
    for i in range(nx):
        for k in range(nz):
            xa, za = x0 + i * step, z0 + k * step
            flat(b, xa, xa + step, za, za + step, 0.0, cA if (i + k) % 2 == 0 else cB)
            cx, cz = xa + step / 2, za + step / 2
            diamond(b, cx, cz, step * 0.36, 0.004, cD)
            if cD2:
                diamond(b, cx, cz, step * 0.15, 0.008, cD2)


def shutters(b, axis, fixed, a, c, ya, yb, color, side):
    """Wooden louvre leaves folded back against the wall on both sides of a window (inside = side)."""
    w = 0.5
    for lo, hi in ((a - w, a), (c, c + w)):
        mid = (lo + hi) / 2
        n = int((yb - ya) / 0.12)
        for i in range(n):
            y = ya + 0.06 + i * 0.12
            if axis == "x":
                box(b, (mid, y, fixed + side * 0.06), (w - 0.06, 0.07, 0.03), color)
            else:
                box(b, (fixed + side * 0.06, y, mid), (0.03, 0.07, w - 0.06), color)
        for t in (lo + 0.03, hi - 0.03):
            if axis == "x":
                box(b, (t, (ya + yb) / 2, fixed + side * 0.06), (0.05, yb - ya, 0.05), "wood_dark")
            else:
                box(b, (fixed + side * 0.06, (ya + yb) / 2, t), (0.05, yb - ya, 0.05), "wood_dark")


def picture(b, t, c, w, h, frame, inner, inner2=None):
    fbox(b, t, c, (w, h, 0.04), frame)
    fbox(b, t, (c[0], c[1], c[2] - 0.015), (w - 0.12, h - 0.12, 0.03), inner)
    if inner2:
        fbox(b, t, (c[0], c[1] - h * 0.15, c[2] - 0.03), (w - 0.12, (h - 0.12) * 0.4, 0.03), inner2)


def moto(b, t):
    for z in (-0.7, 0.7):
        b.prim("sphere", G(*t.p((0, 0.3, z))), (0.12, 0.6, 0.6), "dark", rot=(0, 0, t.yaw), segs=8, rings=5)
    fbox(b, t, (0, 0.55, 0.0), (0.3, 0.3, 1.0), "brick")
    fbox(b, t, (0, 0.78, 0.2), (0.3, 0.1, 0.6), "ink")
    fbox(b, t, (0, 0.5, -0.45), (0.3, 0.5, 0.2), "brick")
    fbox(b, t, (0, 0.65, -0.68), (0.06, 0.7, 0.06), "steel")
    fbox(b, t, (0, 1.02, -0.68), (0.7, 0.05, 0.05), "dark")
    fbox(b, t, (0, 0.92, -0.74), (0.2, 0.16, 0.1), "sun")
    fbox(b, t, (0, 0.5, 0.75), (0.3, 0.08, 0.3), "dark")


def pole(b, t):
    fcyl(b, t, (0, 3.0, 0), 0.28, 6.0, "stone", segs=6, taper=0.7)
    for y, w in ((5.6, 1.6), (5.1, 1.2)):
        fbox(b, t, (0, y, 0), (w, 0.1, 0.1), "dark")
        for sx in (-w / 2 + 0.1, 0, w / 2 - 0.1):
            fbox(b, t, (sx, y + 0.1, 0), (0.06, 0.12, 0.06), "cream")
    fbox(b, t, (0, 4.0, -0.16), (0.3, 0.4, 0.12), "steel")


def striped_awning(b, x0, x1, z_wall, y, depth, c1, c2, n):
    w = (x1 - x0) / n
    for i in range(n):
        x = x0 + w * (i + 0.5)
        box(b, (x, y, z_wall + depth / 2), (w, 0.08, depth), c1 if i % 2 == 0 else c2)
        box(b, (x, y - 0.14, z_wall + depth - 0.03), (w, 0.28, 0.06), c1 if i % 2 == 0 else c2)


def _mix(h1, h2, t):
    """Hex colour h1 moved by t (0..1) toward h2: palette-derived, less saturated tones."""
    a = [int(h1[i:i + 2], 16) for i in (0, 2, 4)]
    c = [int(h2[i:i + 2], 16) for i in (0, 2, 4)]
    return tuple(round(a[i] + (c[i] - a[i]) * t) for i in range(3))


def _png(path, w, h, px):
    """Writes an RGB PNG; px(x, y) -> (r, g, b) with y = 0 the TOP row."""
    import zlib, struct
    rows = b"".join(b"\x00" + bytes(v for x in range(w) for v in px(x, y)) for y in range(h))
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
                + chunk(b"IDAT", zlib.compress(rows)) + chunk(b"IEND", b""))


def tile_hoa_texture(name, cA, cB, cD, cD2, cG, cell=32):
    """2 x 2 gạch hoa tiles in one repeating image (checker + diamond + small diamond + grout line)."""
    import tempfile
    n = cell * 2
    def px(x, y):
        i, k = x // cell, y // cell
        u, v = x % cell + 0.5 - cell / 2, y % cell + 0.5 - cell / 2
        if x % cell == 0 or y % cell == 0:
            return cG
        d = abs(u) + abs(v)
        if d < cell * 0.15:
            return cD2
        if d < cell * 0.36:
            return cD
        return cA if (i + k) % 2 == 0 else cB
    path = os.path.join(tempfile.gettempdir(), name + ".png")
    _png(path, n, n, px)
    img = bpy.data.images.load(path)
    img.name = name
    img.pack()
    return img


def textured_floor(name, x0, x1, z0, z1, y, img, period):
    """ONE quad (2 tris) with its own material whose image repeats every `period` metres (glTF REPEAT
    sampler). The material name contains 'tile' so the game keeps mipmaps on it (models.ts)."""
    me = bpy.data.meshes.new(name)
    vs = [G(x0, y, z1), G(x1, y, z1), G(x1, y, z0), G(x0, y, z0)]
    me.from_pydata(vs, [], [(0, 1, 2, 3)])
    me.update()
    uv = me.uv_layers.new(name="UVMap")
    for li, vi in enumerate(me.polygons[0].vertices):
        x, _, z = (vs[vi][0], 0, -vs[vi][1])
        uv.data[li].uv = ((x - x0) / period, (z - z0) / period)
    if me.polygons[0].normal.z < 0:
        me.flip_normals()
    mat = bpy.data.materials.new(name + "-tile")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = "Closest"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 1.0
    bsdf.inputs["Metallic"].default_value = 0.0
    me.materials.append(mat)
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    return obj


def export_only(b, name):
    b.build()
    for m in bpy.data.materials:
        m.use_backface_culling = True  # glTF doubleSided=false: the one-sided ceiling is hidden from above
    return export_glb(os.path.join(MODELS, name + ".glb"), animated=False)


def col(i, x, z, w, d, y=0.0):
    return {"id": i, "x": x, "z": z, "w": w, "d": d, "bottomY": y}


def prop(asset, x, y, z, yaw=0):
    return {"asset": asset, "position": [x, y, z], "yawDeg": yaw}


# ------------------------------------------------------------------ kitchen (8 x 11 m)
def kitchen():
    reset(); b = Builder("env-bep")
    H = 3.0
    # gạch hoa floor: ONE textured quad, tiles 0.3 m (texture = 2 x 2 tiles, repeats every 0.6 m);
    # the old per-tile geometry (0.5 m, ~2 100 tris) is gone. Tones: palette colours moved 30-45 %
    # toward beige so the red-orange reads earthy, not loud (moodboard kitchen).
    P_ = PAL
    img = tile_hoa_texture("env-bep-gach",
                           _mix(P_["orange"], P_["beige"], 0.30), _mix(P_["brick"], P_["beige"], 0.30),
                           _mix(P_["cream"], P_["beige"], 0.45), _mix(P_["sun_shadow"], P_["beige"], 0.35),
                           _mix(P_["maroon"], P_["beige"], 0.35))
    textured_floor("env-bep-floor", -4, 4, -11, 0, 0.0, img, 0.6)
    band = ("mint", "mint2", 0.4)
    wall(b, "x", -11.05, -4.1, 4.1, H, 0.1, "mint", openings=[(0.0, 2.0, 1.1, 2.1)], band=band)
    wall(b, "z", -4.05, -11.1, 0.1, H, 0.1, "mint", openings=[(-3.7, -1.9, 1.0, 2.0)], band=band)
    wall(b, "z", 4.05, -11.1, 0.1, H, 0.1, "mint", openings=[(-9.6, -8.0, 1.0, 2.0), (-3.7, -1.9, 1.0, 2.0)], band=band)
    wall(b, "x", 0.05, -4.1, 4.1, H, 0.1, "mint", openings=[(-0.6, 0.6, 0.0, 2.1)], band=band)
    doorway_frame(b, "x", 0.05, -0.6, 0.6, 2.1, "wood")
    window(b, "x", -11.05, 0.0, 2.0, 1.1, 2.1, "sky", "wood")
    shutters(b, "x", -11.05, 0.0, 2.0, 1.1, 2.1, "wood", 1)
    for z0, z1 in ((-9.6, -8.0), (-3.7, -1.9)):
        window(b, "z", 4.05, z0, z1, 1.0, 2.0, "sky", "wood")
        shutters(b, "z", 4.05, z0, z1, 1.0, 2.0, "wood", -1)
    window(b, "z", -4.05, -3.7, -1.9, 1.0, 2.0, "sky", "wood")
    shutters(b, "z", -4.05, -3.7, -1.9, 1.0, 2.0, "wood", 1)
    for x0, x1, zz, sd in ((-4.0, 4.0, -10.98, 1),):
        box(b, (0, 0.08, zz), (x1 - x0, 0.16, 0.04), "maroon")
    box(b, (-3.98, 0.08, -5.5), (0.04, 0.16, 11.0), "maroon")
    box(b, (3.98, 0.08, -5.5), (0.04, 0.16, 11.0), "maroon")
    # thin tile ledge on the mint walls, same tone (was a cream line that read as a white stripe)
    box(b, (0, 1.6, -10.99), (8.0, 0.03, 0.03), "mint")
    box(b, (-3.99, 1.6, -5.5), (0.03, 0.03, 11.0), "mint")
    box(b, (3.99, 1.6, -5.5), (0.03, 0.03, 11.0), "mint")
    picture(b, ID, (3.0, 2.0, -10.97), 0.5, 0.7, "wood", "sun_cream", "brick")
    picture(b, Xf(-3.97, 0, -7.5, 90), (0, 2.1, 0), 0.7, 0.5, "wood", "sky", "leaf")
    box(b, (0, 0.012, -0.5), (1.0, 0.02, 0.6), "maroon")
    ceiling(b, -4, 4, -11, 0, H, "cream")
    info = export_only(b, "env-bep")
    P = []
    xs = [-3.72, -3.16, -2.6, -2.04, -1.48, -0.92, -0.36, 0.2]
    kinds = ["prop-tu-bep-2ngan", "prop-tu-bep-3ngan", "prop-bon-rua", "prop-tu-bep-3ngan",
             "prop-tu-bep-2ngan", "prop-tu-bep-3ngan", "prop-tu-bep-2ngan", "prop-tu-bep-3ngan"]
    for x, k in zip(xs, kinds):
        P.append(prop(k, x, 0, -10.62, 180))
    P += [
        prop("prop-bep-ga-doi", -0.92, 0.9, -10.62, 180),
        prop("prop-binh-gas", 0.85, 0, -10.6),
        prop("prop-tu-lanh", 3.5, 0, -10.55, 180),
        prop("prop-ke-treo-bep", -2.6, 1.75, -10.82, 180),
        prop("prop-cay-canh", 1.0, 1.1, -10.85),
        prop("prop-ban-go", -2.6, 0, -5.0, 0),
        prop("prop-ghe-nhua-do", -3.55, 0, -4.3, 0),
        prop("prop-ghe-nhua-xanh", -1.75, 0, -4.4, 0),
        prop("prop-ghe-nhua-do", -2.6, 0, -6.1, 0),
        prop("prop-phich-do", -2.2, 0.78, -5.0, 0),
        prop("prop-chong-bat", -3.0, 0.78, -5.1, 0),
        prop("prop-am-tra", -2.6, 0.78, -4.8, 0),
        prop("prop-ban-go", 2.5, 0, -4.0, 90),
        prop("prop-ghe-nhua-xanh", 1.5, 0, -4.0, 0),
        prop("prop-ghe-nhua-do", 3.45, 0, -3.2, 0),
        prop("prop-lich", -3.95, 1.4, -6.5, 270),
        prop("prop-bat-inox", 0.0, 0, -2.2),
        prop("prop-dep-to-ong", -0.9, 0, -1.0, 70),
        prop("prop-dep-to-ong", -0.65, 0, -1.2, 160),
    ]
    cols = [
        col("counter_run", -1.76, -10.65, 4.48, 0.62),
        col("gas_tank", 0.85, -10.6, 0.4, 0.4),
        col("fridge", 3.5, -10.55, 0.72, 0.72),
        col("table_1", -2.6, -5.0, 1.36, 0.86, 0.6),
        col("stool_1a", -3.55, -4.3, 0.4, 0.4), col("stool_1b", -1.75, -4.4, 0.4, 0.4), col("stool_1c", -2.6, -6.1, 0.4, 0.4),
        col("table_2", 2.5, -4.0, 0.86, 1.36, 0.6),
        col("stool_2a", 1.5, -4.0, 0.4, 0.4), col("stool_2b", 3.45, -3.2, 0.4, 0.4),
    ]
    merge_scene("kitchen.json", {
        "id": "kitchen",
        "_format": "metres, world == env-bep.glb coords (+Y up, -Z forward); colliders: x,z = centre, w = extent along x, d = along z, bottomY = underside height (>= 0.5 walks under); props use models from tools/assets/prep_props.py",
        "shell": "env-bep", "objects": [],
        "walkable": {"minX": -3.85, "maxX": 3.85, "minZ": -10.85, "maxZ": -0.2},
        "colliders": cols,
        "spawns": {"dog": {"x": 0.0, "z": -0.9, "yawDeg": 0}, "owner": {"x": 0.3, "z": -8.0, "yawDeg": 180}},
        "npc": {"id": "owner", "asset": "npc-chu-nha"},
        "props": P,
    })
    return info


# ------------------------------------------------------------------ pet shop (id pettown): shop 10 x 8 m + street strip
def pettown():
    reset(); b = Builder("env-pettown")
    H = 3.4
    # interior floor + street
    for i in range(10):
        for k in range(8):
            flat(b, -5 + i, -4 + i, -14 + k, -13 + k, 0.0, "beige" if (i + k) % 2 == 0 else "floor2")
    for i in range(-10, 10):
        for k in range(3):  # sidewalk z -6..-3 (pavers), skip the shop floor
            if -5 <= i < 5:
                flat(b, i, i + 1, -6 + k, -5 + k, 0.0, "stone" if (i + k) % 2 == 0 else "tan")
            else:
                flat(b, i, i + 1, -6 + k, -5 + k, 0.0, "stone" if (i + k) % 2 == 0 else "tan")
    box(b, (0, -0.05, -1.5), (20.0, 0.1, 3.0), "dark")  # road
    for i in range(-9, 10, 2):
        flat(b, i - 0.6, i + 0.6, -1.55, -1.45, 0.006, "sun_cream")
    box(b, (0, 0.05, -3.05), (20.0, 0.1, 0.1), "stone")  # curb
    # shop shell (moodboard: cream / pale-yellow walls): back + left walls, RIGHT wall open to the
    # street (z -13..-6.6, 2.7 m high), front wall with the entrance
    wall(b, "x", -14.05, -5.1, 5.1, H, 0.1, "sun_cream")
    wall(b, "z", -5.05, -14.1, -5.9, H, 0.1, "cream")  # side walls catch less light: lighter cream reads as the back wall
    wall(b, "z", 5.05, -14.1, -5.9, H, 0.1, "cream", openings=[(-13.0, -6.6, 0.0, 2.7)])
    doorway_frame(b, "z", 5.05, -13.0, -6.6, 2.7, "wood_dark")
    wall(b, "x", -6.0, -5.1, 5.1, H, 0.12, "sun_cream", openings=[(-2.6, 2.6, 0.0, 2.7)])
    doorway_frame(b, "x", -6.0, -2.6, 2.6, 2.7, "wood_dark", th=0.12)
    box(b, (0, 0.08, -13.97), (10.0, 0.16, 0.04), "maroon")
    box(b, (-4.98, 0.08, -10.0), (0.04, 0.16, 8.0), "maroon")
    box(b, (4.98, 0.08, -13.55), (0.04, 0.16, 1.1), "maroon")
    # right-side street seen through the open shop front: sidewalk, road, far facades, awning, pole, motos
    for k in range(8):
        for i in range(2):
            flat(b, 5.1 + i * 1.2, 6.3 + i * 1.2, -16 + k * 1.25, -14.75 + k * 1.25, 0.0,
                 "stone" if (i + k) % 2 == 0 else "tan")
    box(b, (7.55, 0.05, -11.0), (0.1, 0.1, 10.0), "stone")  # curb
    box(b, (9.3, -0.05, -11.0), (3.6, 0.1, 10.0), "dark")   # road
    for k in range(4):
        flat(b, 9.25, 9.35, -15.5 + k * 2.6, -14.3 + k * 2.6, 0.006, "sun_cream")
    box(b, (11.7, 0.06, -11.5), (1.2, 0.12, 11.0), "stone")  # far sidewalk
    for z0, z1, hgt, body, aw in ((-17.0, -13.6, 6.2, "sun", "brick"), (-13.6, -10.4, 5.0, "mint2", "navy"),
                                  (-10.4, -7.4, 6.8, "beige", "orange"), (-7.4, -4.6, 5.4, "sky", "brick")):
        zc, d = (z0 + z1) / 2, z1 - z0
        box(b, (13.8, hgt / 2, zc), (2.6, hgt, d - 0.08), body)
        box(b, (13.7, hgt + 0.1, zc), (2.9, 0.2, d + 0.1), "roof")
        box(b, (12.47, 1.05, zc), (0.06, 2.1, d - 1.0), "wood_dark")   # open shop front, dark inside
        box(b, (12.46, hgt - 1.6, zc), (0.06, 1.0, d * 0.45), "sky")   # upper window
        box(b, (12.44, hgt - 1.6, zc), (0.08, 1.1, 0.06), "wood")
        box(b, (12.3, 2.45, zc), (0.4, 0.08, d - 0.4), aw)              # little awning
    tree(b, Xf(11.6, 0, -9.0))
    pole(b, Xf(7.2, 0, -11.6))
    moto(b, Xf(9.0, 0, -9.6, 0))
    moto(b, Xf(6.6, 0, -14.4, 15))
    moto(b, Xf(10.1, 0, -14.0, 180))
    # striped awning over the open side (sticks out over the sidewalk)
    w_ = 6.4 / 8
    for i in range(8):
        z = -13.0 + w_ * (i + 0.5)
        c = "brick" if i % 2 == 0 else "cream"
        box(b, (5.8, 2.95, z), (1.4, 0.08, w_), c)
        box(b, (6.47, 2.81, z), (0.06, 0.28, w_), c)
    # sign + stripe awning over the entrance
    box(b, (0, 3.75, -5.9), (4.6, 0.7, 0.12), "brick")
    for i in range(7):
        box(b, (-1.7 + i * 0.57, 3.75, -5.82), (0.34, 0.4, 0.04), "cream")
    striped_awning(b, -3.2, 3.2, -6.0, 3.1, 1.6, "navy", "cream", 8)
    # neighbouring Vietnamese facades (left orange/yellow, right mint) with shutters and awnings
    for sgn, body, trim, aw in ((-1, "orange", "sun_cream", "sun"),):
        cx = sgn * 7.5
        box(b, (cx - 0.15, 2.6, -10.0), (4.7, 5.2, 8.0), body)  # x -10..-5.3: no z-fight with the shop wall
        box(b, (cx, 5.3, -10.0), (5.3, 0.2, 8.3), "roof")
        box(b, (cx, 1.0, -5.96), (4.6, 2.0, 0.08), "wood_dark")
        box(b, (cx - sgn * 0.8, 1.1, -5.9), (1.4, 2.2, 0.08), "steel")
        for k in range(8):
            box(b, (cx - sgn * 0.8, 0.15 + k * 0.28, -5.86), (1.4, 0.06, 0.04), "dark")
        window(b, "x", -5.92, cx + sgn * 1.2 - 0.5, cx + sgn * 1.2 + 0.5, 3.0, 4.2, "sky", "wood")
        striped_awning(b, cx - 2.4, cx + 2.4, -5.95, 2.5, 1.0, aw, "cream", 6)
        box(b, (cx, 4.6, -5.9), (4.0, 0.3, 0.1), trim)
    # street dressing
    fbox(b, Xf(-6.2, 0, -4.4, 90), (0, 0, 0), (0.01, 0.01, 0.01), "dark")
    moto(b, Xf(-6.4, 0, -4.4, 90))
    moto(b, Xf(-7.8, 0, -3.9, 80))
    pole(b, Xf(7.3, 0, -3.4))
    tree(b, Xf(-9.0, 0, -3.5))
    bush(b, Xf(9.0, 0, -3.5), 1.0)
    ceiling(b, -5, 5, -14, -6, H, "cream")
    info = export_only(b, "env-pettown")
    P = [
        prop("prop-quay-do-choi-a", -1.0, 0, -8.6, 0),
        prop("prop-quay-do-choi-b", 1.0, 0, -8.6, 0),
        prop("prop-ke-tui", -3.4, 0, -13.75, 0),
        prop("prop-ke-tui", 3.4, 0, -13.75, 0),
        prop("prop-ke-tui", -4.75, 0, -11.0, 270),
        prop("prop-ke-dep", -4.5, 0, -7.4, 0),
        prop("prop-long-chim", -4.5, 0.55, -7.4, 0),
        prop("prop-ke-dep", 4.5, 0, -7.4, 0),
        prop("prop-long-chim", 4.5, 0.55, -7.4, 30),
        prop("prop-gia-day", 4.96, 1.0, -10.5, 90),
        prop("prop-cay-lon", 4.2, 0, -13.2, 0),
        prop("prop-cay-canh", -0.2, 1.0, -8.2, 0),
    ]
    cols = [
        col("neighbour_left", -7.5, -10.0, 5.0, 8.0), col("neighbour_right", 7.5, -10.0, 5.0, 8.0),
        col("front_wall_l", -3.85, -6.0, 2.5, 0.3), col("front_wall_r", 3.85, -6.0, 2.5, 0.3),
        col("counter_a", -1.0, -8.6, 2.0, 0.8), col("counter_b", 1.0, -8.6, 2.0, 0.8),
        col("shelf_1", -3.4, -13.75, 1.5, 0.5), col("shelf_2", 3.4, -13.75, 1.5, 0.5), col("shelf_3", -4.75, -11.0, 0.5, 1.5),
        col("rack_l", -4.5, -7.4, 0.8, 0.4), col("rack_r", 4.5, -7.4, 0.8, 0.4),
        col("plant", 4.2, -13.2, 0.9, 0.8),
        col("moto_1", -6.4, -4.4, 0.4, 1.8), col("moto_2", -7.8, -3.9, 0.55, 1.8),
        col("pole", 7.3, -3.4, 0.4, 0.4), col("tree", -9.0, -3.5, 0.5, 0.5), col("bush", 9.0, -3.5, 1.0, 1.0),
    ]
    merge_scene("pettown.json", {
        "id": "pettown",
        "_format": "metres, world == env-pettown.glb coords: pet shop interior x -5..5, z -14..-6 plus a street strip z -6..0 (x -10..10); colliders as kitchen.json",
        "shell": "env-pettown", "objects": [],
        "walkable": {"minX": -9.5, "maxX": 9.5, "minZ": -13.6, "maxZ": -0.5},
        "colliders": cols,
        "spawns": {"dog": {"x": 0.0, "z": -6.9, "yawDeg": 0}, "owner": {"x": 0.0, "z": -9.8, "yawDeg": 180}},
        "npc": {"id": "shopkeeper", "asset": "npc-chu-tiem"},
        "props": P,
    })
    return info


# ------------------------------------------------------------------ living room (9 x 8 m)
def livingroom():
    reset(); b = Builder("env-phong-khach")
    H = 3.0
    tile_hoa(b, -4.5, 4.5, -8, 0, 0.5, "beige", "cream", "mint2", "brick")
    wall(b, "x", -8.05, -4.6, 4.6, H, 0.1, "beige", openings=[(0.0, 2.0, 0.0, 2.2)])
    wall(b, "z", -4.55, -8.1, 0.1, H, 0.1, "beige", openings=[(-6.0, -4.0, 0.9, 2.2)])
    wall(b, "z", 4.55, -8.1, 0.1, H, 0.1, "beige")
    wall(b, "x", 0.05, -4.6, 4.6, H, 0.1, "beige")
    for (ax, fx, t0, t1) in (("x", -8.0, -4.5, 4.5), ("z", -4.5, -8.0, 0.0), ("z", 4.5, -8.0, 0.0), ("x", -0.0, -4.5, 4.5)):
        pass
    # mint dado + wooden rail
    box(b, (-2.25, 0.45, -7.97), (4.5, 0.9, 0.04), "mint")
    box(b, (3.0, 0.45, -7.97), (3.0, 0.9, 0.04), "mint")
    box(b, (-4.47, 0.45, -4.0), (0.04, 0.9, 8.0), "mint")
    box(b, (4.47, 0.45, -4.0), (0.04, 0.9, 8.0), "mint")
    box(b, (0, 0.92, -7.96), (9.0, 0.05, 0.05), "wood")
    box(b, (-4.46, 0.92, -4.0), (0.05, 0.05, 8.0), "wood")
    box(b, (4.46, 0.92, -4.0), (0.05, 0.05, 8.0), "wood")
    box(b, (0, 0.06, -7.98), (9.0, 0.12, 0.04), "dark")
    # main door opening in the back wall (x 0..2), wooden frame, view outside
    doorway_frame(b, "x", -8.05, 0.0, 2.0, 2.2, "wood")
    window(b, "z", -4.55, -6.0, -4.0, 0.9, 2.2, "sky", "wood")
    picture(b, Xf(-4.43, 0, -2.3, 90), (0, 1.9, 0), 1.0, 0.7, "wood", "sky", "leaf")
    picture(b, Xf(0, 0, -7.95, 180), (-2.2, 2.0, 0), 0.6, 0.8, "wood", "sun_cream", "brick")
    # exterior seen through the door: porch, steps, garden, fence, tree, lamp post
    box(b, (1.0, -0.05, -9.0), (2.6, 0.1, 2.0), "stone")
    box(b, (1.0, -0.1, -10.3), (2.6, 0.2, 0.6), "stone")
    box(b, (0, -0.15, -13.0), (14.0, 0.1, 8.0), "grass")
    for i in range(10):
        flat(b, -6 + i * 1.3, -5.2 + i * 1.3, -12.0 + (i % 3) * 1.2, -11.0 + (i % 3) * 1.2, -0.095, "grass2")
    flat(b, 0.0, 2.0, -17.0, -10.6, -0.098, "floor")
    fence_run(b, -6.5, -16.8, 6.5, -16.8)
    tree(b, Xf(4.5, -0.1, -12.5))
    tree(b, Xf(-4.0, -0.1, -14.0))
    lamp_post(b, Xf(-2.0, -0.1, -10.5))
    box(b, (-7.0, 2.0, -12.0), (0.2, 4.0, 10.0), "beige")  # neighbour wall
    ceiling(b, -4.5, 4.5, -8, 0, H, "sun_cream")
    info = export_only(b, "env-phong-khach")
    P = [
        prop("prop-sofa-go", -3.65, 0, -4.0, 270),
        prop("prop-sofa-go", -1.0, 0, -4.0, 90),
        prop("prop-ban-tra-go", -2.3, 0, -4.0, 90),
        prop("prop-tham", -2.3, 0, -4.0, 90),
        prop("prop-tivi-ke", -3.5, 0, -7.55, 180),
        prop("prop-quat-tran", 0.0, 3.0, -4.0, 0),
        prop("prop-tu-tho", 4.2, 0, -6.4, 90),
        prop("prop-binh-hoa", 4.2, 1.5, -6.4, 0),
        prop("prop-ghe-ban-go", 3.0, 0, -3.0, 0),
        prop("prop-lich", 4.45, 1.4, -2.2, 90),
        prop("prop-den-dung", -4.0, 0, -1.2, 0),
        prop("prop-cay-lon", 3.9, 0, -7.4, 0),
        prop("prop-cua-xep", 2.0, 0, -8.8, 90),
        prop("prop-cua-chop", -0.25, 0, -7.9, 0),
        prop("prop-cua-chop", 2.25, 0, -7.9, 0),
        prop("prop-dep-den", 2.3, 0, -0.6, 20),
        prop("prop-dep-den", 2.6, 0, -0.8, 160),
    ]
    cols = [
        col("sofa_a", -3.65, -4.0, 0.75, 2.1), col("sofa_b", -1.0, -4.0, 0.75, 2.1),
        col("coffee_table", -2.3, -4.0, 0.6, 1.1),
        col("tv_stand", -3.5, -7.55, 1.2, 0.5),
        col("altar_cabinet", 4.2, -6.4, 0.5, 0.9),
        col("table_set", 3.0, -3.0, 1.2, 1.4),
        col("floor_lamp", -4.0, -1.2, 0.3, 0.3),
        col("plant", 3.9, -7.4, 0.8, 0.8),
    ]
    merge_scene("livingroom.json", {
        "id": "livingroom",
        "_format": "metres, world == env-phong-khach.glb coords: room x -4.5..4.5, z -8..0, main door in the back wall x 0..2 (thief); colliders as kitchen.json",
        "shell": "env-phong-khach", "objects": [],
        "walkable": {"minX": -4.3, "maxX": 4.3, "minZ": -7.8, "maxZ": -0.2},
        "colliders": cols,
        "spawns": {"dog": {"x": 0.6, "z": -0.9, "yawDeg": 0}, "owner": {"x": 1.0, "z": -7.1, "yawDeg": 180}},
        "npc": {"id": "thief", "asset": "npc-ten-trom"},
        "props": P,
    })
    return info


# ------------------------------------------------------------------ yard (16 x 16 m)
def yard():
    reset(); b = Builder("env-san")
    X0, X1, Z0, Z1 = 4.0, 20.0, -12.0, 4.0
    box(b, ((X0 + X1) / 2, -0.05, (Z0 + Z1) / 2), (X1 - X0, 0.1, Z1 - Z0), "grass")
    for i in range(40):
        x = 4.6 + (i * 3.7) % 14.0
        z = -11.0 + (i * 2.9) % 14.5
        flat(b, x, x + 1.0, z, z + 1.0, 0.005, "grass2")
    for k in range(10):  # tiled path from the steps
        for i in range(3):
            x, z = 7.3 + i * 0.7, -11.2 + k * 0.72
            flat(b, x, x + 0.66, z, z + 0.66, 0.01, "floor" if (i + k) % 2 else "floor2")
    box(b, (12, 1.6, -12.1), (16.0, 3.2, 0.2), "beige")
    box(b, (12, 0.4, -11.95), (16.0, 0.8, 0.1), "brick")
    box(b, (8.0, 1.0, -11.9), (1.0, 2.0, 0.06), "wood_dark")
    box(b, (7.4, 1.0, -11.88), (0.08, 2.1, 0.1), "wood"); box(b, (8.6, 1.0, -11.88), (0.08, 2.1, 0.1), "wood")
    box(b, (8.0, 2.06, -11.88), (1.28, 0.08, 0.1), "wood")
    for wx in (13.0, 17.0):
        box(b, (wx, 1.7, -11.92), (1.2, 0.9, 0.04), "sky")
        box(b, (wx, 1.7, -11.88), (1.3, 0.05, 0.06), "wood"); box(b, (wx, 1.7, -11.88), (0.05, 0.95, 0.06), "wood")
    for i in range(32):
        box(b, (4.25 + i * 0.5, 3.35, -12.2), (0.46, 0.14, 0.8), "roof" if i % 2 else "maroon")
    box(b, (12, 3.22, -12.3), (16.2, 0.08, 1.0), "roof")
    box(b, (8.0, 0.1, -11.6), (1.6, 0.2, 0.4), "stone"); box(b, (8.0, 0.05, -11.3), (1.6, 0.1, 0.2), "stone")
    fence_run(b, X0, Z0 + 0.5, X0, Z1)
    fence_run(b, X1, Z0 + 0.5, X1, Z1)
    fence_run(b, X0, Z1, X1, Z1)
    for t in ((5.3, -10.6), (18.7, -10.6), (18.7, 2.6), (5.2, -3.0)):
        tree(b, Xf(t[0], 0, t[1]))
    # play corner: sandbox (SW), kennel (NE), bench, flower bed
    sx, sz = 6.5, 2.6
    for dx, dz, w, d in ((0, -0.8, 2.0, 0.1), (0, 0.8, 2.0, 0.1), (-1.0, 0, 0.1, 1.7), (1.0, 0, 0.1, 1.7)):
        box(b, (sx + dx, 0.12, sz + dz), (w, 0.24, d), "wood")
    box(b, (sx, 0.1, sz), (1.9, 0.12, 1.5), "sack")
    fcyl(b, ID, (sx + 0.4, 0.3, sz + 0.2), 0.2, 0.2, "orange", segs=6, taper=1.3)
    kx, kz = 17.5, -10.6
    fbox(b, ID, (kx, 0.45, kz), (1.1, 0.9, 1.0), "brick")
    gable(b, Xf(kx, 0.9, kz + 0.5), 1.1, 1.0, 0.0, 0.5, "maroon", "brick", o=0.15)
    fbox(b, ID, (kx, 0.3, kz + 0.505), (0.45, 0.6, 0.02), "ink")
    fbox(b, ID, (kx, 0.78, kz + 0.52), (0.3, 0.1, 0.02), "sun")
    bench(b, Xf(13.0, 0, -11.3, 180))
    box(b, (10.0, 0.15, -11.2), (2.0, 0.3, 0.6), "stone"); box(b, (10.0, 0.31, -11.2), (1.9, 0.03, 0.5), "dark")
    for i in range(4):
        bush(b, Xf(9.3 + i * 0.45, 0.3, -11.2), 0.4, "leaf")
        box(b, (9.3 + i * 0.45, 0.62, -11.2), (0.08, 0.08, 0.08), "sun" if i % 2 else "orange")
    ceiling_dummy = None
    info = export_only(b, "env-san")
    cols = [
        col("house_wall", 12.0, -12.1, 16.0, 0.2), col("steps", 8.0, -11.5, 1.6, 0.6),
        col("tree_1", 5.3, -10.6, 0.5, 0.5), col("tree_2", 18.7, -10.6, 0.5, 0.5),
        col("tree_3", 18.7, 2.6, 0.5, 0.5), col("tree_4", 5.2, -3.0, 0.5, 0.5),
        col("sandbox", 6.5, 2.6, 2.1, 1.8), col("kennel", 17.5, -10.6, 1.2, 1.1),
        col("bench", 13.0, -11.3, 1.6, 0.5), col("flower_bed", 10.0, -11.2, 2.0, 0.6),
        col("plant_l", 7.0, -11.3, 0.4, 0.4), col("plant_r", 9.0, -11.3, 0.4, 0.4),
    ]
    P = [prop("prop-chau-cay", 7.0, 0, -11.3), prop("prop-chau-cay", 9.0, 0, -11.3)]
    merge_scene("yard.json", {
        "id": "yard",
        "_format": "metres, world == env-san.glb coords: yard x 4..20, z -12..4, house wall at z=-12.1; fetch area inside; colliders as kitchen.json",
        "shell": "env-san", "objects": [],
        "walkable": {"minX": 4.4, "maxX": 19.6, "minZ": -11.6, "maxZ": 3.6},
        "fetchArea": {"minX": 6.5, "maxX": 18.0, "minZ": -9.5, "maxZ": 1.5},
        "colliders": cols,
        "spawns": {"dog": {"x": 9.0, "z": -0.5, "yawDeg": 0}, "owner": {"x": 5.8, "z": -2.0, "yawDeg": 270}},
        "npc": {"id": "owner", "asset": "npc-chu-nha"},
        "props": P,
    })
    return info


if __name__ == "__main__":
    only = [a.split("=")[1] for a in sys.argv if a.startswith("only=")]
    only = only[0].split(",") if only else ["kitchen", "pettown", "livingroom", "yard"]
    if "json=1" not in sys.argv:
        # data/scenes/*.json were hand-tuned after the first run (spawns, props, npc.y): by default this
        # script only rebuilds the .glb shells; pass json=1 to rewrite the scene json from the lists here.
        merge_scene = lambda filename, new: print("SKIP json", filename)  # noqa: E731
    for n in only:
        print("ROOM", n, {"kitchen": kitchen, "pettown": pettown, "livingroom": livingroom, "yard": yard}[n]()["tris"])
    finish(0)
