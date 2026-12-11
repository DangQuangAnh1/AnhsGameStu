import bpy, sys, math, os, mathutils
a_ = sys.argv[sys.argv.index('--')+1:]
glb, outdir, clay = a_[:3]
hdri = a_[3] if len(a_) > 3 else ''      # đường dẫn .hdr: render Cycles ánh sáng thật; để trống = Eevee đèn tay
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb)
sc = bpy.context.scene
obs = [o for o in sc.objects if o.type == 'MESH']
pts = [o.matrix_world @ mathutils.Vector(c) for o in obs for c in o.bound_box]
lo = mathutils.Vector([min(p[i] for p in pts) for i in range(3)]); hi = mathutils.Vector([max(p[i] for p in pts) for i in range(3)])
ctr = (lo + hi) / 2; H = hi.z - lo.z
if clay == '1':
    m = bpy.data.materials.new('clay'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (0.55, 0.52, 0.6, 1); b.inputs['Roughness'].default_value = 0.6
    for o in obs:
        o.data.materials.clear(); o.data.materials.append(m)
        for p in o.data.polygons: p.use_smooth = True
w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (0.03,0.03,0.04,1); sc.world = w
if hdri:
    nt = w.node_tree; env = nt.nodes.new('ShaderNodeTexEnvironment'); env.image = bpy.data.images.load(hdri)
    bgl = nt.nodes['Background']; nt.links.new(env.outputs['Color'], bgl.inputs['Color']); bgl.inputs['Strength'].default_value = 0.9
    # ánh sáng từ HDRI, nhưng camera thấy nền tối thay vì căn phòng
    lp = nt.nodes.new('ShaderNodeLightPath'); dark = nt.nodes.new('ShaderNodeBackground'); dark.inputs['Color'].default_value = (0.045, 0.045, 0.06, 1)
    mx = nt.nodes.new('ShaderNodeMixShader'); wo = nt.nodes['World Output']
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); nt.links.new(bgl.outputs[0], mx.inputs[1]); nt.links.new(dark.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], wo.inputs['Surface'])
tgt = bpy.data.objects.new('t', None); tgt.location = ctr; sc.collection.objects.link(tgt)
def light(loc, e, col, size):
    d = bpy.data.lights.new('l','AREA'); d.energy=e*H*H/3.2; d.size=size*H/1.8; d.color=col; o=bpy.data.objects.new('l',d); o.location=ctr+mathutils.Vector(loc)*H/1.8; sc.collection.objects.link(o)
    c=o.constraints.new('TRACK_TO'); c.target=tgt; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'
if not hdri:
    light((-2.5,-3,2),120,(1,.95,.9),2.5); light((2.5,3,1.8),110,(.6,.5,1),2); light((3,-2.5,0),30,(.7,.7,1),3)
else:
    light((2.5,3,1.8),160,(.6,.5,1),2)   # đèn viền tím nhẹ để tách khỏi nền
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens=60; sc.collection.objects.link(cam); sc.camera=cam
c=cam.constraints.new('TRACK_TO'); c.target=tgt; c.track_axis='TRACK_NEGATIVE_Z'; c.up_axis='UP_Y'
sc.render.resolution_x=sc.render.resolution_y=500; sc.view_settings.view_transform='Standard'
if hdri:
    sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=48; sc.cycles.use_denoising=True
    sc.view_settings.view_transform='AgX'; sc.render.film_transparent=False
else:
    sc.render.engine='BLENDER_EEVEE_NEXT'
os.makedirs(outdir, exist_ok=True)
for ang in (0,45,90,180,270):
    a=math.radians(ang-90); R=2.35*H; cam.location=ctr+mathutils.Vector((R*math.cos(a),R*math.sin(a),0.25*H))
    sc.render.filepath=f'{outdir}/t{ang:03d}.png'; bpy.ops.render.render(write_still=True)
sys.stdout.flush(); os._exit(0)
