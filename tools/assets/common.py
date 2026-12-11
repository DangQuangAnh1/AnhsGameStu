"""Shared bpy helpers for the Paw-spective procedural asset generators.

Run inside Blender 4.2 (headless). Every asset is built from primitives with
bmesh, flat-coloured from a <= 32 colour palette baked into one tiny
nearest-filtered palette texture (each face's UV points at one palette cell),
one material per asset, flat shading, origin at the feet, metres.

Axis convention (Blender Z-up -> glTF Y-up by the exporter):
  * Blender +Z -> glTF +Y (up); Blender +Y (model front) -> glTF -Z.
  * Models FACE BLENDER +Y == glTF -Z, which is the game's "forward at yaw 0".
"""
import bpy
import bmesh
import math
import os
import sys
import json
from mathutils import Vector, Matrix, Euler

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
MODELS = os.path.join(ROOT, "assets", "models")
EVIDENCE = os.path.join(ROOT, "production", "qa", "evidence", "assets")
SCENES = os.path.join(ROOT, "data", "scenes")

# Art bible Section 4 core palette + world colours + a few derived tones.
PAL = {
    "ink": "2E2118", "cream": "FFF8EC", "brown": "8B5A3C", "brick": "B9563F",
    "sun": "FFD166", "sun_cream": "FFE9A8", "orange": "E0703A", "sun_shadow": "C4561F",
    "maroon": "7E3626", "beige": "EADBC3", "wood": "C98A5B", "mint": "BFE3CC",
    "mint2": "A9D4BA", "floor": "E2D2B0", "floor2": "D4C29A", "grass": "8CC36A",
    "grass2": "7DB45C", "sky": "CFE8F5", "rim": "F7D9A8", "navy": "26314F",
    "navy2": "1F2944", "night": "2D2433", "skin": "E3B48A", "wood_dark": "A8703F",
    "tan": "C9B08A", "leaf": "A9D98A", "roof": "A8472F", "stone": "CFC3AE",
    "steel": "B7B2A8", "dark": "4A3A2E", "white": "F4EFE4", "sack": "B79A6A",
}

PAL_COLS, PAL_ROWS, CELL = 8, 4, 8  # 8x4 cells (32 colours), 8 px per cell -> 64x32


def srgb_to_lin(h):
    r = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return tuple((c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4) for c in r)


