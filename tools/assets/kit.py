"""Helpers for static prop/env generators (glTF-space box helper, export + preview)."""
import os
from common import *

def G(x, y, z):
    """glTF (x, y-up, z) -> Blender (x, -z, y)."""
    return (x, -z, y)

def box(b, c, s, color, bone=None, rot=(0, 0, 0)):
    """Box centred c=(x,y,z) size s=(sx,sy,sz), both in glTF axes."""
    return b.prim("box", G(*c), (s[0], s[2], s[1]), color, rot=rot, bone=bone)

def tile_floor(b, x0, x1, z0, z1, step, c1, c2):
    """Checker of quads at y=0 on the glTF XZ plane."""
    nx, nz = int(round((x1 - x0) / step)), int(round((z1 - z0) / step))
    for i in range(nx):
        for k in range(nz):
            xa, za = x0 + i * step, z0 + k * step
            pts = [G(xa, 0, za), G(xa, 0, za + step), G(xa + step, 0, za + step), G(xa + step, 0, za)]
            b.quad(pts, c1 if (i + k) % 2 == 0 else c2, toward=(0, 0, 1))

def vquad(b, pts_gltf, color, toward_gltf):
    t = G(*toward_gltf)
    return b.quad([G(*p) for p in pts_gltf], color, toward=(t[0], t[1], t[2]))

def preview_static(name, center, dist, size=(380, 380), views=None, lens=50):
    out = os.path.join(EVIDENCE, name)
    c = Vector(center)
    shots = []
    for n, az, el in (views or (("3q", 35, 25),)):
        a, e = math.radians(az), math.radians(el)
        shots.append((n, c + Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))) * dist, c, lens))
    render_shots(out, shots, size=size)

def finish_static(b, name, center, dist, **kw):
    """Build mesh, export glb, preview. `center` is in Blender coords (use G)."""
    b.build()
    info = export_glb(os.path.join(MODELS, name + ".glb"), animated=False)
    preview_static(name, center, dist, **kw)
    return info
