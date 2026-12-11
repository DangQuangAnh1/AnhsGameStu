"""ASSET-001 Chanh Vang (Bull Terrier boss) -> assets/models/char-chanh-vang.glb

Rig (shared by all 3 bosses): root, spine, neck_1, neck_2 (head), ear_L, ear_R,
tail_1..3, leg_FL, leg_FR, leg_RL, leg_RR.
Clips (24 fps, stepped): idle, happy, curious, sorry, chase_tail.
Model faces Blender +Y (= glTF -Z, the game's forward).
Run: blender --background --factory-startup --python-exit-code 1 --python build_chanh_vang.py
"""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

V = Vector
BONES = [
    ("root", None, (0, 0, 0), (0, 0, 0.12)),
    ("spine", "root", (0, -0.2, 0.33), (0, 0.18, 0.33)),
    ("neck_1", "spine", (0, 0.15, 0.37), (0, 0.21, 0.45)),
    ("neck_2", "neck_1", (0, 0.21, 0.45), (0, 0.30, 0.49)),
    ("ear_L", "neck_2", (-0.05, 0.30, 0.54), (-0.055, 0.30, 0.62)),
    ("ear_R", "neck_2", (0.05, 0.30, 0.54), (0.055, 0.30, 0.62)),
    ("tail_1", "spine", (0, -0.22, 0.36), (0, -0.255, 0.41)),
    ("tail_2", "tail_1", (0, -0.255, 0.41), (0, -0.285, 0.455)),
    ("tail_3", "tail_2", (0, -0.285, 0.455), (0, -0.31, 0.49)),
    ("leg_FL", "spine", (-0.075, 0.12, 0.33), (-0.075, 0.115, 0.02)),
    ("leg_FR", "spine", (0.075, 0.12, 0.33), (0.075, 0.115, 0.02)),
    ("leg_RL", "spine", (-0.08, -0.15, 0.33), (-0.08, -0.155, 0.02)),
    ("leg_RR", "spine", (0.08, -0.15, 0.33), (0.08, -0.155, 0.02)),
]


