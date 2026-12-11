"""ASSET-013 kitchen shell env-bep.glb + data/scenes/kitchen.json.
World coords == glb coords: room x -2..2, z -5..0 (door at z=0, owner far end z=-4.2), +Y up."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

def build():
    reset(); b = Builder("env-bep")
    tile_floor(b, -2, 2, -5, 0, 0.5, "floor", "floor2")
    # back wall, left wall
    box(b, (0, 1.4, -5.05), (4.2, 2.8, 0.1), "mint")
    box(b, (-2.05, 1.4, -2.5), (0.1, 2.8, 5.0), "mint2")
    # right wall with window z -3.5..-2.3, y 1.0..2.0
    for z0, z1 in ((-5.0, -3.5), (-2.3, 0.0)):
        box(b, (2.05, 1.4, (z0 + z1) / 2), (0.1, 2.8, z1 - z0), "mint2")
    box(b, (2.05, 0.5, -2.9), (0.1, 1.0, 1.2), "mint2"); box(b, (2.05, 2.4, -2.9), (0.1, 0.8, 1.2), "mint2")
    vquad(b, [(2.02, 1.0, -3.5), (2.02, 2.0, -3.5), (2.02, 2.0, -2.3), (2.02, 1.0, -2.3)], "sun_cream", (-1, 0, 0))
    box(b, (1.97, 1.5, -2.9), (0.04, 0.05, 1.2), "wood"); box(b, (1.97, 1.5, -2.9), (0.04, 1.0, 0.05), "wood")
    box(b, (1.97, 0.98, -2.9), (0.08, 0.04, 1.3), "wood")
    # front wall with arched door opening x -0.5..0.5 (h 2.1)
    box(b, (-1.25, 1.4, 0.05), (1.5, 2.8, 0.1), "mint"); box(b, (1.25, 1.4, 0.05), (1.5, 2.8, 0.1), "mint")
    box(b, (0, 2.45, 0.05), (1.0, 0.7, 0.1), "mint")
    box(b, (-0.5, 1.05, -0.02), (0.08, 2.1, 0.12), "wood"); box(b, (0.5, 1.05, -0.02), (0.08, 2.1, 0.12), "wood")
    box(b, (0, 2.12, -0.02), (1.08, 0.08, 0.12), "wood")
    for s in (-1, 1):
        box(b, (s * 0.42, 2.02, -0.02), (0.2, 0.08, 0.12), "wood", rot=(0, 0, 45 * s))
    # brick skirting accent along back and left walls
    box(b, (0, 0.08, -4.98), (4.0, 0.16, 0.04), "brick"); box(b, (-1.98, 0.08, -2.5), (0.04, 0.16, 5.0), "brick")
    # counter + upper cabinet along left wall
    box(b, (-1.7, 0.43, -3.2), (0.6, 0.86, 3.2), "wood")
    box(b, (-1.68, 0.88, -3.2), (0.66, 0.04, 3.26), "beige")
    for i in range(4):
        box(b, (-1.39, 0.42, -4.4 + i * 0.8), (0.02, 0.6, 0.7), "wood_dark")
    box(b, (-1.975, 1.2, -3.2), (0.05, 0.5, 3.2), "brick")
    box(b, (-1.82, 1.85, -3.2), (0.36, 0.7, 2.2), "wood")
    for i in range(3):
        box(b, (-1.63, 1.85, -3.8 + i * 0.6), (0.02, 0.6, 0.5), "wood_dark")
    info = finish_static(b, "env-bep", G(0, 0.9, -2.5), 7.0, size=(480, 400),
                         views=(("iso", 205, 38), ("top", 20, 62)), lens=35)
    cols = [
        {"id": "counter", "x": -1.7, "z": -3.2, "w": 0.6, "d": 3.2, "bottomY": 0.0},
        {"id": "table", "x": 0.6, "z": -2.4, "w": 1.2, "d": 0.7, "bottomY": 0.65},
        {"id": "stool_1", "x": 1.5, "z": -1.6, "w": 0.34, "d": 0.34, "bottomY": 0.0},
        {"id": "stool_2", "x": 1.5, "z": -3.2, "w": 0.34, "d": 0.34, "bottomY": 0.0},
        {"id": "stove", "x": 1.55, "z": -4.55, "w": 0.7, "d": 0.45, "bottomY": 0.0},
        {"id": "gas_tank", "x": 1.7, "z": -3.95, "w": 0.3, "d": 0.3, "bottomY": 0.0},
    ]
    scene = {
        "id": "kitchen",
        "_format": "metres, world == env-bep.glb coords (+Y up, -Z forward); colliders: x,z = centre, w = extent along x, d = along z, bottomY = underside height (>= 0.5 walks under)",
        "shell": "env-bep",
        "objects": [],
        "walkable": {"minX": -1.85, "maxX": 1.85, "minZ": -4.85, "maxZ": -0.15},
        "colliders": cols,
        "spawns": {"dog": {"x": 0.0, "z": -0.8, "yawDeg": 0}, "owner": {"x": 0.0, "z": -4.2, "yawDeg": 180}},
        "props": [
            {"asset": "prop-ban-bep", "position": [0.6, 0, -2.4], "yawDeg": 0},
            {"asset": "prop-ghe-dau", "position": [1.5, 0, -1.6], "yawDeg": 0},
            {"asset": "prop-ghe-dau", "position": [1.5, 0, -3.2], "yawDeg": 30},
            {"asset": "prop-bep-gas", "position": [1.2, 0, -4.55], "yawDeg": 0},
            {"asset": "prop-am-tich", "position": [-1.7, 0.9, -2.2], "yawDeg": 0},
            {"asset": "prop-dep-to-ong", "position": [-0.6, 0, -1.0], "yawDeg": 70},
            {"asset": "prop-dep-to-ong", "position": [-0.35, 0, -1.2], "yawDeg": 160},
            {"asset": "prop-bat-an", "position": [-0.9, 0, -1.5], "yawDeg": 0},
        ],
    }
    write_json(os.path.join(SCENES, "kitchen.json"), scene)
    return info

if __name__ == "__main__":
    print("KITCHEN", build()["tris"]); finish(0)
