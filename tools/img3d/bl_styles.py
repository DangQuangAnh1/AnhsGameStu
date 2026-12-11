"""Render một mô hình .glb theo nhiều phong cách để so sánh nhìn (demo phong cách Blender).
blender -b --factory-startup -P bl_styles.py -- <model.glb> <ảnh ra .png> <style> [hdri.hdr] [kích thước]
style: realistic | clay | toon | lowpoly | night
"""
import bpy, sys, math, os, mathutils
a_ = sys.argv[sys.argv.index('--') + 1:]
glb, out, style = a_[:3]
hdri = a_[3] if len(a_) > 3 else ''
SIZE = int(a_[4]) if len(a_) > 4 else 800
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
obs = [o for o in sc.objects if o.type == 'MESH']; ob = obs[0]
pts = [o.matrix_world @ mathutils.Vector(c) for o in obs for c in o.bound_box]
lo = mathutils.Vector([min(p[i] for p in pts) for i in range(3)]); hi = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
ctr = (lo + hi) / 2; Hh = hi.z - lo.z
orig_mat = ob.data.materials[0]
def N(nt, t, **k):
    n = nt.nodes.new(t)
    for a, b in k.items(): setattr(n, a, b)
    return n
def albedo_node(nt):
    t = N(nt, 'ShaderNodeTexImage')
    for n in orig_mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE': t.image = n.image
    return t
def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; m.node_tree.nodes.clear(); return m, m.node_tree
def world(color, strength=1.0):
    w = bpy.data.worlds.new('w'); w.use_nodes = True; sc.world = w
    b = w.node_tree.nodes['Background']; b.inputs[0].default_value = color; b.inputs[1].default_value = strength; return w
def light(loc, energy, color=(1, 1, 1), size=2.0, kind='AREA'):
    d = bpy.data.lights.new('l', kind); d.energy = energy * Hh * Hh / 3.2; d.color = color
    if kind == 'AREA': d.size = size * Hh / 1.8
    o = bpy.data.objects.new('l', d); o.location = ctr + mathutils.Vector(loc) * Hh / 1.8; sc.collection.objects.link(o)
    t = o.constraints.new('TRACK_TO'); t.target = tgt; t.track_axis = 'TRACK_NEGATIVE_Z'; t.up_axis = 'UP_Y'
tgt = bpy.data.objects.new('t', None); tgt.location = ctr + mathutils.Vector((0, 0, 0.02 * Hh)); sc.collection.objects.link(tgt)
cam_d = bpy.data.cameras.new('c'); cam_d.lens = 62
cam = bpy.data.objects.new('c', cam_d); sc.collection.objects.link(cam); sc.camera = cam
ang = math.radians(-90 - 22); R = 2.45 * Hh; cam.location = ctr + mathutils.Vector((R * math.cos(ang), R * math.sin(ang), 0.2 * Hh))
c = cam.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
sc.render.resolution_x = sc.render.resolution_y = SIZE

def cycles(samples=40):
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = samples; sc.cycles.use_denoising = True
def eevee():
    sc.render.engine = 'BLENDER_EEVEE_NEXT'; sc.eevee.taa_render_samples = 32

if style == 'realistic':
    cycles(48); sc.view_settings.view_transform = 'AgX'
    w = world((0.05, 0.05, 0.06, 1), 1)
    if hdri:
        nt = w.node_tree; env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(hdri)
        bgl = nt.nodes['Background']; nt.links.new(env.outputs['Color'], bgl.inputs['Color']); bgl.inputs['Strength'].default_value = 1.4
        lp = nt.nodes.new('ShaderNodeLightPath'); dk = nt.nodes.new('ShaderNodeBackground'); dk.inputs['Color'].default_value = (0.045, 0.045, 0.06, 1)
        mx = nt.nodes.new('ShaderNodeMixShader'); wo = nt.nodes['World Output']
        nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); nt.links.new(bgl.outputs[0], mx.inputs[1]); nt.links.new(dk.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], wo.inputs['Surface'])
    light((2.5, 3, 1.8), 160, (.6, .5, 1), 2)

elif style == 'night':   # ánh sáng kịch tính: đèn lạnh sau lưng + đèn ấm thấp trước mặt
    cycles(56); sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'
    world((0.01, 0.012, 0.02, 1), 1)
    light((-2.8, -2.2, 0.4), 260, (1.0, 0.55, 0.25), 1.2)      # lửa ấm thấp
    light((2.6, 3.2, 2.4), 420, (0.35, 0.55, 1.0), 1.6)        # viền xanh lạnh
    light((0.0, -3.0, 3.0), 40, (0.7, 0.6, 1.0), 3)

