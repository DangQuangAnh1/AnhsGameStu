"""Add 3D eyes to an img-to-3d dog glb. Projected photo textures smear when the photo is a 3/4 view, so eyes are
placed as geometry, symmetric about the head centre found from the ear tips.
Blender: blender -b --factory-startup -P add_eyes.py -- <in.glb> <out.glb> <drop> <spacing> <size> <iris-hex> [squint]
  drop    eye height below the ear tips, as a fraction of the model height
  spacing distance between the eyes, as a fraction of the ear-tip span
  size    eye width, as a fraction of the model height
  squint  optional: 0..1, flattens the eye (1 = thin slit)
Mesh orientation after glTF import: up = +Z, the dog faces -Y.
"""
import bpy, sys, os
import numpy as np
from mathutils import Vector
a = sys.argv[sys.argv.index('--') + 1:]
src, out = a[0], a[1]
drop, spacing, size = float(a[2]), float(a[3]), float(a[4])
iris = tuple(int(a[5].lstrip('#')[i:i + 2], 16) / 255 for i in (0, 2, 4))
squint = float(a[6]) if len(a) > 6 else 0.0
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
body = [o for o in bpy.context.scene.objects if o.type == 'MESH'][0]
mw = body.matrix_world
V = np.array([(mw @ v.co)[:] for v in body.data.vertices])
zmax, zmin = V[:, 2].max(), V[:, 2].min(); H = zmax - zmin
tips = V[V[:, 2] > zmax - 0.06 * H]                       # the two ear tips
left, right = tips[tips[:, 0] < np.median(tips[:, 0])], tips[tips[:, 0] >= np.median(tips[:, 0])]
xl, xr = left[:, 0].mean(), right[:, 0].mean()
cx, span = (xl + xr) / 2, abs(xr - xl)
ez = zmax - drop * H
dg = bpy.context.evaluated_depsgraph_get()
def material(name, rgb, rough):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*[c ** 2.2 for c in rgb], 1); b.inputs['Roughness'].default_value = rough
    return m
m_iris, m_pupil, m_hi = material('eye_iris', iris, 0.2), material('eye_pupil', (0.02, 0.02, 0.02), 0.1), material('eye_hi', (1, 1, 1), 0.0)
def sphere(name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1, location=loc)
    o = bpy.context.active_object; o.name = name; o.scale = scale
    o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    return o
w = size * H
for s, nm in ((-1, 'L'), (1, 'R')):
    ex = cx + s * span * spacing / 2
    hit, loc, nrm, idx, ob, mat = bpy.context.scene.ray_cast(dg, Vector((ex, -10, ez)), Vector((0, 1, 0)))
    if not hit:
        print('NO HIT for eye', nm); continue
    n = nrm.normalized()
    c = loc + n * (w * 0.12)                               # slightly proud of the skin
    ry = w * 0.5 * (1 - 0.7 * squint)
    sphere('eye' + nm, c, (w * 0.5, w * 0.34, ry), m_iris)
    sphere('pupil' + nm, c + Vector((0, -w * 0.20, 0)), (w * 0.26, w * 0.16, ry * 0.62), m_pupil)
    sphere('glint' + nm, c + Vector((s * w * 0.10, -w * 0.30, ry * 0.30)), (w * 0.07, w * 0.05, w * 0.07), m_hi)
    print('EYE', nm, [round(x, 3) for x in c])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True)
print('DONE', out, os.path.getsize(out))
sys.stdout.flush(); os._exit(0)
