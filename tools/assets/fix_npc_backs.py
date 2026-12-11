"""Story 007 fix: img-to-3d NPCs only had the FRONT projected; the back/sides of the atlas are a flat
brown fill. For every triangle that does not face the front (normal.y <= SIDE in Blender axes) we
repaint its atlas texels with the colour of the nearest front-facing surface point at the same
(x, height) - i.e. the front picture mirrored onto the back - and force the back of the head to dark hair.
Run: blender --background --factory-startup --python tools/assets/fix_npc_backs.py [-- only=npc-chu-nha]
Reads/writes assets/models/<name>.glb (back up first!). Front = glTF -Z, origin on the floor."""
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import numpy as np
from mathutils import kdtree

SPECS = {  # head_frac: height fraction above which the back is hair; hair: linear RGB
    "npc-chu-nha": dict(head=0.865, hair=(0.004, 0.003, 0.003)),
    "npc-chu-tiem": dict(head=0.68, hair=(0.004, 0.003, 0.003)),   # origin pos 0.95 -> uses bbox fractions
    "npc-ten-trom": dict(head=0.78, hair=(0.01, 0.012, 0.03)),
}
SIDE = 0.40


def fix(name, head, hair):
    reset()
    path = os.path.join(MODELS, name + ".glb")
    bpy.ops.import_scene.gltf(filepath=path)
    obj = next(o for o in bpy.context.scene.objects if o.type == "MESH")
    mw = obj.matrix_world.copy(); obj.parent = None; obj.matrix_world = mw
    bpy.ops.object.select_all(action="DESELECT"); obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    me = obj.data
    img = next(n.image for n in me.materials[0].node_tree.nodes if n.type == "TEX_IMAGE")
    W, H = img.size
    px = np.empty(W * H * 4, dtype=np.float32); img.pixels.foreach_get(px); px = px.reshape(H, W, 4)
    uv = me.uv_layers.active.data
    co = [v.co.copy() for v in me.vertices]
    zs = [c.z for c in co]; z0, z1 = min(zs), max(zs)
    xs = [c.x for c in co]; xc = (min(xs) + max(xs)) / 2
    def samp(u, v):
        return px[min(H - 1, max(0, int(v * H))), min(W - 1, max(0, int(u * W))), :3].copy()
    tris = []
    front = []
    for p in me.polygons:
        if len(p.loop_indices) != 3:
            continue
        ls = list(p.loop_indices)
        P = [co[me.loops[l].vertex_index] for l in ls]
        UV = [uv[l].uv.copy() for l in ls]
        if p.normal.y > SIDE:
            cu = sum(u[0] for u in UV) / 3; cv = sum(u[1] for u in UV) / 3
            c = (P[0] + P[1] + P[2]) / 3
            front.append((c, samp(cu, cv)))
            for i in range(3):
                j = (i + 1) % 3
                front.append(((P[i] + P[j]) / 2, samp((UV[i][0] + UV[j][0]) / 2, (UV[i][1] + UV[j][1]) / 2)))
        else:
            tris.append((P, UV))
    kd = kdtree.KDTree(len(front))
    for i, (c, _) in enumerate(front):
        kd.insert((c.x, 0.0, c.z), i)
    kd.balance()
    rng = np.random.default_rng(7)
    hz = z0 + (z1 - z0) * head
    n = 0
    for P, UV in tris:
        us = np.array([[u[0] * W, u[1] * H] for u in UV])
        x0 = int(max(0, np.floor(us[:, 0].min() - 2))); x1 = int(min(W - 1, np.ceil(us[:, 0].max() + 2)))
        y0 = int(max(0, np.floor(us[:, 1].min() - 2))); y1 = int(min(H - 1, np.ceil(us[:, 1].max() + 2)))
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + 0.5, np.arange(y0, y1 + 1) + 0.5)
        d = (us[1, 1] - us[2, 1]) * (us[0, 0] - us[2, 0]) + (us[2, 0] - us[1, 0]) * (us[0, 1] - us[2, 1])
        if abs(d) < 1e-9:
            continue
        a = ((us[1, 1] - us[2, 1]) * (gx - us[2, 0]) + (us[2, 0] - us[1, 0]) * (gy - us[2, 1])) / d
        b = ((us[2, 1] - us[0, 1]) * (gx - us[2, 0]) + (us[0, 0] - us[2, 0]) * (gy - us[2, 1])) / d
        c = 1 - a - b
        m = (a >= -0.08) & (b >= -0.08) & (c >= -0.08)
        for yy, xx in zip(*np.nonzero(m)):
            aa, bb, cc = a[yy, xx], b[yy, xx], c[yy, xx]
            pos = P[0] * aa + P[1] * bb + P[2] * cc
            _, idx, _ = kd.find((pos.x, 0.0, pos.z))
            col = front[idx][1].copy()
            if pos.z > hz:
                col = np.array(hair, dtype=np.float32)
            col = col * (1 + rng.uniform(-0.06, 0.06))
            px[y0 + yy, x0 + xx, :3] = np.clip(col, 0, 1)
            n += 1
    img.pixels.foreach_set(px.reshape(-1)); img.update(); img.pack()
    print("FIX", name, "back tris", len(tris), "texels", n)
    export_glb(path, animated=False)


if __name__ == "__main__":
    only = [a.split("=")[1] for a in sys.argv if a.startswith("only=")]
    only = only[0].split(",") if only else list(SPECS)
    for k in only:
        fix(k, **SPECS[k])
    sys.stdout.flush()
    finish(0)