def reset():
    """Empty the scene and all datablocks."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.fps = 24


def _rot_m(rot_deg):
    return Euler([math.radians(a) for a in rot_deg], "XYZ").to_matrix().to_4x4()


class Builder:
    """Collects primitives into one bmesh with per-face palette colours and optional bone weights."""

    def __init__(self, name, bones=None):
        self.name = name
        self.bm = bmesh.new()
        self.pal = self.bm.faces.layers.int.new("pal")
        self.colors = []
        self.groups = [b[0] for b in bones] if bones else []
        self.dv = self.bm.verts.layers.deform.verify() if bones else None

    def ci(self, color):
        if color not in PAL:
            raise KeyError(color)
        if color not in self.colors:
            self.colors.append(color)
            if len(self.colors) > PAL_COLS * PAL_ROWS:
                raise RuntimeError("more than 32 colours in " + self.name)
        return self.colors.index(color)

    def _finish_prim(self, verts, color, bone, color_fn):
        faces = {f for v in verts for f in v.link_faces}
        for f in faces:
            c = color
            if color_fn:
                c = color_fn(f.calc_center_median(), f.normal) or color
            f[self.pal] = self.ci(c)
        if bone is not None:
            gi = self.groups.index(bone)
            for v in verts:
                v[self.dv][gi] = 1.0
        return faces

    def prim(self, kind, center, size, color, rot=(0, 0, 0), bone=None, segs=8, rings=5,
             taper=1.0, color_fn=None):
        """Add a primitive. size = full extents (x, y, z) before rotation.

        kind: box | sphere | cyl (axis Z, `taper` = top radius / bottom radius).
        """
        M = Matrix.Translation(center) @ _rot_m(rot) @ Matrix.Diagonal((size[0], size[1], size[2], 1.0))
        if kind == "box":
            r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        elif kind == "sphere":
            r = bmesh.ops.create_uvsphere(self.bm, u_segments=segs, v_segments=rings, radius=0.5, matrix=M)
        elif kind == "cyl":
            r = bmesh.ops.create_cone(self.bm, cap_ends=True, cap_tris=False, segments=segs,
                                      radius1=0.5, radius2=0.5 * taper, depth=1.0, matrix=M)
        else:
            raise ValueError(kind)
        return self._finish_prim(r["verts"], color, bone, color_fn)

    def limb(self, a, b, r0, r1, color, bone=None, segs=6, color_fn=None, cap_extra=0.0):
        """Frustum from point a (radius r0) to point b (radius r1)."""
        a, b = Vector(a), Vector(b)
        d = b - a
        L = d.length
        q = d.to_track_quat("Z", "Y")
        M = Matrix.Translation((a + b) / 2) @ q.to_matrix().to_4x4() @ Matrix.Diagonal((1, 1, L + cap_extra, 1))
        r = bmesh.ops.create_cone(self.bm, cap_ends=True, cap_tris=False, segments=segs,
                                  radius1=r0, radius2=max(r1, 0.0005), depth=1.0, matrix=M)
        return self._finish_prim(r["verts"], color, bone, color_fn)

    def quad(self, pts, color, toward=None, bone=None):
        """One polygon (3+ points). `toward` is a direction the front should face."""
        vs = [self.bm.verts.new(Vector(p)) for p in pts]
        f = self.bm.faces.new(vs)
        if toward is not None:
            f.normal_update()
            if f.normal.dot(Vector(toward)) < 0:
                f.normal_flip()
        f[self.pal] = self.ci(color)
        if bone is not None:
            gi = self.groups.index(bone)
            for v in vs:
                v[self.dv][gi] = 1.0
        return f

    def build(self, material_name=None):
        """Finish: UVs from palette, mesh object, vertex groups, flat shading, material."""
        bm = self.bm
        uv = bm.loops.layers.uv.new("UVMap")
        for f in bm.faces:
            i = f[self.pal]
            u = ((i % PAL_COLS) + 0.5) / PAL_COLS
            v = ((i // PAL_COLS) + 0.5) / PAL_ROWS
            for l in f.loops:
                l[uv].uv = (u, v)
        bm.normal_update()
        mesh = bpy.data.meshes.new(self.name)
        bm.to_mesh(mesh)
        bm.free()
        for p in mesh.polygons:
            p.use_smooth = False
        obj = bpy.data.objects.new(self.name, mesh)
        bpy.context.collection.objects.link(obj)
        for g in self.groups:
            obj.vertex_groups.new(name=g)
        mesh.materials.append(make_material(material_name or self.name, self.colors))
        self.obj = obj
        return obj


def make_material(name, colors):
    import zlib, struct, tempfile
    w, h = PAL_COLS * CELL, PAL_ROWS * CELL
    rows = []
    for y in range(h):  # PNG rows top-down; palette row 0 is at the BOTTOM (UV v small)
        pr = (h - 1 - y) // CELL
        row = bytearray([0])
        for x in range(w):
            idx = pr * PAL_COLS + (x // CELL)
            hx = PAL[colors[idx]] if idx < len(colors) else "000000"
            row += bytes(int(hx[i:i + 2], 16) for i in (0, 2, 4))
        rows.append(bytes(row))
    def chunk(t, d):
        c = struct.pack(">I", len(d)) + t + d
        return c + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)) + \
        chunk(b"IDAT", zlib.compress(b"".join(rows))) + chunk(b"IEND", b"")
    tp = os.path.join(tempfile.gettempdir(), name + "-palette.png")
    with open(tp, "wb") as f:
        f.write(png)
    img = bpy.data.images.load(tp)
    img.name = name + "-palette"
    img.colorspace_settings.name = "sRGB"
    img.pack()
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img
    tex.interpolation = "Closest"
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.nodes.active = tex
    bsdf.inputs["Roughness"].default_value = 1.0
    bsdf.inputs["Metallic"].default_value = 0.0
    return mat


# ---------------------------------------------------------------- armature / animation
def make_armature(name, bones):
    """bones: list of (name, parent|None, head, tail); parents listed before children."""
    arm = bpy.data.armatures.new(name)
    obj = bpy.data.objects.new(name, arm)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    for n, p, h, t in bones:
        eb = arm.edit_bones.new(n)
        eb.head = Vector(h)
        eb.tail = Vector(t)
        if p:
            eb.parent = arm.edit_bones[p]
    bpy.ops.object.mode_set(mode="OBJECT")
    return obj


def bind(mesh_obj, arm_obj):
    mesh_obj.parent = arm_obj
    mod = mesh_obj.modifiers.new("Armature", "ARMATURE")
    mod.object = arm_obj


def key_pose(arm, frame, rots=None, locs=None):
    """Key EVERY bone at `frame`. rots: {bone: [((ax,ay,az), deg), ...]} world-axis rotations
    (applied in list order about the bone head); locs: {bone: Vector} world-space offset."""
    rots = rots or {}
    locs = locs or {}
    for pb in arm.pose.bones:
        pb.rotation_mode = "QUATERNION"
        R = pb.bone.matrix_local.to_3x3()
        W = Matrix.Identity(3)
        for axis, deg in rots.get(pb.name, []):
            W = Matrix.Rotation(math.radians(deg), 3, Vector(axis)) @ W
        pb.rotation_quaternion = (R.inverted() @ W @ R).to_quaternion()
        pb.location = R.inverted() @ Vector(locs.get(pb.name, (0, 0, 0)))
        pb.keyframe_insert("rotation_quaternion", frame=frame)
        pb.keyframe_insert("location", frame=frame)


X, Y, Z = (1, 0, 0), (0, 1, 0), (0, 0, 1)


def add_clip(arm, name, keys):
    """keys: {frame: (rots, locs)} -> a stepped (CONSTANT) action pushed to its own NLA track."""
    ad = arm.animation_data_create()
    act = bpy.data.actions.new(name)
    act.use_fake_user = True
    ad.action = act
    for fr in sorted(keys):
        rots, locs = keys[fr]
        key_pose(arm, fr, rots, locs)
    for fc in act.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "CONSTANT"
    start = int(min(keys))
    tr = ad.nla_tracks.new()
    tr.name = name
    tr.strips.new(name, start, act)
    ad.action = None
    # back to rest
    for pb in arm.pose.bones:
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)
    return act


def show_clip(arm, name, frame):
    """Pose the rig at `frame` of clip `name` (for preview renders)."""
    ad = arm.animation_data
    ad.action = bpy.data.actions[name]
    for t in ad.nla_tracks:
        t.mute = True
    bpy.context.scene.frame_set(frame)
    bpy.context.view_layer.update()


def clear_clip(arm):
    ad = arm.animation_data
    ad.action = None
    for t in ad.nla_tracks:
        t.mute = False


# ---------------------------------------------------------------- export / render / report
def export_glb(path, animated=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    kw = dict(filepath=path, export_format="GLB", use_selection=False, export_apply=False,
              export_yup=True, export_cameras=False, export_lights=False,
              export_texcoords=True, export_normals=True, export_image_format="AUTO",
              export_animations=animated)
    if animated:
        kw.update(export_animation_mode="NLA_TRACKS", export_force_sampling=False,
                  export_skins=True)
    bpy.ops.export_scene.gltf(**kw)
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import glb_info
    info = glb_info.info(path)
    print("GLB_INFO", json.dumps(info))
    return info


def render_shots(outdir, shots, size=(400, 400), bg="FFF8EC"):
    """shots: list of (name, camera_location, target, focal_length_mm)."""
    os.makedirs(outdir, exist_ok=True)
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_WORKBENCH"
    sc.render.resolution_x, sc.render.resolution_y = size
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = "PNG"
    sh = sc.display.shading
    sh.light = "STUDIO"
    sh.color_type = "TEXTURE"
    sh.show_specular_highlight = False
    sh.show_object_outline = True
    sh.object_outline_color = (0.18, 0.13, 0.09)
    sc.view_settings.view_transform = "Standard"
    world = bpy.data.worlds.new("preview")
    world.color = srgb_to_lin(bg)
    sc.world = world
    cd = bpy.data.cameras.new("cam")
    cam = bpy.data.objects.new("cam", cd)
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    for name, loc, target, lens in shots:
        cd.lens = lens
        cd.clip_end = 200
        cam.location = Vector(loc)
        cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
        sc.render.filepath = os.path.join(outdir, name + ".png")
        bpy.ops.render.render(write_still=True)


def orbit_shots(center, dist, lens=50, elev=12, names=None):
    """Five character views around `center` (model faces +Y): front, back, left, right, 3q."""
    c = Vector(center)
    out = []
    for n, az in (("front", 0), ("back", 180), ("left", 270), ("right", 90), ("3q", 35)):
        a, e = math.radians(az), math.radians(elev)
        loc = c + Vector((math.sin(a) * math.cos(e), math.cos(a) * math.cos(e), math.sin(e))) * dist
        out.append((n, loc, c, lens))
    return out


def write_json(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")


def finish(code=0):
    sys.stdout.flush()
    sys.stderr.flush()
    os._exit(code)
