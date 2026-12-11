"""Story 005: turn the ready-made models in assets/models/demo/ into game props/NPCs.

For each spec: import the demo .glb, flatten it into ONE mesh, set the origin to the floor-centre
(or `anchor`), scale to real metres, decimate to the tris budget, and - when the model only uses tiny
palette textures (<= 256 px) - bake them into vertex colours with ONE material, so a prop costs one
draw call. Models with a real painted texture (img-to-3d) keep it, resized to `tex` px.
Compose specs (several parts) become one mesh (shelf + bags, counter + toys, TV + stand).
The originals in demo/ are never touched.

Run: blender --background --factory-startup --python-exit-code 1 --python tools/assets/prep_props.py [-- only=a,b]
Front of every output model = glTF -Z (facing yaw 0), origin on the floor, metres.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

DEMO = os.path.join(MODELS, "demo")
SMALL_TEX = 256


def split_glass(prefix):
    """Removes the source's glass panes (objects named `prefix`*) and returns their boxes
    (Blender coords, after transform_apply) so build_spec can rebuild them as plain panes."""
    boxes = []
    for o in [o for o in bpy.context.scene.objects if o.type == "MESH" and o.name.startswith(prefix)]:
        cs = [o.matrix_world @ v.co for v in o.data.vertices]
        boxes.append((Vector([min(c[i] for c in cs) for i in range(3)]), Vector([max(c[i] for c in cs) for i in range(3)])))
        bpy.data.objects.remove(o, do_unlink=True)
    return boxes


def glass_object(name, boxes, color=(0.75, 0.9, 0.95), alpha=0.35):
    """One mesh of thin boxes (12 tris each) with its own material named '<name>-glass': the game
    makes every material whose name contains 'glass' transparent (scene-builder.ts, config glass_opacity)."""
    bm = bmesh.new()
    for lo, hi in boxes:
        c, s = (lo + hi) / 2, hi - lo
        bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(c) @ Matrix.Diagonal((max(s.x, 0.004), max(s.y, 0.004), max(s.z, 0.004), 1)))
    me = bpy.data.meshes.new(name + "-glass")
    bm.to_mesh(me)
    bm.free()
    mat = bpy.data.materials.new(name + "-glass")
    mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Alpha"].default_value = alpha
    bsdf.inputs["Roughness"].default_value = 0.2
    mat.blend_method = "BLEND"
    me.materials.append(mat)
    obj = bpy.data.objects.new(name + "-glass", me)
    bpy.context.collection.objects.link(obj)
    return obj


def keep_only(meshes, prefix):
    """Delete the mesh objects whose name does not start with `prefix`; returns the survivors."""
    out = []
    for o in meshes:
        if o.name.startswith(prefix):
            out.append(o)
        else:
            bpy.data.objects.remove(o, do_unlink=True)
    return out


def import_parts(src, glass=None, keep=None):
    reset()
    bpy.ops.import_scene.gltf(filepath=os.path.join(DEMO, src + ".glb"))
    if glass:
        for o in bpy.context.scene.objects:
            if o.type == "MESH":
                mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
        bpy.context.view_layer.update()
        import_parts.glass_boxes = split_glass(glass)
    meshes = [o for o in bpy.context.scene.objects if o.type == "MESH"]
    if keep:
        meshes = keep_only(meshes, keep)
    for o in meshes:
        mw = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = mw
    bpy.ops.object.select_all(action="DESELECT")
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    for o in list(bpy.context.scene.objects):
        if o.type != "MESH":
            bpy.data.objects.remove(o, do_unlink=True)
    if len(meshes) > 1:
        bpy.ops.object.join()
    return bpy.context.view_layer.objects.active


def tri_count(obj):
    return sum(max(len(p.vertices) - 2, 0) for p in obj.data.polygons)


def triangulate(obj):
    """Weld glTF seam splits first (UVs stay per-loop), so Decimate cannot open cracks along
    UV seams (story-006 measured ~4 400 open edges on the img-to-3d NPCs without it)."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    if bm.verts:
        cs = [v.co for v in bm.verts]
        diag = (Vector((max(c.x for c in cs), max(c.y for c in cs), max(c.z for c in cs)))
                - Vector((min(c.x for c in cs), min(c.y for c in cs), min(c.z for c in cs)))).length
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=max(diag * 1e-5, 1e-7))
    bmesh.ops.triangulate(bm, faces=bm.faces[:])
    bm.to_mesh(obj.data)
    bm.free()


