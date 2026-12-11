"""ASSET-014 yard shell env-san.glb + data/scenes/yard.json. World coords == glb coords:
yard x 4..12, z -6..3; house wall at z=-6; fetch area x 6..11.4, z -5.4..1.4; +Y up."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *

def build():
    reset(); b = Builder("env-san")
    X0, X1, Z0, Z1 = 4.0, 12.0, -6.0, 3.0
    box(b, ((X0 + X1) / 2, -0.05, (Z0 + Z1) / 2), (X1 - X0, 0.1, Z1 - Z0), "grass")
    # lawn patches (flat quads just above the ground)
    for i in range(14):
        x = 4.4 + (i * 2.3) % 6.6; z = -5.0 + (i * 1.7) % 7.6
        vquad(b, [(x, 0.005, z), (x, 0.005, z + 0.9), (x + 0.9, 0.005, z + 0.9), (x + 0.9, 0.005, z)], "grass2", (0, 1, 0))
    # tiled path to the steps (floor tiles)
    for k in range(5):
        for i in range(3):
            x, z = 6.2 + i * 0.7, -5.2 + k * 0.7
            vquad(b, [(x, 0.01, z), (x, 0.01, z + 0.66), (x + 0.66, 0.01, z + 0.66), (x + 0.66, 0.01, z)], "floor" if (i + k) % 2 else "floor2", (0, 1, 0))
    # house back wall, doorway, roof of curved tiles
    box(b, (8, 1.6, -6.1), (8.0, 3.2, 0.2), "beige")
    box(b, (8, 0.4, -5.95), (8.0, 0.8, 0.1), "brick")
    box(b, (7.0, 1.0, -5.9), (1.0, 2.0, 0.06), "wood_dark")          # door
    box(b, (6.4, 1.0, -5.88), (0.08, 2.1, 0.1), "wood"); box(b, (7.6, 1.0, -5.88), (0.08, 2.1, 0.1), "wood"); box(b, (7.0, 2.06, -5.88), (1.28, 0.08, 0.1), "wood")
    box(b, (9.8, 1.7, -5.92), (1.2, 0.9, 0.04), "sky"); box(b, (9.8, 1.7, -5.88), (1.3, 0.05, 0.06), "wood"); box(b, (9.8, 1.7, -5.88), (0.05, 0.95, 0.06), "wood")
    for i in range(16):  # roof tile ribs (am-duong)
        box(b, (4.25 + i * 0.5, 3.35, -6.2), (0.46, 0.14, 0.8), "roof" if i % 2 else "maroon")
    box(b, (8, 3.22, -6.3), (8.2, 0.08, 1.0), "roof")
    # steps (them)
    box(b, (7.0, 0.1, -5.6), (1.6, 0.2, 0.4), "stone"); box(b, (7.0, 0.05, -5.3), (1.6, 0.1, 0.2), "stone")
    # side garden wall low stumps at the corners
    for x in (4.15, 11.85):
        box(b, (x, 0.5, -5.8), (0.3, 1.0, 0.3), "stone")
    info = finish_static(b, "env-san", G(8, 0.5, -1.5), 12.5, size=(480, 400),
                         views=(("iso", 20, 40), ("iso2", -35, 30)), lens=35)
    cols = [
        {"id": "house_wall", "x": 8.0, "z": -6.1, "w": 8.0, "d": 0.2, "bottomY": 0.0},
        {"id": "steps", "x": 7.0, "z": -5.5, "w": 1.6, "d": 0.6, "bottomY": 0.0},
        {"id": "plant_1", "x": 4.7, "z": -5.0, "w": 0.4, "d": 0.4, "bottomY": 0.0},
        {"id": "plant_2", "x": 11.6, "z": -5.0, "w": 0.4, "d": 0.4, "bottomY": 0.0},
        {"id": "plant_3", "x": 11.6, "z": 2.3, "w": 0.4, "d": 0.4, "bottomY": 0.0},
    ]
    scene = {
        "id": "yard",
        "_format": "metres, world == env-san.glb coords (+Y up, -Z forward); colliders: x,z = centre, w = extent along x, d = along z, bottomY = underside height",
        "shell": "env-san",
        "objects": [],
        "walkable": {"minX": 4.2, "maxX": 11.8, "minZ": -5.6, "maxZ": 2.8},
        "fetchArea": {"minX": 6.0, "maxX": 11.4, "minZ": -5.4, "maxZ": 1.4},
        "colliders": cols,
        "spawns": {"dog": {"x": 7.4, "z": -0.4, "yawDeg": 0}, "owner": {"x": 6.4, "z": -1.6, "yawDeg": 270}},
        "props": (
            [{"asset": "prop-hang-rao", "position": [4.0 + 0.5 + i, 0, 3.0], "yawDeg": 0} for i in range(8)] +
            [{"asset": "prop-hang-rao", "position": [4.0, 0, -5.0 + 0.5 + i], "yawDeg": 90} for i in range(8)] +
            [{"asset": "prop-hang-rao", "position": [12.0, 0, -5.0 + 0.5 + i], "yawDeg": 90} for i in range(8)] +
            [{"asset": "prop-chau-cay", "position": [4.7, 0, -5.0], "yawDeg": 0},
             {"asset": "prop-chau-cay", "position": [11.6, 0, -5.0], "yawDeg": 0},
             {"asset": "prop-chau-cay", "position": [11.6, 0, 2.3], "yawDeg": 0}]),
    }
    write_json(os.path.join(SCENES, "yard.json"), scene)
    return info

if __name__ == "__main__":
    print("YARD", build()["tris"]); finish(0)