elif style == 'clay':    # đất sét mềm kiểu hoạt hình 3D
    cycles(40); sc.view_settings.view_transform = 'Standard'
    world((0.95, 0.82, 0.74, 1), 0.3)
    m, nt = new_mat('clay'); b = N(nt, 'ShaderNodeBsdfPrincipled'); o = N(nt, 'ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = (0.78, 0.62, 0.95, 1); b.inputs['Roughness'].default_value = 0.55
    b.inputs['Subsurface Weight'].default_value = 0.25; b.inputs['Subsurface Radius'].default_value = (0.6, 0.3, 0.3)
    ob.data.materials.clear(); ob.data.materials.append(m)
    light((-2.5, -3, 2.5), 150, (1, .95, .9), 4); light((3, 2.5, 1.8), 80, (1, .8, .7), 4)

elif style == 'toon':    # 2D tô màu: cel shading + viền mực
    eevee(); sc.view_settings.view_transform = 'Standard'
    world((1.0, 0.86, 0.45, 1), 1.0)
    m, nt = new_mat('toon'); o = N(nt, 'ShaderNodeOutputMaterial')
    d = N(nt, 'ShaderNodeBsdfDiffuse'); s2r = N(nt, 'ShaderNodeShaderToRGB'); nt.links.new(d.outputs[0], s2r.inputs[0])
    ramp = N(nt, 'ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (0.30, 0.22, 0.55, 1)
    e1 = ramp.color_ramp.elements.new(0.22); e1.color = (0.62, 0.44, 0.95, 1)
    e2 = ramp.color_ramp.elements.new(0.62); e2.color = (0.88, 0.74, 1.0, 1)
    bw = N(nt, 'ShaderNodeRGBToBW'); nt.links.new(s2r.outputs[0], bw.inputs[0]); nt.links.new(bw.outputs[0], ramp.inputs[0])
    em = N(nt, 'ShaderNodeEmission'); nt.links.new(ramp.outputs[0], em.inputs[0]); nt.links.new(em.outputs[0], o.inputs[0])
    ob.data.materials.clear(); ob.data.materials.append(m)
    mod = ob.modifiers.new('dec', 'DECIMATE'); mod.ratio = 0.35; bpy.context.view_layer.objects.active = ob
    bpy.ops.object.modifier_apply(modifier='dec'); bpy.ops.object.shade_smooth()
    # viền mực bằng Freestyle (đường bao + nếp gấp)
    sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = 2.2
    vl = bpy.context.view_layer; vl.use_freestyle = True
    ls = vl.freestyle_settings.linesets.new('ink'); ls.select_silhouette = True; ls.select_border = True; ls.select_crease = True
    ls.linestyle.color = (0.06, 0.02, 0.1); ls.linestyle.thickness = 2.2
    sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.0; so = bpy.data.objects.new('sun', sun); so.location = ctr + mathutils.Vector((-3, -3, 4)); sc.collection.objects.link(so)
    tc = so.constraints.new('TRACK_TO'); tc.target = tgt; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'

elif style == 'lowpoly':  # đa giác thấp, mặt phẳng, bảng màu
    eevee(); sc.view_settings.view_transform = 'Standard'
    world((0.62, 0.86, 0.85, 1), 1.0)
    bpy.context.view_layer.objects.active = ob
    rm = ob.modifiers.new('rm', 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = 0.014 * Hh; bpy.ops.object.modifier_apply(modifier='rm')
    mod = ob.modifiers.new('dec', 'DECIMATE'); mod.ratio = 0.05
    bpy.ops.object.modifier_apply(modifier='dec'); bpy.ops.object.shade_flat()
    m, nt = new_mat('lp'); b = N(nt, 'ShaderNodeBsdfPrincipled'); o = N(nt, 'ShaderNodeOutputMaterial'); nt.links.new(b.outputs[0], o.inputs[0])
    b.inputs['Base Color'].default_value = (0.42, 0.25, 0.8, 1); b.inputs['Roughness'].default_value = 0.7
    ob.data.materials.clear(); ob.data.materials.append(m)
    light((-2.5, -3, 2.8), 260, (1, .95, .9), 2.5); light((2.8, 2.5, 1.8), 120, (1, .6, .8), 2); light((0, -2, -1), 60, (.5, .8, .9), 3)
    sc.render.film_transparent = False
else:
    sys.exit('style lạ ' + style)

sc.render.filepath = out; bpy.ops.render.render(write_still=True)
print('DONE', style, out); sys.stdout.flush(); os._exit(0)
