"""Dán màu từ ảnh nhiều góc lên một mesh (chiếu theo pháp tuyến), bake ra texture UV, xuất GLB.
Blender: blender -b --factory-startup -P bl_project.py -- <mesh.glb> <thư mục ảnh> <out.glb> [faces] [tex]
Thư mục ảnh: front.png left.png back.png right.png (RGBA, nền trong suốt), top.png (tuỳ chọn).
Quy ước như Hunyuan3D-2mv: front nhìn mặt trước, left = nhân vật quay mặt sang trái khung hình.
Mesh: trục cao là Z (Blender), mặt trước hướng -Y.
"""
import bpy, sys, os, time, mathutils
import numpy as np
args = sys.argv[sys.argv.index('--') + 1:]
src, imgdir, out = args[:3]
target_faces = int(args[3]) if len(args) > 3 else 150000
tex = int(args[4]) if len(args) > 4 else 2048
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=src)
obs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
bpy.ops.object.select_all(action='DESELECT')
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active = obs[0]
if len(obs) > 1: bpy.ops.object.join()
ob = bpy.context.view_layer.objects.active
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
nf = len(ob.data.polygons)
if nf > target_faces:
    m = ob.modifiers.new('dec', 'DECIMATE'); m.ratio = target_faces / nf
    bpy.ops.object.modifier_apply(modifier='dec')
bpy.ops.object.shade_smooth()
V = np.array([v.co[:] for v in ob.data.vertices]); lo, hi = V.min(0), V.max(0)
print('FACES', len(ob.data.polygons), 'BBOX', lo.round(3).tolist(), hi.round(3).tolist())

def load(k):
    p = os.path.join(imgdir, k + '.png')
    if not os.path.exists(p): return None
    im = bpy.data.images.load(p); im.colorspace_settings.name = 'sRGB'
    im.alpha_mode = 'CHANNEL_PACKED'                              # keep the bled colour under alpha=0 (no premultiply)
    w, h = im.size
    a = np.array(im.pixels[:]).reshape(h, w, 4)[::-1]          # hàng 0 = trên cùng
    ys, xs = np.where(a[..., 3] > 0.5)
    sel = a[..., 3] > 0.5
    avg = a[sel][:, :3].mean(0)                                   # mean colour of the subject, same encoding as im.pixels
    return im, w, h, xs.min(), xs.max(), ys.min(), ys.max(), avg

# view -> (ảnh, trục ngang của mesh, đảo ngang?, trục dọc, hướng pháp tuyến)
VIEWS = {'front': (0, False, 2, (0, -1, 0)), 'back': (0, True, 2, (0, 1, 0)),
         'left': (1, False, 2, (1, 0, 0)), 'right': (1, True, 2, (-1, 0, 0)),
         'top': (0, False, 1, (0, 0, 1))}
mat = bpy.data.materials.new('proj'); mat.use_nodes = True; nt = mat.node_tree; nt.nodes.clear()
def N(t, **k):
    n = nt.nodes.new(t)
    for a, b in k.items(): setattr(n, a, b)
    return n
def L(a, b): nt.links.new(a, b)
coord = N('ShaderNodeTexCoord'); sep = N('ShaderNodeSeparateXYZ'); L(coord.outputs['Object'], sep.inputs[0])
geo = N('ShaderNodeNewGeometry'); nsep = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Normal'], nsep.inputs[0])
def madd(src_, mul, add):
    n = N('ShaderNodeMath', operation='MULTIPLY_ADD'); L(src_, n.inputs[0]); n.inputs[1].default_value = mul; n.inputs[2].default_value = add; return n.outputs[0]
def lin(axis, flip, p0, p1, size, vflip):
    """toạ độ mesh trên trục axis -> toạ độ ảnh 0..1 (U, hoặc V nếu vflip) khớp bbox mesh với bbox ảnh"""
    a0, a1 = lo[axis], hi[axis]
    if flip: a0, a1 = a1, a0
    k = (p1 - p0) / (a1 - a0)                      # pixel / đơn vị
    # pixel = p0 + (x - a0) * k
    if not vflip: return madd(sep.outputs[axis], k / size, (p0 - a0 * k) / size)
    # V = 1 - pixel/size, hàng 0 ở trên; trục dọc tăng lên trên -> pixel giảm
    return madd(sep.outputs[axis], -k / size, 1 - (p0 - a0 * k) / size)