def decimate(obj, max_tris):
    triangulate(obj)
    n = tri_count(obj)
    if not max_tris or n <= max_tris:
        return
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    m = obj.modifiers.new("dec", "DECIMATE")
    m.ratio = max_tris / n
    bpy.ops.object.modifier_apply(modifier=m.name)


def _mat_info(m):
    img, col = None, (0.8, 0.8, 0.8, 1.0)
    if m and m.use_nodes:
        for n in m.node_tree.nodes:
            if n.type == "TEX_IMAGE" and n.image:
                img = n.image
            if n.type == "BSDF_PRINCIPLED":
                col = tuple(n.inputs["Base Color"].default_value)
    return img, col


def palette_like(obj):
    for s in obj.material_slots:
        img, _ = _mat_info(s.material)
        if img is not None and max(img.size) > SMALL_TEX:
            return False
    return True


def _saturate(c, k):
    """Push a colour away from its grey by k (1 = unchanged); used for the toys (moodboard: saturated)."""
    m = (c[0] + c[1] + c[2]) / 3
    return tuple(min(1.0, max(0.0, m + (c[i] - m) * k)) for i in range(3))


def _vcol_material():
    mat = bpy.data.materials.new("vcol")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    node = nt.nodes.new("ShaderNodeVertexColor")
    node.layer_name = "Col"
    nt.links.new(node.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 1.0
    bsdf.inputs["Metallic"].default_value = 0.0
    return mat


def box_part(name, boxes):
    """Procedural part: boxes = [(cx, cy, cz, sx, sy, sz, (r, g, b))] in glTF axes, one vcol material.
    Used for the display-case frame and riser (the demo counter's frame is fused to its fixed proportions)."""
    bm = bmesh.new()
    layer = bm.loops.layers.color.new("Col")
    for cx, cy, cz, sx, sy, sz, col in boxes:
        r = bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(G(cx, cy, cz)) @ Matrix.Diagonal((sx, sz, sy, 1)))
        for f in {f for v in r["verts"] for f in v.link_faces}:
            for l in f.loops:
                l[layer] = (col[0], col[1], col[2], 1.0)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(_vcol_material())
    obj = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(obj)
    return obj


def to_vertex_color(obj, sat=1.0):
    """Bake each polygon's material (colour or palette-texel) into one corner colour layer."""
    me = obj.data
    infos = []
    for s in obj.material_slots:
        img, col = _mat_info(s.material)
        px = list(img.pixels) if img else None
        infos.append((img, col, px))
    uvl = me.uv_layers.active
    layer = me.color_attributes.new("Col", "FLOAT_COLOR", "CORNER")
    for p in me.polygons:
        img, col, px = infos[p.material_index] if infos else (None, (0.8, 0.8, 0.8, 1), None)
        c = col
        if img and px and uvl:
            us = [uvl.data[li].uv for li in p.loop_indices]
            u = sum(v[0] for v in us) / len(us)
            v = sum(v[1] for v in us) / len(us)
            w, h = img.size
            x = min(w - 1, max(0, int((u % 1.0) * w)))
            y = min(h - 1, max(0, int((v % 1.0) * h)))
            i = (y * w + x) * 4
            c = (px[i], px[i + 1], px[i + 2], 1.0)
        if sat != 1.0:
            c = (*_saturate(c, sat), 1.0)
        for li in p.loop_indices:
            layer.data[li].color = (c[0], c[1], c[2], 1.0)
    me.materials.clear()
    me.materials.append(_vcol_material())


def bbox(obj):
    vs = [v.co for v in obj.data.vertices]
    return (Vector((min(v.x for v in vs), min(v.y for v in vs), min(v.z for v in vs))),
            Vector((max(v.x for v in vs), max(v.y for v in vs), max(v.z for v in vs))))


