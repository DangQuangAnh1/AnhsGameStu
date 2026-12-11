"""Stdlib-only .glb inspector: triangle count, POSITION bounds, node/animation names.

Usage: python tools/assets/glb_info.py file.glb [...]
"""
import json
import struct
import sys


def load(path):
    with open(path, "rb") as f:
        data = f.read()
    magic, ver, total = struct.unpack("<4sII", data[:12])
    assert magic == b"glTF", "not a glb"
    ln, typ = struct.unpack("<I4s", data[12:20])
    return json.loads(data[20:20 + ln].decode("utf-8"))


def info(path):
    g = load(path)
    acc = g.get("accessors", [])
    tris = 0
    mn = [1e9] * 3
    mx = [-1e9] * 3
    mats = set()
    for m in g.get("meshes", []):
        for p in m["primitives"]:
            if "indices" in p:
                tris += acc[p["indices"]]["count"] // 3
            else:
                tris += acc[p["attributes"]["POSITION"]]["count"] // 3
            a = acc[p["attributes"]["POSITION"]]
            for i in range(3):
                mn[i] = min(mn[i], a["min"][i])
                mx[i] = max(mx[i], a["max"][i])
            mats.add(p.get("material"))
    anims = {}
    for a in g.get("animations", []):
        inter = sorted({s["interpolation"] for s in a["samplers"]})
        t = max(acc[s["input"]]["max"][0] for s in a["samplers"])
        anims[a["name"]] = {"duration_s": round(t, 3), "interp": inter}
    return {
        "tris": tris,
        "bounds_min": [round(v, 3) for v in mn],
        "bounds_max": [round(v, 3) for v in mx],
        "size": [round(mx[i] - mn[i], 3) for i in range(3)],
        "meshes": len(g.get("meshes", [])),
        "materials": len(g.get("materials", [])),
        "images": len(g.get("images", [])),
        "attributes": sorted({k for m in g.get("meshes", []) for p in m["primitives"] for k in p["attributes"]}),
        "nodes": [n.get("name") for n in g.get("nodes", [])],
        "animations": anims,
        "sampler": g.get("samplers"),
    }


if __name__ == "__main__":
    for p in sys.argv[1:]:
        print(p, json.dumps(info(p), indent=1))
