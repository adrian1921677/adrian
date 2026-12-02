"""
Adds the stations and secrets from the 2026-12 redesign to the source file.

    blender -b blender/momo_room_source.blend -P blender/add_stations.py

Stations (clickable, Momo walks there):
  Hotspot_Training   Werkzeugkasten in Telekom-Magenta + OTDR  (Ausbildung)
  Hotspot_Winter     Schneeschieber an der Wand              (Winterdienst)
  Hotspot_MieterPlus Handy im Ständer auf dem Schreibtisch   (MieterPlus)
Secrets (Easter Eggs, no walking):
  Secret_Terminal  Mini-Rechner im Regal
  Secret_Duck      Gummiente auf der Fensterbank
  Secret_Mug       die Kaffeetasse auf dem Schreibtisch (umgehängt)
  Secret_Spool     die Glasfaserspule auf dem Schrank (umgehängt)
  Secret_Globe     Schneekugel mit Schwebebahn auf der Kommode (ersetzt Toy_Ico)

Idempotent: removes earlier versions of these objects first. Blender space:
Z up, back wall at y = 3, left wall at x = -3, the room opens toward +x / -y.
"""
import math

import bmesh
import bpy
from mathutils import Euler, Matrix, Vector

COLL = bpy.data.collections["MomoRoom"]
NEW_ROOTS = [
    "Hotspot_Training", "Spot_Training", "Hotspot_Winter", "Spot_Winter",
    "Hotspot_MieterPlus", "Spot_MieterPlus",
    "Secret_Terminal", "Secret_Duck", "Secret_Mug", "Secret_Spool", "Secret_Globe",
]


# ------------------------------------------------------------------ helpers

def remove_tree(name):
    ob = bpy.data.objects.get(name)
    if not ob:
        return
    # Re-home objects we only borrowed (mug, spool) before deleting the empty.
    for child in list(ob.children):
        if child.name.startswith(("Mug", "Fiber_Spool")):
            keep = child.matrix_world.copy()
            child.parent = bpy.data.objects["Hotspot_Work" if child.name.startswith("Mug") else "Hotspot_Journey"]
            child.matrix_world = keep
    names = {o.name for o in ob.children_recursive} | {name}
    for n in names:
        o = bpy.data.objects.get(n)
        if o:
            bpy.data.objects.remove(o, do_unlink=True)


def mat(name, color, rough=0.5, emit=None, strength=0.0, alpha=1.0):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    b.inputs["Base Color"].default_value = (*color, 1.0)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*emit, 1.0)
        b.inputs["Emission Strength"].default_value = strength
    else:
        b.inputs["Emission Strength"].default_value = 0.0
    b.inputs["Alpha"].default_value = alpha
    if alpha < 1.0:
        try:
            m.surface_render_method = "BLENDED"
        except (AttributeError, TypeError):
            m.blend_method = "BLEND"
    m.diffuse_color = (*color, alpha)
    return m


def empty(name, loc):
    ob = bpy.data.objects.new(name, None)
    ob.empty_display_size = 0.2
    ob.location = loc
    COLL.objects.link(ob)
    return ob


def _obj(name, bm, material, loc, rot, parent, bevel=0.0):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False
    me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    COLL.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    if bevel > 0:
        mod = ob.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 2
        mod.limit_method = "ANGLE"
    if parent:
        bpy.context.view_layer.update()
        keep = ob.matrix_world.copy()
        ob.parent = parent
        ob.matrix_world = keep
    return ob


def box(name, size, loc, material, parent=None, rot=(0, 0, 0), bevel=0.006):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    return _obj(name, bm, material, loc, rot, parent, bevel)


def cyl(name, r, depth, loc, material, parent=None, rot=(0, 0, 0), segs=24, r2=None, smooth=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segs, radius1=r, radius2=r if r2 is None else r2, depth=depth)
    ob = _obj(name, bm, material, loc, rot, parent)
    if smooth:
        for p in ob.data.polygons:
            p.use_smooth = abs(p.normal.z) < 0.9
    return ob