def place(obj, part):
    """Yaw (about up), scale to metres, origin to floor-centre, then part pos (glTF axes) + extra yaw."""
    me = obj.data
    me.transform(Matrix.Rotation(math.radians(part.get("fix", 0)), 4, "Z"))
    if part.get("tilt"):  # lie a standing model on its back (bags on a shelf): turn about X
        me.transform(Matrix.Rotation(math.radians(part["tilt"]), 4, "X"))
    lo, hi = bbox(obj)
    sz = hi - lo
    if "size" in part:  # (w, h, d) glTF axes -> Blender (x, y=d, z=h)
        w, h, d = part["size"]
        S = Matrix.Diagonal((w / sz.x, d / sz.y, h / sz.z, 1))
    else:
        if "scale" in part:
            s = part["scale"]
        elif "height" in part:
            s = part["height"] / sz.z
        elif "width" in part:
            s = part["width"] / sz.x
        else:
            s = 1.0
        S = Matrix.Diagonal((s, s, s, 1))
    me.transform(S)
    lo, hi = bbox(obj)
    anchor = part.get("anchor", "bottom")
    zc = lo.z if anchor == "bottom" else (hi.z if anchor == "top" else (lo.z + hi.z) / 2)
    me.transform(Matrix.Translation((-(lo.x + hi.x) / 2, -(lo.y + hi.y) / 2, -zc)))
    me.transform(Matrix.Rotation(math.radians(part.get("yaw", 0)), 4, "Z"))
    x, y, z = part.get("pos", (0, 0, 0))
    me.transform(Matrix.Translation(G(x, y, z)))
    me.update()


def build_spec(spec):
    objs = []
    textured = False
    glass_obj = None
    extra_glass = []
    for part in spec["parts"]:
        if "boxes" in part:  # procedural vcol boxes (frame, riser)
            objs.append(box_part(spec["name"] + "-box", part["boxes"]))
            continue
        if "glass_boxes" in part:  # transparent panes, glTF-axis boxes ((cx,cy,cz),(sx,sy,sz))
            extra_glass += [(Vector(G(*c)) - Vector((s[0], s[2], s[1])) / 2, Vector(G(*c)) + Vector((s[0], s[2], s[1])) / 2)
                            for c, s in part["glass_boxes"]]
            continue
        obj = import_parts(part["src"], part.get("glass"), part.get("keep")) if not objs else None
        glass_boxes = import_parts.__dict__.pop("glass_boxes", None) if part.get("glass") else None
        if obj is None:
            # import into the existing scene: reuse import but keep earlier parts
            before = set(bpy.context.scene.objects)
            bpy.ops.import_scene.gltf(filepath=os.path.join(DEMO, part["src"] + ".glb"))
            new = [o for o in bpy.context.scene.objects if o not in before]
            meshes = [o for o in new if o.type == "MESH"]
            for o in meshes:
                mw = o.matrix_world.copy(); o.parent = None; o.matrix_world = mw
            bpy.ops.object.select_all(action="DESELECT")
            for o in meshes:
                o.select_set(True)
            bpy.context.view_layer.objects.active = meshes[0]
            bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
            for o in new:
                if o.type != "MESH":
                    bpy.data.objects.remove(o, do_unlink=True)
            if len(meshes) > 1:
                bpy.ops.object.join()
            obj = bpy.context.view_layer.objects.active
        decimate(obj, part.get("max_tris"))
        if palette_like(obj):
            to_vertex_color(obj, part.get("sat", 1.0))
        else:
            textured = True
        lo0, hi0 = bbox(obj)
        place(obj, part)
        if glass_boxes:
            # place() is a per-axis scale + translation here (no fix/yaw on the glass part): map the panes the same way
            assert not part.get("fix") and not part.get("yaw"), "glass part must not rotate"
            lo1, hi1 = bbox(obj)
            f = lambda v: Vector([lo1[i] + (v[i] - lo0[i]) * (hi1[i] - lo1[i]) / (hi0[i] - lo0[i]) for i in range(3)])  # noqa: E731
            glass_obj = glass_object(spec["name"], [(f(a), f(b)) for a, b in glass_boxes])
        objs.append(obj)
    if extra_glass:
        glass_obj = glass_object(spec["name"], extra_glass)
    if glass_obj:
        objs.append(glass_obj)  # joined last: material slot 2 = '<name>-glass'
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = spec["name"]
    obj.data.name = spec["name"]
    # every baked-vertex-colour part uses the same material: collapse them into one slot (1 draw call)
    slots = [i for i, sl in enumerate(obj.material_slots) if sl.material and sl.material.name.startswith("vcol")]
    if len(slots) > 1:
        for p in obj.data.polygons:
            if p.material_index in slots:
                p.material_index = slots[0]
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.material_slot_remove_unused()
    tex = spec.get("tex", 512)
    for img in bpy.data.images:
        if img.size[0] > tex or img.size[1] > tex:
            k = tex / max(img.size)
            img.scale(max(1, int(img.size[0] * k)), max(1, int(img.size[1] * k)))
            img.pack()
    for m in bpy.data.materials:  # img-to-3d exports can carry metallic=1, which renders black without an env map
        if m.use_nodes:
            for nd in m.node_tree.nodes:
                if nd.type == "BSDF_PRINCIPLED":
                    nd.inputs["Metallic"].default_value = 0.0
                    nd.inputs["Roughness"].default_value = 1.0
    for p in obj.data.polygons:
        p.use_smooth = textured  # img-to-3d (painted texture) meshes look faceted when flat-shaded
    n = tri_count(obj)
    print("PREP", spec["name"], "tris", n, "textured" if textured else "vcol")
    info = export_glb(os.path.join(MODELS, spec["name"] + ".glb"), animated=False)
    return info