cols, ws = [], []
for k, (hax, hflip, vax, nrm) in VIEWS.items():
    r = load(k)
    if r is None: continue
    im, w, h, x0, x1, y0, y1, avg = r
    if k == 'front': front_avg = avg
    u = lin(hax, hflip, x0, x1, w, False)
    if k == 'top':   # dọc ảnh: trên = sau (+Y), dưới = trước (-Y)
        v = lin(vax, False, y1, y0, h, True)
    else:            # dọc ảnh: trên = đỉnh (+Z)
        v = lin(vax, False, y1, y0, h, True)
    c = N('ShaderNodeCombineXYZ'); L(u, c.inputs[0]); L(v, c.inputs[1])
    t = N('ShaderNodeTexImage', image=im, extension='EXTEND', interpolation='Cubic'); L(c.outputs[0], t.inputs[0])
    dp = N('ShaderNodeVectorMath', operation='DOT_PRODUCT'); L(geo.outputs['Normal'], dp.inputs[0]); dp.inputs[1].default_value = nrm
    mx = N('ShaderNodeMath', operation='MAXIMUM'); L(dp.outputs['Value'], mx.inputs[0]); mx.inputs[1].default_value = 0
    pw = N('ShaderNodeMath', operation='POWER'); L(mx.outputs[0], pw.inputs[0]); pw.inputs[1].default_value = 4.0 if k != 'top' else 6.0
    cols.append(t.outputs['Color']); ws.append(pw.outputs[0]); print('VIEW', k, (x0, x1, y0, y1))
# Fallback so surfaces that no photo faces (back, flanks when only a front view is given) get the subject's mean
# colour instead of black. Weight is small, so photographed areas are barely affected.
FLOOR = 0.04
fb_img = bpy.data.images.new('fallback', 1, 1); fb_img.colorspace_settings.name = 'sRGB'
fb_img.pixels = [float(front_avg[0]), float(front_avg[1]), float(front_avg[2]), 1.0]
fb_tex = N('ShaderNodeTexImage', image=fb_img, interpolation='Closest')
fb_w = N('ShaderNodeValue'); fb_w.outputs[0].default_value = FLOOR
cols.append(fb_tex.outputs['Color']); ws.append(fb_w.outputs[0])
acc = wsum = None
for c_, w_ in zip(cols, ws):
    vm = N('ShaderNodeVectorMath', operation='SCALE'); L(c_, vm.inputs[0]); L(w_, vm.inputs[3])
    if acc is None: acc, wsum = vm.outputs[0], w_
    else:
        a = N('ShaderNodeVectorMath', operation='ADD'); L(acc, a.inputs[0]); L(vm.outputs[0], a.inputs[1]); acc = a.outputs[0]
        s = N('ShaderNodeMath', operation='ADD'); L(wsum, s.inputs[0]); L(w_, s.inputs[1]); wsum = s.outputs[0]
sm = N('ShaderNodeMath', operation='MAXIMUM'); L(wsum, sm.inputs[0]); sm.inputs[1].default_value = 1e-4
inv = N('ShaderNodeMath', operation='DIVIDE'); inv.inputs[0].default_value = 1; L(sm.outputs[0], inv.inputs[1])
fin = N('ShaderNodeVectorMath', operation='SCALE'); L(acc, fin.inputs[0]); L(inv.outputs[0], fin.inputs[3])
bsdf = N('ShaderNodeBsdfPrincipled'); outn = N('ShaderNodeOutputMaterial'); L(bsdf.outputs[0], outn.inputs[0])
L(fin.outputs[0], bsdf.inputs['Base Color'])
ob.data.materials.clear(); ob.data.materials.append(mat)
# UV + bake màu
t0 = time.time()
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.003)
bpy.ops.object.mode_set(mode='OBJECT')
img = bpy.data.images.new('albedo', tex, tex); img.colorspace_settings.name = 'sRGB'
tn = N('ShaderNodeTexImage', image=img); nt.nodes.active = tn
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = 4
sc.render.bake.use_pass_direct = False; sc.render.bake.use_pass_indirect = False; sc.render.bake.use_pass_color = True; sc.render.bake.margin = 8
bpy.ops.object.bake(type='DIFFUSE'); print('BAKE', round(time.time() - t0, 1), 's')
img.filepath_raw = os.path.splitext(out)[0] + '_albedo.png'; img.file_format = 'PNG'; img.save()
m2 = bpy.data.materials.new('albedo'); m2.use_nodes = True; n2 = m2.node_tree
b2 = n2.nodes['Principled BSDF']; ti = n2.nodes.new('ShaderNodeTexImage'); ti.image = img
n2.links.new(ti.outputs['Color'], b2.inputs['Base Color']); b2.inputs['Roughness'].default_value = 0.85
ob.data.materials.clear(); ob.data.materials.append(m2)
bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True)
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True)
print('DONE', out, os.path.getsize(out))
sys.stdout.flush(); os._exit(0)