def ball(name, r, loc, material, parent=None, scale=(1, 1, 1), rot=(0, 0, 0), segs=20):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segs, v_segments=max(8, segs // 2), radius=r)
    bmesh.ops.scale(bm, vec=Vector(scale), verts=bm.verts)
    ob = _obj(name, bm, material, loc, rot, parent)
    for p in ob.data.polygons:
        p.use_smooth = True
    return ob


def lean(points_local, origin, rot):
    """Local offset → world, for building leaning objects piece by piece."""
    m = Euler(rot).to_matrix()
    return [Vector(origin) + m @ Vector(p) for p in points_local]


# ------------------------------------------------------------------ materials

M = {
    "magenta": mat("M_Magenta", (0.75, 0.0, 0.17), 0.4),
    "magentaDark": mat("M_MagentaDark", (0.42, 0.0, 0.1), 0.45),
    "metal": mat("M_Metal", (0.62, 0.64, 0.7), 0.3),
    "dark": mat("M_DarkPlastic", (0.03, 0.03, 0.045), 0.45),
    "otdr": mat("M_OtdrYellow", (0.95, 0.62, 0.03), 0.45),
    "otdrScreen": mat("M_OtdrScreen", (0.2, 0.9, 0.55), 0.3, (0.25, 1.0, 0.55), 2.5),
    "shovel": mat("M_ShovelOrange", (1.0, 0.36, 0.03), 0.45),
    "wood": mat("M_HandleWood", (0.55, 0.3, 0.12), 0.6),
    "grip": mat("M_GripBlack", (0.05, 0.05, 0.06), 0.6),
    "phone": mat("M_PhoneBody", (0.04, 0.04, 0.06), 0.35),
    "phoneScreen": mat("M_PhoneScreen", (0.55, 0.85, 1.0), 0.3, (0.45, 0.78, 1.0), 2.2),
    "stand": mat("M_StandWhite", (0.86, 0.84, 0.9), 0.5),
    "beige": mat("M_RetroBeige", (0.78, 0.7, 0.55), 0.55),
    "termScreen": mat("M_TermGreen", (0.05, 0.6, 0.25), 0.3, (0.1, 1.0, 0.4), 2.5),
    "ledRed": mat("M_LedRed", (1.0, 0.1, 0.05), 0.3, (1.0, 0.08, 0.02), 6.0),
    "duck": mat("M_DuckYellow", (1.0, 0.78, 0.05), 0.35),
    "beak": mat("M_DuckBeak", (1.0, 0.35, 0.02), 0.4),
    "eye": mat("M_DuckEye", (0.02, 0.02, 0.03), 0.3),
    "glass": mat("M_GlobeGlass", (0.8, 0.9, 1.0), 0.05, alpha=0.28),
    "snow": mat("M_Snow", (0.95, 0.97, 1.0), 0.8),
    "globeBase": mat("M_GlobeBase", (0.32, 0.16, 0.07), 0.5),
    "schwebebahn": mat("M_Schwebebahn", (0.1, 0.32, 0.8), 0.4),
    "rail": mat("M_RailGreen", (0.12, 0.35, 0.3), 0.5),
}


# ------------------------------------------------------------------ build

def build_toolbox():
    hs = empty("Hotspot_Training", (-2.27, 0.17, 0.0))
    empty("Spot_Training", (-1.5, 0.0, 0.0))
    x, y = -2.27, 0.17
    box("Toolbox_Body", (0.5, 0.24, 0.2), (x, y, 0.1), M["magenta"], hs, bevel=0.012)
    box("Toolbox_Lid", (0.52, 0.26, 0.05), (x, y, 0.225), M["magentaDark"], hs, bevel=0.01)
    for i, dx in enumerate((-0.15, 0.15)):
        box(f"Toolbox_Latch_{i}", (0.05, 0.02, 0.06), (x + dx, y - 0.13, 0.19), M["metal"], hs, bevel=0.004)
        cyl(f"Toolbox_Post_{i}", 0.013, 0.09, (x + dx * 0.8, y, 0.29), M["dark"], hs, segs=12)
    cyl("Toolbox_Handle", 0.018, 0.27, (x, y, 0.335), M["dark"], hs, rot=(0, math.pi / 2, 0), segs=14)
    # OTDR (fibre test set) lying on the lid, tilted toward the room.
    rot = (math.radians(-8), 0, math.radians(18))
    box("Otdr_Body", (0.17, 0.11, 0.045), (x - 0.12, y - 0.02, 0.272), M["otdr"], hs, rot=rot, bevel=0.01)
    box("Otdr_Screen", (0.085, 0.07, 0.004), (x - 0.135, y - 0.025, 0.296), M["otdrScreen"], hs, rot=rot, bevel=0)
    # A wrench next to the box.
    box("Wrench_Handle", (0.2, 0.025, 0.012), (x + 0.36, y - 0.1, 0.006), M["metal"], hs, rot=(0, 0, 0.5), bevel=0.003)
    cyl("Wrench_Head", 0.03, 0.012, (x + 0.45, y - 0.05, 0.006), M["metal"], hs, segs=16)


def build_shovel():
    hs = empty("Hotspot_Winter", (-0.2, 2.9, 0.0))
    empty("Spot_Winter", (-0.25, 1.7, 0.0))
    origin = Vector((-0.22, 2.45, 0.0))
    rot = (math.radians(-20), 0, math.radians(-8))  # top leans into the back wall (+y)
    m = Euler(rot).to_matrix()

    def at(local):
        return origin + m @ Vector(local)

    box("Shovel_Blade", (0.38, 0.025, 0.3), at((0, 0, 0.17)), M["shovel"], hs, rot=rot, bevel=0.008)
    box("Shovel_Lip", (0.39, 0.07, 0.02), at((0, -0.02, 0.025)), M["metal"], hs, rot=rot, bevel=0.004)
    box("Shovel_Neck", (0.08, 0.04, 0.08), at((0, 0.01, 0.33)), M["shovel"], hs, rot=rot, bevel=0.01)
    cyl("Shovel_Shaft", 0.019, 0.88, at((0, 0.01, 0.78)), M["wood"], hs, rot=rot, segs=14)
    box("Shovel_Grip", (0.14, 0.035, 0.035), at((0, 0.01, 1.24)), M["grip"], hs, rot=rot, bevel=0.01)
    for i, dx in enumerate((-0.055, 0.055)):
        box(f"Shovel_GripPost_{i}", (0.025, 0.03, 0.09), at((dx, 0.01, 1.2)), M["grip"], hs, rot=rot, bevel=0.006)


def build_phone():
    hs = empty("Hotspot_MieterPlus", (1.74, 2.42, 0.84))
    empty("Spot_MieterPlus", (1.45, 1.3, 0.0))
    yaw = math.radians(32)
    base_rot = (0, 0, yaw)
    tilt = (math.radians(-16), 0, yaw)  # screen leans back
    c = Vector((1.74, 2.42, 0.84))
    m = Euler(base_rot).to_matrix()
    box("PhoneStand_Base", (0.12, 0.11, 0.016), c + m @ Vector((0, 0.01, 0.008)), M["stand"], hs, rot=base_rot, bevel=0.005)
    box("PhoneStand_Back", (0.1, 0.014, 0.13), c + m @ Vector((0, 0.045, 0.075)), M["stand"], hs, rot=tilt, bevel=0.004)
    box("PhoneStand_Lip", (0.12, 0.03, 0.02), c + m @ Vector((0, -0.03, 0.022)), M["stand"], hs, rot=base_rot, bevel=0.004)
    box("Phone_Body", (0.088, 0.012, 0.18), c + m @ Vector((0, 0.022, 0.115)), M["phone"], hs, rot=tilt, bevel=0.006)
    mt = Euler(tilt).to_matrix()
    box("Phone_Screen", (0.076, 0.002, 0.16), c + m @ Vector((0, 0.022, 0.115)) + mt @ Vector((0, -0.0065, 0)),
        M["phoneScreen"], hs, rot=tilt, bevel=0)


def build_terminal():
    sc = empty("Secret_Terminal", (-2.79, -0.7, 1.1))
    box("Term_Body", (0.22, 0.17, 0.15), (-2.79, -0.7, 1.178), M["beige"], sc, bevel=0.012)
    box("Term_Screen", (0.004, 0.12, 0.09), (-2.679, -0.7, 1.19), M["termScreen"], sc, bevel=0)
    box("Term_Bezel", (0.006, 0.145, 0.115), (-2.682, -0.7, 1.19), M["dark"], sc, bevel=0.002)
    box("Term_Foot", (0.18, 0.15, 0.02), (-2.8, -0.7, 1.11), M["beige"], sc, bevel=0.004)
    ball("Term_Led", 0.008, (-2.678, -0.64, 1.125), M["ledRed"], sc, segs=10)


def build_duck():
    sc = empty("Secret_Duck", (-2.91, 0.95, 1.39))
    ball("Duck_Body", 0.06, (-2.91, 0.95, 1.43), M["duck"], sc, scale=(1.25, 1.0, 0.8))
    ball("Duck_Head", 0.038, (-2.87, 0.95, 1.5), M["duck"], sc)
    box("Duck_Beak", (0.04, 0.03, 0.012), (-2.83, 0.95, 1.495), M["beak"], sc, bevel=0.005)
    for i, dy in enumerate((-0.022, 0.022)):
        ball(f"Duck_Eye_{i}", 0.006, (-2.845, 0.95 + dy, 1.512), M["eye"], sc, segs=8)
    ball("Duck_Tail", 0.022, (-2.975, 0.95, 1.465), M["duck"], sc, scale=(1, 1, 1.3))


def build_globe():
    toy = bpy.data.objects.get("Toy_Ico")
    if toy:
        bpy.data.objects.remove(toy, do_unlink=True)
    sc = empty("Secret_Globe", (-0.72, 2.74, 0.95))
    x, y, z = -0.72, 2.74, 0.95
    cyl("Globe_Plinth", 0.075, 0.05, (x, y, z + 0.025), M["globeBase"], sc, r2=0.065, segs=28)
    ball("Globe_SnowFloor", 0.06, (x, y, z + 0.055), M["snow"], sc, scale=(1, 1, 0.3))
    box("Globe_Rail", (0.1, 0.012, 0.01), (x, y, z + 0.135), M["rail"], sc, bevel=0)
    for i, dx in enumerate((-0.042, 0.042)):
        box(f"Globe_RailLeg_{i}", (0.008, 0.008, 0.07), (x + dx, y, z + 0.1), M["rail"], sc, bevel=0)
    box("Globe_Bahn", (0.07, 0.026, 0.032), (x, y, z + 0.108), M["schwebebahn"], sc, bevel=0.006)
    ball("Globe_Glass", 0.08, (x, y, z + 0.115), M["glass"], sc, segs=28)


def borrow(empty_name, loc, names):
    sc = empty(empty_name, loc)
    bpy.context.view_layer.update()
    for n in names:
        ob = bpy.data.objects[n]
        keep = ob.matrix_world.copy()
        ob.parent = sc
        ob.matrix_world = keep
    return sc


def main():
    for n in NEW_ROOTS:
        remove_tree(n)
    build_toolbox()
    build_shovel()
    build_phone()
    build_terminal()
    build_duck()
    build_globe()
    borrow("Secret_Mug", (0.515, 2.425, 0.84), ["Mug", "Mug_Handle"])
    borrow("Secret_Spool", (-2.72, -2.1, 0.62),
           [o.name for o in bpy.data.objects if o.name.startswith("Fiber_Spool")])
    bpy.context.view_layer.update()
    bpy.ops.wm.save_mainfile()
    print("[add_stations] done:", ", ".join(NEW_ROOTS))


main()