# ---- story-007 (moodboard "Cua hang"): glass counter full of saturated toys, shelves packed with food bags.
# Camera is a dog's eye (0.45 m), so the case is 0.65 m tall: 0.30 m wood base + 0.35 m glass box above it.
_WOOD = (0.36, 0.22, 0.12)
_FRAME = (0.62, 0.62, 0.66)
_BAGS = ["vang", "xanh", "do", "tim", "cam", "la"]


def _counter_a():
    W, D, BASE, TOP = 2.0, 0.8, 0.30, 0.65
    parts = [
        dict(src="quay-kinh", keep="chan-quay", size=(W, BASE, D), max_tris=60),
        dict(boxes=[  # frame: 4 corner posts, top + bottom rails, rear riser for the back row of toys
            (x, (BASE + TOP) / 2, z, 0.035, TOP - BASE, 0.035, _FRAME) for x in (-0.98, 0.98) for z in (-0.38, 0.38)] + [
            (0, BASE + 0.01, 0.39, W - 0.02, 0.025, 0.03, _FRAME), (0, TOP - 0.012, 0.39, W - 0.02, 0.03, 0.03, _FRAME),
            (0, TOP - 0.012, -0.39, W - 0.02, 0.03, 0.03, _FRAME), (0, BASE + 0.07, -0.20, 1.9, 0.14, 0.34, _WOOD)]),
        dict(glass_boxes=[((0, (BASE + TOP) / 2, 0.395), (W - 0.04, TOP - BASE, 0.006)),
                          ((0, (BASE + TOP) / 2, -0.395), (W - 0.04, TOP - BASE, 0.006)),
                          ((-0.985, (BASE + TOP) / 2, 0), (0.006, TOP - BASE, D - 0.04)),
                          ((0.985, (BASE + TOP) / 2, 0), (0.006, TOP - BASE, D - 0.04)),
                          ((0, TOP - 0.003, 0), (W - 0.04, 0.006, D - 0.04))]),
    ]
    kinds = [("bong-cham-do", 2.5, 48), ("xuong-xanh", 1.8, 56), ("bong-soc", 2.5, 48), ("ga-cao-su", 0.75, 120),
             ("bong-cham-xanh", 2.5, 48), ("xuong-do", 1.8, 56), ("bong-gai-xanh", 2.3, 90), ("xuong-trang", 1.8, 56)]
    # rows: front (z +0.22) on the base, middle (z 0.0) on the base, back (z -0.22) on the riser
    rows = [(0.22, BASE, 10, 0), (0.0, BASE, 10, 3), (-0.22, BASE + 0.14, 9, 5)]
    n = 0
    for z, y, cnt, off in rows:
        for i in range(cnt):
            src, sc, tr = kinds[(i * 3 + off) % len(kinds)]
            x = -0.86 + i * (1.72 / (cnt - 1)) + (0.03 if (i % 2) else -0.03)
            parts.append(dict(src=src, scale=sc * (1.0 + 0.1 * ((i + n) % 3 - 1)), pos=(x, y, z + (0.03 if i % 2 else -0.03)),
                              yaw=(i * 47 + off * 31) % 360, max_tris=tr, sat=1.5))
        n += 1
    return parts


