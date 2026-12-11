"""ASSET-002 owner (char-chu-nha.glb) and ASSET-003 thief (char-ten-trom.glb).
Shared humanoid rig: root, hips, spine, head, arm_L/R (upper), forearm_L/R, leg_L/R.
Faces Blender +Y (= glTF -Z). Clips (24 fps, stepped):
 owner: idle, hands_on_hips, head_in_hands, smile, bend_down_pet; thief: idle, sneak, flee."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
V = Vector
BONES = [
    ("root", None, (0, 0, 0), (0, 0, 0.1)),
    ("hips", "root", (0, 0, 0.9), (0, 0, 1.0)),
    ("spine", "hips", (0, 0, 1.0), (0, 0, 1.38)),
    ("head", "spine", (0, 0, 1.38), (0, 0, 1.66)),
    ("arm_L", "spine", (-0.28, 0, 1.36), (-0.31, 0, 1.08)),
    ("forearm_L", "arm_L", (-0.31, 0, 1.08), (-0.32, 0, 0.82)),
    ("arm_R", "spine", (0.28, 0, 1.36), (0.31, 0, 1.08)),
    ("forearm_R", "arm_R", (0.31, 0, 1.08), (0.32, 0, 0.82)),
    ("leg_L", "root", (-0.11, 0, 0.9), (-0.11, 0, 0.06)),
    ("leg_R", "root", (0.11, 0, 0.9), (0.11, 0, 0.06)),
]
L = lambda ax, d: (ax, d)
N = ({}, {})

def person(name, cfg):
    reset(); b = Builder(name, BONES)
    c = cfg
    # legs + shoes
    for s, n in ((-1, "leg_L"), (1, "leg_R")):
        b.limb((s * 0.11, 0, 0.92), (s * 0.11, 0, 0.1), 0.085, 0.065, c["pants"], bone=n, segs=6)
        b.prim("box", (s * 0.11, 0.05, 0.04), (0.14, 0.27, 0.08), c["shoe"], bone=n)
    # torso: trapezoid, wide shoulders
    b.prim("cyl", (0, 0, 1.18), (0.34, 0.2, 0.46), c["shirt"], bone="spine", segs=8, taper=c["taper"])
    b.prim("box", (0, 0, 0.98), (0.4, 0.24, 0.12), c["pants"], bone="hips")
    # arms
    for s, a, f in ((-1, "arm_L", "forearm_L"), (1, "arm_R", "forearm_R")):
        b.limb((s * 0.28, 0, 1.37), (s * 0.31, 0, 1.08), 0.07, 0.06, c["sleeve"], bone=a, segs=5)
        b.limb((s * 0.31, 0, 1.08), (s * 0.32, 0, 0.86), 0.055, 0.045, c["skin"], bone=f, segs=5)
        b.prim("box", (s * 0.32, 0, 0.8), (0.09, 0.07, 0.1), c["skin"], bone=f)
    # head
    b.prim("sphere", (0, 0, 1.52), (0.25, 0.25, 0.28), c["skin"], bone="head", segs=8, rings=6)
    for s in (-1, 1):
        b.prim("box", (s * 0.06, 0.115, 1.55), (0.03, 0.02, 0.035), "ink", bone="head")
    b.prim("box", (0, 0.125, 1.46), (0.05, 0.02, 0.025), "brown", bone="head")
    c["extra"](b)
    obj = b.build(); arm = make_armature("rig", BONES); bind(obj, arm)
    return b, obj, arm

def owner_extra(b):
    b.prim("sphere", (0, -0.015, 1.6), (0.27, 0.27, 0.2), "ink", bone="head", segs=8, rings=4)   # hair cap
    for s in (-1, 1):  # honeycomb slippers, thick soles
        b.prim("box", (s * 0.11, 0.06, 0.012), (0.15, 0.3, 0.024), "orange", bone="leg_L" if s < 0 else "leg_R")

def thief_extra(b):
    b.prim("cyl", (0, 0, 1.655), (0.27, 0.27, 0.07), "navy", bone="head", segs=8)                 # cap
    b.prim("box", (0, 0.17, 1.63), (0.2, 0.13, 0.025), "navy2", bone="head")                         # peak
    b.prim("box", (0, 0.17, 1.65), (0.2, 0.13, 0.008), "rim", bone="head")                           # peak rim
    b.prim("box", (0, 0, 1.693), (0.27, 0.27, 0.012), "rim", bone="head")
    for s in (-1, 1):
        b.prim("box", (s * 0.27, 0, 1.4), (0.14, 0.2, 0.03), "rim", bone="spine")                    # shoulder rim
    b.prim("sphere", (0.2, -0.28, 1.28), (0.6, 0.55, 0.62), "sack", bone="spine", segs=8, rings=5)  # sack on shoulder
    b.prim("sphere", (0.2, -0.28, 1.58), (0.12, 0.12, 0.1), "sack", bone="spine", segs=5, rings=3)
    b.prim("cyl", (0, 0.0, 0.98), (0.3, 0.2, 0.05), "navy2", bone="hips", segs=8)

def clips_owner(arm):
    add_clip(arm, "idle", {0: N, 24: ({"head": [L(X, -3)], "spine": [L(X, 1)]}, {}), 48: N})
    hoh = {"arm_L": [L(Y, 38)], "arm_R": [L(Y, -38)], "forearm_L": [L(Y, -95), L(X, 20)],
           "forearm_R": [L(Y, 95), L(X, 20)], "head": [L(X, 4)]}
    add_clip(arm, "hands_on_hips", {0: N, 6: (hoh, {}), 30: (dict(hoh, head=[L(X, -4)]), {}), 36: (hoh, {})})
    hih = {"arm_L": [L(X, 95), L(Y, 10)], "arm_R": [L(X, 95), L(Y, -10)],
           "forearm_L": [L(X, 80)], "forearm_R": [L(X, 80)], "head": [L(X, -22)], "spine": [L(X, -8)]}
    add_clip(arm, "head_in_hands", {0: N, 6: (hih, {}), 30: (dict(hih, head=[L(X, -28)]), {}), 36: (hih, {})})
    sm = {"head": [L(X, 6), L(Z, 8)], "arm_L": [L(Y, 16)], "arm_R": [L(Y, -16)], "forearm_L": [L(X, 25)], "forearm_R": [L(X, 25)]}
    add_clip(arm, "smile", {0: N, 6: (sm, {}), 18: (dict(sm, head=[L(X, 6), L(Z, -8)]), {}), 30: (sm, {}), 36: (sm, {})})
    bd = {"hips": [L(X, -62)], "head": [L(X, 40)], "arm_L": [L(X, 62 + 10)], "arm_R": [L(X, 62 + 10)],
          "forearm_L": [L(X, 25)], "forearm_R": [L(X, 25)]}
    add_clip(arm, "bend_down_pet", {0: N, 6: (bd, {}), 12: (dict(bd, forearm_L=[L(X, 38)], forearm_R=[L(X, 38)]), {}),
                                    18: (bd, {}), 24: (dict(bd, forearm_L=[L(X, 38)], forearm_R=[L(X, 38)]), {}), 30: (bd, {})})
    return {"hands_on_hips": 18, "head_in_hands": 18, "smile": 6, "bend_down_pet": 12}

def clips_thief(arm):
    add_clip(arm, "idle", {0: N, 24: ({"head": [L(X, -4)], "spine": [L(Z, 2)]}, {}), 48: N})
    sn = lambda s: {"leg_L": [L(X, 28 * s)], "leg_R": [L(X, -28 * s)], "arm_L": [L(X, -20 * s)], "arm_R": [L(X, 20 * s)],
                    "spine": [L(X, 10)], "head": [L(X, 8)]}
    add_clip(arm, "sneak", {0: (sn(1), {"root": V((0, 0, 0.02))}), 8: (sn(0), {"root": V((0, 0, -0.02))}),
                            16: (sn(-1), {"root": V((0, 0, 0.02))}), 24: (sn(0), {"root": V((0, 0, -0.02))}), 32: (sn(1), {"root": V((0, 0, 0.02))})})
    fl = lambda s: {"leg_L": [L(X, 50 * s)], "leg_R": [L(X, -50 * s)], "arm_L": [L(X, -50 * s)], "arm_R": [L(X, 50 * s)], "spine": [L(X, -12)]}
    add_clip(arm, "flee", {0: (fl(1), {}), 4: (fl(-1), {"root": V((0, 0, 0.04))}), 8: (fl(1), {}), 12: (fl(-1), {"root": V((0, 0, 0.04))}), 16: (fl(1), {})})
    return {"sneak": 0, "flee": 0}

def run(name, glb, cfg, clipfn):
    b, obj, arm = person(name, cfg)
    shows = clipfn(arm)
    info = export_glb(os.path.join(MODELS, glb), animated=True)
    out = os.path.join(EVIDENCE, name)
    shots = orbit_shots((0, 0, 0.85), 4.2, lens=50, elev=8)
    render_shots(out, shots, size=(360, 460))
    for clip, fr in shows.items():
        if clip in ("sneak", "flee"): fr = 4
        show_clip(arm, clip, fr)
        render_shots(out, [("pose_" + clip, shots[4][1], shots[4][2], 50)], size=(360, 460))
        clear_clip(arm)
    print("PERSON", name, info["tris"], info["size"], list(info["animations"]))

def build():
    run("char-chu-nha", "char-chu-nha.glb", dict(pants="brown", shoe="orange", shirt="beige", sleeve="beige", skin="skin", taper=1.7, extra=owner_extra), clips_owner)
    run("char-ten-trom", "char-ten-trom.glb", dict(pants="navy2", shoe="night", shirt="navy", sleeve="navy", skin="skin", taper=1.4, extra=thief_extra), clips_thief)

if __name__ == "__main__":
    build(); finish(0)