def build():
    reset()
    b = Builder("char-chanh-vang", BONES)
    # body (stocky horizontal box-ish) + chest
    def body_col(c, n):
        return "sun_cream" if (n.y > 0.5 and c.z < 0.33) else None
    b.prim("sphere", (0, -0.03, 0.325), (0.24, 0.44, 0.255), "sun", bone="spine", segs=8, rings=5)
    b.prim("sphere", (0, 0.10, 0.315), (0.25, 0.24, 0.27), "sun", bone="spine", segs=8, rings=5,
           color_fn=body_col)
    # neck + collar
    b.limb((0, 0.15, 0.36), (0, 0.27, 0.49), 0.075, 0.065, "sun", bone="neck_1", segs=6)
    b.limb((0, 0.185, 0.395), (0, 0.215, 0.43), 0.083, 0.083, "maroon", bone="neck_1", segs=6)
    # egg head curving into muzzle (no stop)
    def head_col(c, n):
        return "sun_cream" if n.z < -0.35 else None
    b.prim("sphere", (0, 0.365, 0.475), (0.145, 0.30, 0.15), "sun", rot=(-14, 0, 0),
           bone="neck_2", segs=8, rings=6, color_fn=head_col)
    b.prim("sphere", (0, 0.505, 0.445), (0.05, 0.05, 0.045), "ink", bone="neck_2", segs=5, rings=3)
    for s in (-1, 1):
        b.prim("box", (s * 0.052, 0.43, 0.505), (0.026, 0.026, 0.026), "ink", bone="neck_2")
    # ears: small upright triangles
    for s, n in ((-1, "ear_L"), (1, "ear_R")):
        b.limb((s * 0.05, 0.30, 0.54), (s * 0.057, 0.30, 0.625), 0.04, 0.004, "sun", bone=n, segs=3)
    # tail: carrot
    for (a, c, r0, r1, n) in (((0, -0.22, 0.36), (0, -0.255, 0.41), 0.04, 0.031, "tail_1"),
                              ((0, -0.255, 0.41), (0, -0.285, 0.455), 0.031, 0.022, "tail_2"),
                              ((0, -0.285, 0.455), (0, -0.31, 0.49), 0.022, 0.006, "tail_3")):
        b.limb(a, c, r0, r1, "sun_shadow" if n == "tail_3" else "sun", bone=n, segs=5)
    # legs + cream paws
    for s, fy, side in ((-1, 0.12, "L"), (1, 0.12, "R")):
        for (name, y) in (("leg_F" + side, 0.12), ("leg_R" + side, -0.155)):
            x = s * (0.075 if name.startswith("leg_F") else 0.08)
            b.limb((x, y, 0.33), (x, y - 0.005, 0.045), 0.05, 0.036, "sun", bone=name, segs=6)
            b.prim("box", (x, y + 0.012, 0.025), (0.075, 0.115, 0.05), "sun_cream", bone=name)
    obj = b.build()
    arm = make_armature("rig", BONES)
    bind(obj, arm)

    L = lambda ax, d: (ax, d)
    N = ({}, {})  # neutral
    # --- idle (2 s loop)
    add_clip(arm, "idle", {
        0: N,
        24: ({"neck_2": [L(X, -4)], "spine": [L(X, 1.5)], "ear_L": [L(Y, -6)], "tail_1": [L(Z, 8)]}, {"root": V((0, 0, -0.006))}),
        48: N})
    # --- happy: tail wag, bounce, ears perked
    keys = {}
    for i, fr in enumerate(range(0, 25, 4)):
        s = 1 if i % 2 == 0 else -1
        if fr == 24:
            s = 1
        keys[fr] = ({"tail_1": [L(Z, 32 * s)], "tail_2": [L(Z, 24 * s)], "tail_3": [L(Z, 18 * s)],
                     "neck_2": [L(X, 8)], "spine": [L(Z, 2 * s)],
                     "ear_L": [L(X, -8)], "ear_R": [L(X, -8)]},
                    {"root": V((0, 0, 0.025 if i % 2 else 0))})
    add_clip(arm, "happy", keys)
    # --- curious: head tilt
    tilt = {"neck_2": [L(Y, 24)], "neck_1": [L(X, 6)], "ear_R": [L(Y, 10)], "ear_L": [L(Y, 18)],
            "spine": [L(X, -1)]}
    add_clip(arm, "curious", {
        0: N, 6: (tilt, {}), 24: (dict(tilt, ear_L=[L(Y, -4)]), {}), 30: (tilt, {}), 36: N})
    # --- sorry: ears down, lie low
    low = {"neck_1": [L(X, -22)], "neck_2": [L(X, -16)], "ear_L": [L(Y, -78), L(X, 25)],
           "ear_R": [L(Y, 78), L(X, 25)], "tail_1": [L(X, 55)], "tail_2": [L(X, 25)],
           "leg_FL": [L(X, 75)], "leg_FR": [L(X, 75)], "leg_RL": [L(X, -65)], "leg_RR": [L(X, -65)]}
    lowloc = {"root": V((0, 0, -0.185))}
    sigh = dict(low, neck_2=[L(X, -28)])
    add_clip(arm, "sorry", {0: N, 6: (low, lowloc), 24: (sigh, lowloc), 42: (low, lowloc), 48: (low, lowloc)})
    # --- chase_tail: 1.5 s full spin, 12 steps of 30 degrees
    keys = {}
    for i in range(13):
        fr = i * 3
        yaw = 30 * i
        alt = 1 if i % 2 == 0 else -1
        keys[fr] = ({"root": [L(Z, yaw)], "spine": [L(Z, -22)], "neck_1": [L(Z, -20)], "neck_2": [L(Z, -22)],
                     "tail_1": [L(Z, 25 * alt)], "tail_2": [L(Z, 20 * alt)], "tail_3": [L(Z, 15 * alt)],
                     "leg_FL": [L(X, 22 * alt)], "leg_FR": [L(X, -22 * alt)],
                     "leg_RL": [L(X, -22 * alt)], "leg_RR": [L(X, 22 * alt)]},
                    {"root": V((0, 0, 0.02 if alt > 0 else 0))})
    add_clip(arm, "chase_tail", keys)

    info = export_glb(os.path.join(MODELS, "char-chanh-vang.glb"), animated=True)

    # previews
    out = os.path.join(EVIDENCE, "char-chanh-vang")
    shots = orbit_shots((0, 0, 0.3), 1.6, lens=50, elev=10)
    render_shots(out, shots, size=(420, 420))
    for clip, fr in (("happy", 4), ("curious", 6), ("sorry", 24)):
        show_clip(arm, clip, fr)
        render_shots(out, [("pose_" + clip, shots[4][1], shots[4][2], 50)], size=(420, 420))
        clear_clip(arm)
    print("DONE", info["tris"], info["size"])
    finish(0)


build()