def _bag_shelf():
    """4 tiers x 5 slots of food bags (6 colours); slot 2 of tiers 1 and 3 holds two lying bags."""
    parts = [dict(src="ke-hang-go", size=(1.5, 2.0, 0.45), fix=180, max_tris=320)]
    tops = [0.085, 0.575, 1.065, 1.555]
    xs = [-0.55, -0.275, 0.0, 0.275, 0.55]
    k = 0
    for t, y0 in enumerate(tops):
        for i, x in enumerate(xs):
            if t % 2 == 1 and i == 2:
                for j in range(2):
                    parts.append(dict(src="bao-thuc-an-" + _BAGS[k % 6], scale=0.85, tilt=90, pos=(x, y0 + j * 0.115, 0.0),
                                      yaw=(5 if j else -4), max_tris=56, sat=1.3))
                    k += 1
            else:
                parts.append(dict(src="bao-thuc-an-" + _BAGS[k % 6], scale=0.85, pos=(x, y0, 0.0), max_tris=56, sat=1.3))
                k += 1
    return parts


def _floor_bags():
    """Big 20 kg-style bags on the floor (moodboard): 3 standing + 1 lying, 0.8 m tall."""
    return [dict(src="bao-thuc-an-" + c, scale=1.8, pos=pos, yaw=yaw, max_tris=56, sat=1.3) for c, pos, yaw in
            [("do", (-0.3, 0, 0.0), 8), ("vang", (0.3, 0, 0.05), -10), ("la", (0.0, 0, -0.3), 4)]] + [
        dict(src="bao-thuc-an-xanh", scale=1.8, tilt=90, pos=(0.0, 0.0, 0.28), yaw=80, max_tris=56, sat=1.3)]


