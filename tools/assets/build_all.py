"""Builds every asset in ONE Blender process:
blender --background --factory-startup --python-exit-code 1 --python tools/assets/build_all.py [-- only=kitchen,yard,props,people]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import finish
only = [a.split("=")[1] for a in sys.argv if a.startswith("only=")]
only = only[0].split(",") if only else ["props", "kitchen", "yard", "people"]
if "props" in only:
    import build_props; build_props.build()
if "kitchen" in only:
    import build_kitchen; print("KITCHEN", build_kitchen.build()["tris"])
if "yard" in only:
    import build_yard; print("YARD", build_yard.build()["tris"])
if "people" in only:
    import build_people; build_people.build()
finish(0)
