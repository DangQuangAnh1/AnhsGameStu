"""EEVEE previews for story 005: a catalog of the prepared props, and full scenes
(shell + props + NPC from data/scenes/<id>.json, dog stand-in) from an iso view and a dog-eye view.

blender --background --factory-startup --python tools/assets/preview_scene.py -- catalog
blender --background --factory-startup --python tools/assets/preview_scene.py -- scene=kitchen
"""
import os, sys, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *


def setup(res, bg=(0.85, 0.88, 0.9), strength=1.0):
    reset()
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.image_settings.file_format = "PNG"
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (*bg, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = strength
    sc.world = w
    sd = bpy.data.lights.new("sun", "SUN")
    sd.energy = 2.5
    sd.use_shadow = False
    so = bpy.data.objects.new("sun", sd)
    so.rotation_euler = (math.radians(50), math.radians(10), math.radians(30))
    bpy.context.collection.objects.link(so)
    fd = bpy.data.lights.new("fill", "SUN")
    fd.energy = 1.6
    fd.use_shadow = False
    fo = bpy.data.objects.new("fill", fd)
    fo.rotation_euler = (math.radians(55), 0, math.radians(215))
    bpy.context.collection.objects.link(fo)
    cd = bpy.data.cameras.new("cam")
    cam = bpy.data.objects.new("cam", cd)
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    return cam, cd


def add_glb(name, pos=(0, 0, 0), yaw=0.0):
    path = os.path.join(MODELS, name + ".glb")
    if not os.path.exists(path):
        print("MISSING", name)
        return None
    before = set(bpy.context.scene.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.context.scene.objects if o not in before]
    root = bpy.data.objects.new("r-" + name, None)
    bpy.context.collection.objects.link(root)
    root.location = G(*pos)
    root.rotation_euler = (0, 0, math.radians(yaw))
    for o in new:
        if o.parent is None:
            o.parent = root
    return root


def shot(cam, cd, path, loc, target, lens):
    cd.lens = lens
    cd.clip_end = 300
    cam.location = Vector(loc)
    cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


def catalog(names=None, tag="page", per=15):
    if not names:
        names = sorted(os.path.basename(p)[:-4] for p in glob.glob(os.path.join(MODELS, "prop-*.glb")) + glob.glob(os.path.join(MODELS, "npc-*.glb")))
    out = os.path.join(EVIDENCE, "catalog")
    os.makedirs(out, exist_ok=True)
    tm = bpy.data.materials.new("txt") if False else None
    for page in range(0, len(names), per):
        cam, cd = setup((1500, 900))
        cd.type = "ORTHO"
        chunk = names[page:page + per]
        cols = 5
        txt = bpy.data.materials.new("txt")
        txt.diffuse_color = (0, 0, 0, 1)
        for i, n in enumerate(chunk):
            r, c = divmod(i, cols)
            add_glb(n, (c * 3.2, 0, -r * 2.8))
            bpy.ops.object.text_add(location=G(c * 3.2 - 1.3, 0.0, -r * 2.8 + 1.2), rotation=(math.radians(90), 0, 0))
            t = bpy.context.object
            t.data.body = n
            t.data.size = 0.2
            t.data.materials.append(txt)
        rows = (len(chunk) + cols - 1) // cols
        cd.ortho_scale = 17.5
        cx, cz = 2 * 3.2, -(rows - 1) * 1.4
        shot(cam, cd, os.path.join(out, "%s%d.png" % (tag, page // per + 1)),
             G(cx, 12, cz + 22), G(cx, 0.9, cz), 50)
    finish(0)


def scene(sid):
    with open(os.path.join(SCENES, sid + ".json"), encoding="utf-8") as f:
        d = json.load(f)
    res = (640, 400)
    bgh = d.get("background", "#CFE8F5").lstrip("#")
    bg = srgb_to_lin(bgh)
    cam, cd = setup(res, bg=bg, strength=0.9)
    add_glb(d["shell"])
    for p in d.get("props", []):
        add_glb(p["asset"], p["position"], p.get("yawDeg", 0))
    npc = d.get("npc", {}).get("asset")
    if npc:
        o = d["spawns"]["owner"]
        add_glb(npc, (o["x"], 0, o["z"]), o.get("yawDeg", 0))
    dg = d["spawns"]["dog"]
    dog = add_glb("char-chanh-vang", (dg["x"], 0, dg["z"]), dg.get("yawDeg", 0))
    w = d["walkable"]
    cx, cz = (w["minX"] + w["maxX"]) / 2, (w["minZ"] + w["maxZ"]) / 2
    span = max(w["maxX"] - w["minX"], w["maxZ"] - w["minZ"])
    out = os.path.join(EVIDENCE, d["shell"])
    os.makedirs(out, exist_ok=True)
    c = Vector(G(cx, 0.8, cz))
    for n, az, el in d.get("_preview", {}).get("iso", [("iso", 25, 55), ("iso2", -35, 50)]):
        a, e = math.radians(az), math.radians(el)
        loc = c + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * span * 1.35
        shot(cam, cd, os.path.join(out, "scene-" + n + ".png"), loc, c, 35)
    for ch in dog.children_recursive:
        ch.hide_render = True  # the dog stand-in is only for the iso views
    yaw = math.radians(dg.get("yawDeg", 0))
    fx, fz = -math.sin(yaw), -math.cos(yaw)
    eye = (dg["x"], 0.5, dg["z"])
    for n, dyaw, dist in d.get("_preview", {}).get("eyes", [("dogeye", 0, 6)]):
        y2 = yaw + math.radians(dyaw)
        tgt = (dg["x"] - math.sin(y2) * dist, 0.9, dg["z"] - math.cos(y2) * dist)
        shot(cam, cd, os.path.join(out, "scene-" + n + ".png"), G(*eye), G(*tgt), 22)
    finish(0)


if __name__ == "__main__":
    args = [a for a in sys.argv if a == "catalog" or a.startswith("scene=")]
    only = [a.split("=")[1] for a in sys.argv if a.startswith("names=")]
    if args and args[0] == "catalog":
        catalog(only[0].split(",") if only else None, "sel" if only else "page")
    elif args:
        scene(args[0].split("=")[1])
    finish(0)