# name, parts. Sizes are real-world metres; check them in the catalog render (render_catalog.py).
K = 0.554  # Quaternius kitchen unit scale -> 0.9 m counter height
SPECS = [
    # ---- kitchen
    dict(name="prop-tu-lanh", parts=[dict(src="kitchen-fridge", height=1.75, max_tris=400)]),
    dict(name="prop-tu-bep-2ngan", parts=[dict(src="kitchen-2-drawers", scale=K)]),
    dict(name="prop-tu-bep-3ngan", parts=[dict(src="kitchen-3-drawers", scale=K)]),
    dict(name="prop-bon-rua", parts=[dict(src="kitchen-sink", scale=K)]),
    dict(name="prop-bep-ga-doi", parts=[dict(src="bep-ga", width=0.72, max_tris=900)]),
    dict(name="prop-binh-gas", parts=[dict(src="binh-gas-3d", height=0.60, fix=180, max_tris=1100)]),
    dict(name="prop-phich-do", parts=[dict(src="phich-nuoc-do", height=0.35, fix=180, max_tris=1000)]),
    dict(name="prop-ke-treo-bep", parts=[dict(src="ke-treo-bep", width=1.3, max_tris=1100)]),
    dict(name="prop-chong-bat", parts=[dict(src="chong-bat-nhua", scale=1.3, max_tris=500)]),
    dict(name="prop-bat-inox", parts=[dict(src="bat-an-inox", scale=1.5, max_tris=300)]),
    dict(name="prop-ghe-nhua-do", parts=[dict(src="ghe-dau-do", scale=1.1, max_tris=450)]),
    dict(name="prop-ghe-nhua-xanh", parts=[dict(src="ghe-dau-xanh", scale=1.1, max_tris=450)]),
    dict(name="prop-ban-go", parts=[dict(src="ban-bep-go")]),
    dict(name="prop-lich", parts=[dict(src="lich-treo-tuong", scale=1.3, max_tris=200)]),
    dict(name="prop-am-tra", parts=[dict(src="am-tra-3d", height=0.2, fix=180, max_tris=700)]),
    dict(name="prop-cay-canh", parts=[dict(src="houseplant-3", height=0.7)]),
    dict(name="prop-cay-lon", parts=[dict(src="houseplant-1", height=0.8)]),
    # ---- living room
    dict(name="prop-sofa-go", parts=[dict(src="sofa-go", width=2.1, max_tris=700)]),
    dict(name="prop-ban-tra-go", parts=[dict(src="ban-tra-go", width=1.1)]),
    dict(name="prop-tu-tho", parts=[dict(src="tu-tho", height=1.5, max_tris=800)]),
    dict(name="prop-tivi-ke", parts=[
        dict(src="tu-tho", size=(1.2, 0.55, 0.5), max_tris=500),
        dict(src="tivi-crt", height=0.5, pos=(0, 0.55, 0), max_tris=500)]),
    dict(name="prop-quat-tran", parts=[dict(src="quat-tran", width=1.3, anchor="top", max_tris=600)]),
    dict(name="prop-binh-hoa", parts=[dict(src="binh-men-lam", height=0.45, max_tris=500)]),
    dict(name="prop-den-dung", parts=[dict(src="light-floor1", height=1.6)]),
    dict(name="prop-tham", parts=[dict(src="carpet-1", size=(3.0, 0.03, 2.2))]),
    dict(name="prop-cua-xep", parts=[dict(src="cua-xep-sat", height=2.15, max_tris=800)]),
    dict(name="prop-cua-chop", parts=[dict(src="cua-chop-xanh", height=2.15, max_tris=600)]),
    dict(name="prop-ghe-ban-go", parts=[dict(src="ban-ghe-go", scale=1.2, max_tris=900)]),
    dict(name="prop-dep-den", parts=[dict(src="dep-tong-den", scale=1.3, max_tris=300)]),
    dict(name="prop-ke-dep", parts=[dict(src="ke-dep", width=0.8, max_tris=500)]),
    # ---- pet shop
    dict(name="prop-quay-kinh", parts=[dict(src="quay-kinh", size=(2.0, 0.65, 0.8), max_tris=700)]),
    # glass display case (moodboard): panes = separate material '<name>-glass' (slot 2, transparent in game);
    # the toys sit INSIDE on the wooden base (top at y 0.39), nothing on the glass lid; rubber chickens ~0.15 m
    dict(name="prop-quay-do-choi-a", parts=_counter_a()),
    dict(name="prop-quay-do-choi-b", parts=[
        dict(src="quay-kinh", size=(2.0, 0.65, 0.8), max_tris=700),
        dict(src="bong-cham-xanh", scale=2.2, pos=(-0.8, 0.67, -0.1), max_tris=100),
        dict(src="bong-cham-do", scale=2.2, pos=(-0.3, 0.67, 0.2), max_tris=100),
        dict(src="bong-soc", scale=2.2, pos=(0.4, 0.67, -0.2), max_tris=100),
        dict(src="xuong-xanh", scale=1.6, pos=(-0.5, 0.67, 0.0), yaw=40, max_tris=250),
        dict(src="xuong-do", scale=1.6, pos=(0.1, 0.67, -0.25), yaw=100, max_tris=250),
        dict(src="ga-cao-su", scale=1.8, pos=(0.8, 0.67, 0.1), yaw=-20, max_tris=300),
        dict(src="ga-cao-su", scale=1.8, pos=(0.0, 0.67, 0.25), yaw=60, max_tris=300)]),
    dict(name="prop-ke-tui", parts=_bag_shelf()),
    dict(name="prop-bao-lon", parts=_floor_bags()),
    dict(name="prop-long-chim", parts=[dict(src="long-chim", height=0.5, max_tris=700)]),
    dict(name="prop-gia-day", parts=[dict(src="gia-day-dat", height=0.9, max_tris=700)]),
    # ---- people (static; the scene builder plays no clip when a model has none)
    # story-006: img-to-3d sources face glTF +Z and are normalised to ~2 m -> fix=180 turns them to -Z;
    # heights per PM review (person 1.65 m, thief crouched 1.45 m)
    dict(name="npc-chu-nha", tex=1024, parts=[dict(src="nv-chu-nha", height=1.65, fix=180, max_tris=4000)]),
    # bust behind the 1.0 m glass counter: real shoulder width 0.55 m (was 0.78 m), bottom tucked under the counter top
    dict(name="npc-chu-tiem", tex=1024, parts=[dict(src="nv-chu-tiem", width=0.55, pos=(0, 0.95, 0), fix=180, max_tris=4000)]),
    dict(name="npc-ten-trom", tex=1024, parts=[dict(src="nv-ten-trom", height=1.45, fix=180, max_tris=4000)]),
]
# bag models: fix the placeholder size arg (None) so a missing size falls back to scale
for s in SPECS:
    for p in s["parts"]:
        if p.get("size", 0) is None:
            del p["size"]

if __name__ == "__main__":
    only = [a.split("=")[1] for a in sys.argv if a.startswith("only=")]
    only = only[0].split(",") if only else None
    out = {}
    for s in SPECS:
        if only and s["name"] not in only:
            continue
        reset()
        out[s["name"]] = build_spec(s)
    finish(0)
