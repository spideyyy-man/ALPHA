"""
ALPHA V17 — Blender 5.3 Headless 3D Asset Authoring Pipeline
Generates precision-beveled, UV-unwrapped, Draco-compressed GLB assets for ALPHA:
  1. monolith_01.glb      — Flagship CNC billet speaker with recessed waveguide, woofer pocket, rear heatsink & brass I/O
  2. reference_duo.glb    — Architectural bookshelf stereo monitor with milled horn & walnut side cheek
  3. arc_cinema_bar.glb   — Sculpted 7.1.2 cinema soundbar with CNC end-caps & top Atmos waveguides
  4. lounge_chair.glb     — Mid-century modernist walnut & bouclé architectural lounge chair
  5. basalt_cluster.glb   — Faceted displaced coastal basalt rock formation (replaces glossy blobs)
  6. planter_urn.glb      — Sculpted travertine architectural planter with organic botanical fronds

Run headless:
  "C:\Program Files\Blender Foundation\Blender 5.3\blender.exe" --background --python scripts/blender/generate_alpha_assets.py
"""

import bpy
import bmesh
import math
import os
import random
from mathutils import Vector, Matrix

OUT_DIR = r"d:\spideyy\Software Development\ALPHA\public\models"
os.makedirs(OUT_DIR, exist_ok=True)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_pbr_mat(name, base_color, metallic=0.0, roughness=0.5, clearcoat=0.0, emission=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = (*base_color, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = clearcoat
    if emission is not None and emission_strength > 0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1.0)
            bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def set_smooth(obj):
    if obj.type != 'MESH':
        return
    mesh = obj.data
    mesh.polygons.foreach_set("use_smooth", [True] * len(mesh.polygons))
    mesh.update()


def smart_uv(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode='OBJECT')
    obj.select_set(False)


def add_beveled_box(name, size, location=(0, 0, 0), bevel_width=0.04, segments=4, mat=None):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    bev = obj.modifiers.new(name="Bevel", type='BEVEL')
    bev.width = bevel_width
    bev.segments = segments
    bev.limit_method = 'ANGLE'
    bpy.ops.object.modifier_apply(modifier="Bevel")
    set_smooth(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_cylinder(name, radius, depth, vertices=48, location=(0, 0, 0), rotation=(0, 0, 0), bevel=0.0, mat=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    if bevel > 0:
        bev = obj.modifiers.new(name="Bevel", type='BEVEL')
        bev.width = bevel
        bev.segments = 3
        bev.limit_method = 'ANGLE'
        bpy.ops.object.modifier_apply(modifier="Bevel")
    set_smooth(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_lathe_profile(name, profile_rz, segments=48, location=(0, 0, 0), rotation=(0, 0, 0), mat=None):
    """Creates a precision revolved acoustic cone/waveguide/surround from (r, z) points."""
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for r, z in profile_rz:
        ring = []
        for s in range(segments):
            ang = (s / segments) * math.tau
            v = bm.verts.new((r * math.cos(ang), r * math.sin(ang), z))
            ring.append(v)
        rings.append(ring)

    for i in range(len(rings) - 1):
        r0 = rings[i]
        r1 = rings[i + 1]
        for s in range(segments):
            s_next = (s + 1) % segments
            bm.faces.new((r0[s], r0[s_next], r1[s_next], r1[s]))

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = rotation
    set_smooth(obj)
    if mat:
        obj.data.materials.append(mat)
    return obj


def cut_cylinder_pocket(targets, radius, depth, location, rotation=(math.pi / 2, 0, 0), vertices=48):
    """Cuts a genuine recessed cylindrical acoustic driver pocket into solid chassis/baffle meshes."""
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=vertices,
        radius=radius,
        depth=depth,
        location=location,
        rotation=rotation,
    )
    cutter = bpy.context.active_object
    cutter.name = "_driver_pocket_cutter"
    for target in targets:
        bpy.context.view_layer.objects.active = target
        mod = target.modifiers.new(name="DriverPocket", type='BOOLEAN')
        mod.operation = 'DIFFERENCE'
        mod.object = cutter
        bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def export_glb(filename):
    path = os.path.join(OUT_DIR, filename)
    for obj in bpy.context.scene.objects:
        if obj.type == 'MESH':
            smart_uv(obj)
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format='GLB',
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials='EXPORT',
        export_cameras=False,
        export_lights=False,
        export_draco_mesh_compression_enable=False,
    )
    size_kb = os.path.getsize(path) // 1024
    tris = sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type == 'MESH')
    print(f"EXPORTED {filename}: {size_kb} KB, ~{tris} polys")


# ==============================================================================
# 1. ALPHA MONOLITH 01 — Flagship CNC Billet Architectural Speaker
#    Matches Three.js Y-up space via glTF exporter (Blender Z-up -> glTF Y-up)
# ==============================================================================
def build_monolith_01():
    clear_scene()
    m_chassis = make_pbr_mat("alpha_chassis", (0.10, 0.11, 0.132), metallic=0.88, roughness=0.26, clearcoat=0.16)
    m_baffle = make_pbr_mat("alpha_baffle", (0.048, 0.052, 0.064), metallic=0.70, roughness=0.36)
    m_brass = make_pbr_mat("alpha_brass", (0.86, 0.69, 0.38), metallic=0.95, roughness=0.20)
    m_surround = make_pbr_mat("alpha_surround", (0.028, 0.030, 0.035), metallic=0.06, roughness=0.68)
    m_cone = make_pbr_mat("alpha_cone", (0.17, 0.185, 0.215), metallic=0.46, roughness=0.35)
    m_copper = make_pbr_mat("alpha_copper", (0.86, 0.52, 0.26), metallic=0.96, roughness=0.16)
    m_led = make_pbr_mat("alpha_led", (0.85, 0.92, 1.0), metallic=0.0, roughness=0.2, emission=(0.72, 0.86, 1.0), emission_strength=1.4)

    # Note: In Blender Z is up, -Y is front (+Z in glTF after export).
    # Main CNC billet body (1.62 W x 0.90 D x 2.18 H) + front acoustic baffle slab
    chassis = add_beveled_box("chassis_body", (1.62, 0.90, 2.18), location=(0, 0, 1.14), bevel_width=0.11, segments=5, mat=m_chassis)
    baffle = add_beveled_box("front_baffle", (1.42, 0.08, 1.98), location=(0, -0.425, 1.14), bevel_width=0.025, segments=3, mat=m_baffle)

    # Cut recessed cylindrical pockets into chassis & baffle so cones, domes, and phase plugs are 100% unoccluded
    cut_cylinder_pocket([chassis, baffle], radius=0.33, depth=0.34, location=(0, -0.44, 1.67), vertices=56)
    cut_cylinder_pocket([chassis, baffle], radius=0.495, depth=0.38, location=(0, -0.44, 0.81), vertices=64)

    # Sealed dark inner driver baskets at rear of pockets
    add_cylinder("tweeter_basket_back", 0.332, 0.02, vertices=48, location=(0, -0.30, 1.67), rotation=(math.pi / 2, 0, 0), mat=m_baffle)
    add_cylinder("woofer_basket_back", 0.498, 0.02, vertices=56, location=(0, -0.28, 0.81), rotation=(math.pi / 2, 0, 0), mat=m_baffle)

    # Precision chamfered outer brass perimeter inlay frame
    add_beveled_box("chassis_trim_top", (1.48, 0.022, 0.018), location=(0, -0.468, 2.13), bevel_width=0.004, segments=2, mat=m_brass)
    add_beveled_box("chassis_trim_bot", (1.48, 0.022, 0.018), location=(0, -0.468, 0.14), bevel_width=0.004, segments=2, mat=m_brass)

    # Upper Tweeter Waveguide Horn (revolved concave acoustic lens facing -Y, copper dome inside open throat)
    horn_prof = [(0.332, 0.012), (0.31, 0.0), (0.23, -0.055), (0.145, -0.105), (0.095, -0.125)]
    add_lathe_profile("tweeter_waveguide", horn_prof, segments=56, location=(0, -0.468, 1.67), rotation=(math.pi / 2, 0, 0), mat=m_cone)
    add_lathe_profile("tweeter_trim", [(0.348, 0.012), (0.326, 0.012), (0.326, -0.008), (0.348, -0.008)], segments=56, location=(0, -0.472, 1.67), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    add_lathe_profile("tweeter_inner_ring", [(0.118, 0.004), (0.102, 0.004), (0.102, -0.004), (0.118, -0.004)], segments=44, location=(0, -0.362, 1.67), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.102, location=(0, -0.368, 1.67))
    dome = bpy.context.active_object
    dome.name = "tweeter_dome"
    dome.scale = (1.0, 0.78, 1.0)
    bpy.ops.object.transform_apply(scale=True)
    set_smooth(dome)
    dome.data.materials.append(m_copper)

    # Subtle micro-LED status slit
    add_beveled_box("status_slit", (0.54, 0.014, 0.015), location=(0, -0.474, 1.335), bevel_width=0.003, segments=2, mat=m_led)

    # Lower 7-inch High-Excursion Woofer (half-roll surround + ribbed parabolic cone + machined brass phase plug)
    surr_prof = [(0.495, 0.0), (0.472, 0.036), (0.435, 0.044), (0.398, 0.024), (0.378, -0.006)]
    add_lathe_profile("woofer_surround", surr_prof, segments=64, location=(0, -0.468, 0.81), rotation=(math.pi / 2, 0, 0), mat=m_surround)
    cone_prof = [(0.384, -0.004), (0.32, -0.048), (0.245, -0.095), (0.17, -0.132), (0.102, -0.155)]
    add_lathe_profile("woofer_cone", cone_prof, segments=64, location=(0, -0.468, 0.81), rotation=(math.pi / 2, 0, 0), mat=m_cone)
    # Concentric machined tension ribs on cone for crisp specular modeling
    for r_rib, y_rib in [(0.31, -0.425), (0.225, -0.382)]:
        add_lathe_profile(f"woofer_rib_{r_rib}", [(r_rib + 0.009, 0.005), (r_rib, 0.005), (r_rib, -0.003)], segments=56, location=(0, y_rib, 0.81), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    add_lathe_profile("woofer_trim", [(0.520, 0.012), (0.490, 0.012), (0.490, -0.01), (0.520, -0.01)], segments=64, location=(0, -0.472, 0.81), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    add_cylinder("woofer_phase_plug", 0.088, 0.16, vertices=36, location=(0, -0.385, 0.81), rotation=(math.pi / 2, 0, 0), bevel=0.028, mat=m_copper)

    # Lower Machined Knurled Rotary Volume Dial (cleanly spaced below woofer ring & above bottom trim)
    add_cylinder("volume_dial", 0.068, 0.055, vertices=40, location=(0, -0.484, 0.225), rotation=(math.pi / 2, 0, 0), bevel=0.012, mat=m_chassis)
    add_lathe_profile("volume_dial_ring", [(0.076, 0.01), (0.066, 0.01), (0.066, -0.01), (0.076, -0.01)], segments=40, location=(0, -0.472, 0.225), rotation=(math.pi / 2, 0, 0), mat=m_brass)

    # Side Opposing Force-Cancelling Passive Radiators
    for sx, side_name in [(-0.815, "left"), (0.815, "right")]:
        rot_y = math.pi / 2 if sx > 0 else -math.pi / 2
        add_cylinder(f"radiator_{side_name}", 0.34, 0.04, vertices=40, location=(sx, 0.0, 1.02), rotation=(0, rot_y, 0), bevel=0.01, mat=m_surround)
        add_cylinder(f"radiator_cap_{side_name}", 0.26, 0.055, vertices=40, location=(sx * 1.01, 0.0, 1.02), rotation=(0, rot_y, 0), bevel=0.012, mat=m_chassis)

    # Rear CNC Heatsink Fins & Machined Brass Binding Posts
    for i in range(9):
        fx = -0.48 + i * 0.12
        add_beveled_box(f"heatsink_fin_{i}", (0.022, 0.055, 1.12), location=(fx, 0.46, 1.24), bevel_width=0.004, segments=2, mat=m_chassis)
    add_beveled_box("rear_io_plate", (0.72, 0.025, 0.32), location=(0, 0.455, 0.42), bevel_width=0.008, segments=2, mat=m_baffle)
    for bx in [-0.14, 0.14]:
        add_cylinder(f"binding_post_{bx}", 0.032, 0.065, vertices=24, location=(bx, 0.485, 0.42), rotation=(math.pi / 2, 0, 0), bevel=0.005, mat=m_brass)

    # Sculpted Isolation Plinth Base & Dampened Feet
    add_beveled_box("isolation_plinth", (1.48, 0.82, 0.065), location=(0, 0, 0.035), bevel_width=0.015, segments=3, mat=m_baffle)

    export_glb("monolith_01.glb")


# ==============================================================================
# 2. ALPHA REFERENCE DUO — Studio Bookshelf Reference Monitor (Single Unit)
# ==============================================================================
def build_reference_duo():
    clear_scene()
    m_chassis = make_pbr_mat("duo_chassis", (0.095, 0.105, 0.128), metallic=0.86, roughness=0.28, clearcoat=0.14)
    m_walnut = make_pbr_mat("duo_walnut", (0.16, 0.095, 0.058), metallic=0.0, roughness=0.44, clearcoat=0.10)
    m_brass = make_pbr_mat("duo_brass", (0.86, 0.69, 0.38), metallic=0.95, roughness=0.20)
    m_surround = make_pbr_mat("duo_surround", (0.028, 0.030, 0.035), metallic=0.06, roughness=0.70)
    m_cone = make_pbr_mat("duo_cone", (0.17, 0.185, 0.215), metallic=0.44, roughness=0.36)
    m_copper = make_pbr_mat("duo_copper", (0.86, 0.52, 0.26), metallic=0.96, roughness=0.16)

    # Core cabinet + Architectural walnut side cheeks
    duo_body = add_beveled_box("duo_body", (0.96, 0.72, 1.38), location=(0, 0, 0.76), bevel_width=0.06, segments=4, mat=m_chassis)
    cut_cylinder_pocket([duo_body], radius=0.222, depth=0.26, location=(0, -0.34, 1.10), vertices=48)
    cut_cylinder_pocket([duo_body], radius=0.342, depth=0.28, location=(0, -0.34, 0.52), vertices=56)
    add_cylinder("duo_tw_back", 0.224, 0.02, vertices=40, location=(0, -0.23, 1.10), rotation=(math.pi / 2, 0, 0), mat=m_surround)
    add_cylinder("duo_wf_back", 0.344, 0.02, vertices=48, location=(0, -0.22, 0.52), rotation=(math.pi / 2, 0, 0), mat=m_surround)

    for sx in [-0.495, 0.495]:
        add_beveled_box(f"duo_cheek_{sx}", (0.045, 0.68, 1.32), location=(sx, 0, 0.76), bevel_width=0.015, segments=3, mat=m_walnut)

    # Tweeter horn + copper dome
    add_lathe_profile("duo_horn", [(0.222, 0.008), (0.16, -0.052), (0.082, -0.088)], segments=48, location=(0, -0.362, 1.10), rotation=(math.pi / 2, 0, 0), mat=m_cone)
    add_lathe_profile("duo_horn_trim", [(0.236, 0.008), (0.218, 0.008), (0.218, -0.006), (0.236, -0.006)], segments=48, location=(0, -0.365, 1.10), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=14, radius=0.072, location=(0, -0.292, 1.10))
    d = bpy.context.active_object
    d.name = "duo_tweeter_dome"
    set_smooth(d)
    d.data.materials.append(m_copper)

    # 6-inch Mid-Woofer
    add_lathe_profile("duo_surround", [(0.342, 0.0), (0.32, 0.028), (0.28, 0.030), (0.26, -0.005)], segments=56, location=(0, -0.362, 0.52), rotation=(math.pi / 2, 0, 0), mat=m_surround)
    add_lathe_profile("duo_cone", [(0.268, -0.004), (0.18, -0.062), (0.085, -0.095)], segments=56, location=(0, -0.362, 0.52), rotation=(math.pi / 2, 0, 0), mat=m_cone)
    add_lathe_profile("duo_woofer_trim", [(0.360, 0.008), (0.336, 0.008), (0.336, -0.008), (0.360, -0.008)], segments=56, location=(0, -0.365, 0.52), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    add_cylinder("duo_phase_plug", 0.062, 0.11, vertices=28, location=(0, -0.305, 0.52), rotation=(math.pi / 2, 0, 0), bevel=0.016, mat=m_brass)

    # Damped aluminum isolation base
    add_beveled_box("duo_base", (0.90, 0.66, 0.065), location=(0, 0, 0.035), bevel_width=0.015, segments=3, mat=m_chassis)

    export_glb("reference_duo.glb")


# ==============================================================================
# 3. ALPHA ARC CINEMA BAR — Flagship 7.1.2 Sculpted Soundbar
# ==============================================================================
def build_arc_cinema_bar():
    clear_scene()
    m_chassis = make_pbr_mat("arc_chassis", (0.095, 0.105, 0.125), metallic=0.88, roughness=0.25, clearcoat=0.16)
    m_fabric = make_pbr_mat("arc_fabric", (0.045, 0.048, 0.058), metallic=0.12, roughness=0.76)
    m_brass = make_pbr_mat("arc_brass", (0.86, 0.69, 0.38), metallic=0.95, roughness=0.20)
    m_cone = make_pbr_mat("arc_cone", (0.17, 0.185, 0.215), metallic=0.45, roughness=0.35)

    # Sculpted low-profile bar chassis (3.25 W x 0.62 D x 0.44 H) + Recessed acoustic woven fascia
    arc_body = add_beveled_box("arc_body", (3.25, 0.62, 0.44), location=(0, 0, 0.24), bevel_width=0.11, segments=5, mat=m_chassis)
    arc_fascia = add_beveled_box("arc_fascia", (2.82, 0.06, 0.32), location=(0, -0.295, 0.24), bevel_width=0.025, segments=3, mat=m_fabric)

    # Cut 3 front driver pockets so cones & brass phase plugs pop cleanly
    for dx, r_out in [(-0.98, 0.145), (0.0, 0.122), (0.98, 0.145)]:
        cut_cylinder_pocket([arc_body, arc_fascia], radius=r_out, depth=0.20, location=(dx, -0.30, 0.24), vertices=44)
        add_cylinder(f"arc_back_{dx}", r_out + 0.002, 0.015, vertices=36, location=(dx, -0.22, 0.24), rotation=(math.pi / 2, 0, 0), mat=m_fabric)

    # Signature top horizontal champagne hairline trim
    add_beveled_box("arc_brass_rail", (2.90, 0.018, 0.015), location=(0, -0.325, 0.415), bevel_width=0.003, segments=2, mat=m_brass)

    # 3 Precision Front Drivers (L / C / R)
    for dx, r_out in [(-0.98, 0.145), (0.0, 0.122), (0.98, 0.145)]:
        add_lathe_profile(f"arc_trim_{dx}", [(r_out + 0.014, 0.008), (r_out, 0.008), (r_out, -0.006), (r_out + 0.014, -0.006)], segments=44, location=(dx, -0.328, 0.24), rotation=(math.pi / 2, 0, 0), mat=m_brass)
        add_lathe_profile(f"arc_cone_{dx}", [(r_out, 0.0), (r_out * 0.55, -0.048), (r_out * 0.24, -0.065)], segments=44, location=(dx, -0.325, 0.24), rotation=(math.pi / 2, 0, 0), mat=m_cone)
        add_cylinder(f"arc_plug_{dx}", r_out * 0.24, 0.065, vertices=24, location=(dx, -0.295, 0.24), rotation=(math.pi / 2, 0, 0), bevel=0.01, mat=m_brass)

    # Top-firing Atmos Waveguide Ports
    for ax in [-0.72, 0.72]:
        add_cylinder(f"arc_atmos_{ax}", 0.13, 0.025, vertices=36, location=(ax, 0.0, 0.455), bevel=0.006, mat=m_fabric)
        add_lathe_profile(f"arc_atmos_ring_{ax}", [(0.145, 0.006), (0.13, 0.006), (0.13, -0.005), (0.145, -0.005)], segments=36, location=(ax, 0.0, 0.462), mat=m_brass)

    # Low-profile isolation feet
    for fx in [-1.15, 1.15]:
        add_beveled_box(f"arc_foot_{fx}", (0.34, 0.42, 0.025), location=(fx, 0, 0.014), bevel_width=0.006, segments=2, mat=m_chassis)

    export_glb("arc_cinema_bar.glb")


# ==============================================================================
# 4. ARCHITECTURAL LOUNGE CHAIR — Mid-Century Walnut & Bouclé (Worlds)
# ==============================================================================
def build_lounge_chair():
    clear_scene()
    m_walnut = make_pbr_mat("chair_walnut", (0.16, 0.095, 0.055), metallic=0.0, roughness=0.42, clearcoat=0.12)
    m_boucle = make_pbr_mat("chair_boucle", (0.58, 0.54, 0.49), metallic=0.0, roughness=0.88)
    m_steel = make_pbr_mat("chair_steel", (0.07, 0.075, 0.085), metallic=0.85, roughness=0.35)

    # Molded walnut outer seat & backrest shell (gently reclined)
    seat_shell = add_beveled_box("seat_shell", (0.82, 0.78, 0.045), location=(0, 0, 0.36), bevel_width=0.018, segments=3, mat=m_walnut)
    seat_shell.rotation_euler = (math.radians(-6), 0, 0)
    back_shell = add_beveled_box("back_shell", (0.82, 0.045, 0.54), location=(0, 0.39, 0.66), bevel_width=0.018, segments=3, mat=m_walnut)
    back_shell.rotation_euler = (math.radians(16), 0, 0)

    # Tailored chamfered bouclé cushions (plush, sculpted)
    seat_cush = add_beveled_box("seat_cushion", (0.76, 0.72, 0.13), location=(0, -0.02, 0.445), bevel_width=0.048, segments=5, mat=m_boucle)
    seat_cush.rotation_euler = (math.radians(-6), 0, 0)
    back_cush = add_beveled_box("back_cushion", (0.76, 0.13, 0.48), location=(0, 0.31, 0.69), bevel_width=0.048, segments=5, mat=m_boucle)
    back_cush.rotation_euler = (math.radians(16), 0, 0)

    # Sculpted walnut armrests
    for ax in [-0.42, 0.42]:
        arm = add_beveled_box(f"arm_{ax}", (0.06, 0.64, 0.04), location=(ax, 0.03, 0.58), bevel_width=0.014, segments=3, mat=m_walnut)
        # Slender splayed architectural steel legs
        for ly, tilt_x in [(-0.28, -0.14), (0.30, 0.16)]:
            leg = add_cylinder(f"leg_{ax}_{ly}", 0.016, 0.40, vertices=16, location=(ax * 0.92, ly, 0.19), rotation=(tilt_x, -0.08 if ax < 0 else 0.08, 0), mat=m_steel)
        # Arm support strut
        add_cylinder(f"strut_{ax}", 0.014, 0.24, vertices=16, location=(ax, -0.18, 0.46), mat=m_steel)

    export_glb("lounge_chair.glb")


# ==============================================================================
# 5. COASTAL BASALT CLUSTER — Faceted Architectural Geology (Explorer)
# ==============================================================================
def build_basalt_cluster():
    clear_scene()
    m_basalt = make_pbr_mat("coastal_basalt", (0.14, 0.155, 0.175), metallic=0.04, roughness=0.68)

    rng = random.Random(42)
    # Build interlocking faceted basalt rock columns/shelves with crisp natural ridges
    specs = [
        (0.0, 0.0, 0.45, 2.4, 1.9, 1.15),
        (-1.6, 0.4, 0.35, 1.8, 1.5, 0.92),
        (1.7, -0.3, 0.30, 1.7, 1.6, 0.85),
        (-0.5, -1.2, 0.22, 1.6, 1.2, 0.65),
        (0.8, 1.1, 0.55, 1.5, 1.4, 1.25),
    ]

    for idx, (x, y, z, sx, sy, sz) in enumerate(specs):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1.0, location=(x, y, z))
        rock = bpy.context.active_object
        rock.name = f"basalt_{idx}"
        mesh = rock.data
        for v in mesh.vertices:
            co = v.co
            # Layered stratified basalt shelves + crisp angular noise
            n = (
                math.sin(co.x * 3.1 + idx) * math.cos(co.y * 2.7 - idx) * 0.16
                + math.sin(co.z * 5.4) * 0.08
                + (rng.random() - 0.5) * 0.06
            )
            co.x = co.x * sx * (1.0 + n)
            co.y = co.y * sy * (1.0 + n)
            # Flatten top slightly for geological shelf realism
            cz = co.z * sz * (1.0 + n * 0.7)
            if cz > sz * 0.55:
                cz = sz * 0.55 + (cz - sz * 0.55) * 0.25
            co.z = max(-0.2, cz)
        mesh.update()
        # Keep faceted geological planes (flat shading + sharp ridges, NOT glossy smooth blobs!)
        mesh.polygons.foreach_set("use_smooth", [False] * len(mesh.polygons))
        rock.data.materials.append(m_basalt)

    export_glb("basalt_cluster.glb")


# ==============================================================================
# 6. ARCHITECTURAL PLANTER URN — Travertine Vessel & Organic Fronds (Social One)
# ==============================================================================
def build_planter_urn():
    clear_scene()
    m_stone = make_pbr_mat("planter_travertine", (0.28, 0.27, 0.25), metallic=0.0, roughness=0.78)
    m_soil = make_pbr_mat("planter_soil", (0.08, 0.07, 0.06), metallic=0.0, roughness=0.95)
    m_foliage = make_pbr_mat("planter_foliage", (0.12, 0.20, 0.13), metallic=0.0, roughness=0.62)

    # Fluted architectural cylindrical vessel
    vessel_prof = [(0.24, 0.0), (0.30, 0.18), (0.33, 0.48), (0.31, 0.54), (0.27, 0.54), (0.25, 0.46)]
    add_lathe_profile("planter_vessel", vessel_prof, segments=36, location=(0, 0, 0), mat=m_stone)
    add_cylinder("planter_soil_bed", 0.26, 0.04, vertices=24, location=(0, 0, 0.47), mat=m_soil)

    # Organic curved botanical blades/fronds (replaces geometric cones)
    rng = random.Random(77)
    for i in range(14):
        ang = (i / 14.0) * math.tau + rng.uniform(-0.15, 0.15)
        lean = rng.uniform(0.22, 0.58)
        h = rng.uniform(0.45, 0.82)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(math.cos(ang) * 0.08, math.sin(ang) * 0.08, 0.48 + h * 0.45))
        blade = bpy.context.active_object
        blade.name = f"frond_{i}"
        blade.scale = (0.055, 0.012, h)
        blade.rotation_euler = (math.sin(ang) * lean, -math.cos(ang) * lean, ang)
        bpy.ops.object.transform_apply(scale=True)
        bev = blade.modifiers.new("Bevel", type='BEVEL')
        bev.width = 0.005
        bev.segments = 2
        bpy.ops.object.modifier_apply(modifier="Bevel")
        set_smooth(blade)
        blade.data.materials.append(m_foliage)

    export_glb("planter_urn.glb")


# ==============================================================================
# 7. ALPHA NOMAD PRO — Rugged IP67 Cylindrical Billet Portable
# ==============================================================================
def build_nomad_pro():
    clear_scene()
    m_chassis = make_pbr_mat("nomad_chassis", (0.14, 0.19, 0.14), metallic=0.78, roughness=0.34, clearcoat=0.10)
    m_rubber = make_pbr_mat("nomad_rubber", (0.04, 0.045, 0.05), metallic=0.04, roughness=0.86)
    m_brass = make_pbr_mat("nomad_brass", (0.86, 0.69, 0.38), metallic=0.95, roughness=0.20)
    m_cone = make_pbr_mat("nomad_cone", (0.16, 0.175, 0.20), metallic=0.42, roughness=0.36)

    # Main horizontal cylindrical billet shell (1.68 W x 0.76 D)
    nomad_body = add_cylinder("nomad_body", 0.37, 1.54, vertices=48, location=(0, 0, 0.40), rotation=(0, math.pi / 2, 0), bevel=0.04, mat=m_chassis)
    for dx in [-0.36, 0.36]:
        cut_cylinder_pocket([nomad_body], radius=0.212, depth=0.22, location=(dx, -0.34, 0.40), vertices=44)
        add_cylinder(f"nomad_back_{dx}", 0.214, 0.015, vertices=36, location=(dx, -0.26, 0.40), rotation=(math.pi / 2, 0, 0), mat=m_rubber)

    # Tactical rubberized shock bumpers & brass end passive radiators
    for sx in [-0.79, 0.79]:
        add_cylinder(f"nomad_bumper_{sx}", 0.395, 0.14, vertices=48, location=(sx, 0, 0.40), rotation=(0, math.pi / 2, 0), bevel=0.03, mat=m_rubber)
        add_cylinder(f"nomad_radiator_{sx}", 0.25, 0.04, vertices=36, location=(sx + (0.07 if sx > 0 else -0.07), 0, 0.40), rotation=(0, math.pi / 2, 0), bevel=0.01, mat=m_brass)

    # Dual front drivers with machined brass trim rings
    for dx in [-0.36, 0.36]:
        add_lathe_profile(f"nomad_trim_{dx}", [(0.232, 0.008), (0.21, 0.008), (0.21, -0.008), (0.232, -0.008)], segments=44, location=(dx, -0.375, 0.40), rotation=(math.pi / 2, 0, 0), mat=m_brass)
        add_lathe_profile(f"nomad_cone_{dx}", [(0.21, 0.0), (0.12, -0.055), (0.055, -0.075)], segments=44, location=(dx, -0.372, 0.40), rotation=(math.pi / 2, 0, 0), mat=m_cone)
        add_cylinder(f"nomad_plug_{dx}", 0.052, 0.075, vertices=24, location=(dx, -0.335, 0.40), rotation=(math.pi / 2, 0, 0), bevel=0.01, mat=m_brass)

    # Sculpted machined brass carry handle arch (grounded on top lugs)
    for hx in [-0.42, 0.42]:
        add_cylinder(f"nomad_lug_{hx}", 0.042, 0.14, vertices=20, location=(hx, 0, 0.79), bevel=0.008, mat=m_rubber)
    add_beveled_box("nomad_handle_bar", (0.90, 0.055, 0.048), location=(0, 0, 0.87), bevel_width=0.018, segments=3, mat=m_brass)

    # Tactile top control buttons + flat rubber base foot
    for bx in [-0.14, 0.0, 0.14]:
        add_cylinder(f"nomad_btn_{bx}", 0.028, 0.025, vertices=18, location=(bx, -0.10, 0.77), bevel=0.005, mat=m_rubber)
    add_beveled_box("nomad_foot", (1.16, 0.38, 0.05), location=(0, 0, 0.025), bevel_width=0.015, segments=2, mat=m_rubber)

    export_glb("nomad_pro.glb")


# ==============================================================================
# 8. ALPHA PULSE GO — Compact Square Architectural Pocket Speaker
# ==============================================================================
def build_pulse_go():
    clear_scene()
    m_chassis = make_pbr_mat("pulse_chassis", (0.58, 0.13, 0.09), metallic=0.72, roughness=0.32, clearcoat=0.14)
    m_fabric = make_pbr_mat("pulse_fabric", (0.045, 0.048, 0.055), metallic=0.06, roughness=0.84)
    m_brass = make_pbr_mat("pulse_brass", (0.86, 0.69, 0.38), metallic=0.95, roughness=0.20)
    m_cone = make_pbr_mat("pulse_cone", (0.16, 0.175, 0.205), metallic=0.42, roughness=0.36)
    m_rubber = make_pbr_mat("pulse_rubber", (0.04, 0.045, 0.05), metallic=0.04, roughness=0.88)

    # Sculpted pocket billet square (1.08 W x 0.52 D x 1.08 H)
    pulse_body = add_beveled_box("pulse_body", (1.08, 0.52, 1.08), location=(0, 0, 0.56), bevel_width=0.18, segments=5, mat=m_chassis)
    pulse_fascia = add_beveled_box("pulse_fascia", (0.86, 0.05, 0.86), location=(0, -0.255, 0.56), bevel_width=0.12, segments=4, mat=m_fabric)
    cut_cylinder_pocket([pulse_body, pulse_fascia], radius=0.318, depth=0.22, location=(0, -0.25, 0.56), vertices=48)
    add_cylinder("pulse_back", 0.32, 0.015, vertices=40, location=(0, -0.16, 0.56), rotation=(math.pi / 2, 0, 0), mat=m_rubber)

    # Single coaxial driver
    add_lathe_profile("pulse_trim", [(0.342, 0.008), (0.315, 0.008), (0.315, -0.008), (0.342, -0.008)], segments=48, location=(0, -0.285, 0.56), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    add_lathe_profile("pulse_cone", [(0.315, 0.0), (0.19, -0.065), (0.08, -0.092)], segments=48, location=(0, -0.282, 0.56), rotation=(math.pi / 2, 0, 0), mat=m_cone)
    add_cylinder("pulse_plug", 0.076, 0.085, vertices=28, location=(0, -0.235, 0.56), rotation=(math.pi / 2, 0, 0), bevel=0.014, mat=m_brass)

    # Corner machined strap loop
    bpy.ops.mesh.primitive_torus_add(major_radius=0.13, minor_radius=0.024, major_segments=28, minor_segments=12, location=(0.52, 0, 1.04), rotation=(0, math.pi / 4, 0))
    loop = bpy.context.active_object
    loop.name = "pulse_loop"
    set_smooth(loop)
    loop.data.materials.append(m_rubber)

    add_beveled_box("pulse_foot", (0.72, 0.34, 0.03), location=(0, 0, 0.015), bevel_width=0.008, segments=2, mat=m_rubber)

    export_glb("pulse_go.glb")


# ==============================================================================
# 9. ALPHA TITAN 800 — 800W Architectural Party Tower
# ==============================================================================
def build_titan_800():
    clear_scene()
    m_chassis = make_pbr_mat("titan_chassis", (0.085, 0.095, 0.115), metallic=0.86, roughness=0.28, clearcoat=0.14)
    m_baffle = make_pbr_mat("titan_baffle", (0.045, 0.048, 0.058), metallic=0.65, roughness=0.38)
    m_brass = make_pbr_mat("titan_brass", (0.86, 0.69, 0.38), metallic=0.95, roughness=0.20)
    m_surround = make_pbr_mat("titan_surround", (0.028, 0.030, 0.035), metallic=0.06, roughness=0.72)
    m_cone = make_pbr_mat("titan_cone", (0.165, 0.18, 0.21), metallic=0.45, roughness=0.35)
    m_copper = make_pbr_mat("titan_copper", (0.86, 0.52, 0.26), metallic=0.96, roughness=0.16)

    # Tall monolithic tower (1.38 W x 0.98 D x 2.34 H)
    titan_body = add_beveled_box("titan_body", (1.38, 0.98, 2.34), location=(0, 0, 1.22), bevel_width=0.12, segments=5, mat=m_chassis)
    titan_baffle = add_beveled_box("titan_baffle", (1.18, 0.06, 2.12), location=(0, -0.475, 1.22), bevel_width=0.03, segments=3, mat=m_baffle)

    for wz in [0.72, 1.68]:
        cut_cylinder_pocket([titan_body, titan_baffle], radius=0.442, depth=0.32, location=(0, -0.48, wz), vertices=56)
        add_cylinder(f"titan_back_{wz}", 0.445, 0.02, vertices=48, location=(0, -0.35, wz), rotation=(math.pi / 2, 0, 0), mat=m_baffle)

    # Dual 8-inch high-excursion woofers
    for wz in [0.72, 1.68]:
        add_lathe_profile(f"titan_surr_{wz}", [(0.442, 0.0), (0.41, 0.032), (0.37, 0.026), (0.35, -0.005)], segments=56, location=(0, -0.505, wz), rotation=(math.pi / 2, 0, 0), mat=m_surround)
        add_lathe_profile(f"titan_cone_{wz}", [(0.36, -0.004), (0.24, -0.072), (0.105, -0.12)], segments=56, location=(0, -0.505, wz), rotation=(math.pi / 2, 0, 0), mat=m_cone)
        add_lathe_profile(f"titan_trim_{wz}", [(0.465, 0.01), (0.435, 0.01), (0.435, -0.01), (0.465, -0.01)], segments=56, location=(0, -0.51, wz), rotation=(math.pi / 2, 0, 0), mat=m_brass)
        add_cylinder(f"titan_plug_{wz}", 0.084, 0.135, vertices=32, location=(0, -0.435, wz), rotation=(math.pi / 2, 0, 0), bevel=0.022, mat=m_copper)

    # Horizontal acoustic brass divider rail + top control deck
    add_beveled_box("titan_divider", (0.96, 0.022, 0.022), location=(0, -0.512, 1.20), bevel_width=0.004, segments=2, mat=m_brass)
    add_beveled_box("titan_top_deck", (0.84, 0.34, 0.025), location=(0, -0.12, 2.395), bevel_width=0.008, segments=2, mat=m_baffle)
    for tx in [-0.22, 0.0, 0.22]:
        add_cylinder(f"titan_knob_{tx}", 0.048, 0.035, vertices=24, location=(tx, -0.12, 2.42), bevel=0.006, mat=m_brass)

    # Recessed side architectural grab rails
    for sx in [-0.70, 0.70]:
        add_beveled_box(f"titan_handle_{sx}", (0.03, 0.32, 0.045), location=(sx, 0, 1.88), bevel_width=0.008, segments=2, mat=m_brass)

    # Isolation plinth base
    add_beveled_box("titan_plinth", (1.26, 0.88, 0.06), location=(0, 0, 0.03), bevel_width=0.015, segments=2, mat=m_baffle)

    export_glb("titan_800.glb")


# ==============================================================================
# 10. ALPHA TERRA SUB — 22 Hz Architectural Monolith Subwoofer
# ==============================================================================
def build_terra_sub():
    clear_scene()
    m_chassis = make_pbr_mat("terra_chassis", (0.088, 0.098, 0.118), metallic=0.86, roughness=0.28, clearcoat=0.14)
    m_baffle = make_pbr_mat("terra_baffle", (0.035, 0.038, 0.046), metallic=0.45, roughness=0.48)
    m_brass = make_pbr_mat("terra_brass", (0.86, 0.69, 0.38), metallic=0.95, roughness=0.20)
    m_surround = make_pbr_mat("terra_surround", (0.028, 0.030, 0.035), metallic=0.06, roughness=0.72)
    m_cone = make_pbr_mat("terra_cone", (0.16, 0.175, 0.205), metallic=0.44, roughness=0.36)

    # Dense acoustic cube (1.50 W x 1.46 D x 1.44 H) elevated on machined isolation cones
    terra_body = add_beveled_box("terra_body", (1.50, 1.46, 1.44), location=(0, 0, 0.86), bevel_width=0.13, segments=5, mat=m_chassis)
    cut_cylinder_pocket([terra_body], radius=0.562, depth=0.38, location=(0, -0.70, 0.92), vertices=64)
    add_cylinder("terra_back", 0.565, 0.02, vertices=56, location=(0, -0.54, 0.92), rotation=(math.pi / 2, 0, 0), mat=m_baffle)

    # 10-inch front high-excursion woofer
    add_lathe_profile("terra_surround", [(0.562, 0.0), (0.52, 0.048), (0.47, 0.042), (0.44, -0.01)], segments=64, location=(0, -0.732, 0.92), rotation=(math.pi / 2, 0, 0), mat=m_surround)
    add_lathe_profile("terra_cone", [(0.45, -0.008), (0.30, -0.095), (0.14, -0.15)], segments=64, location=(0, -0.732, 0.92), rotation=(math.pi / 2, 0, 0), mat=m_cone)
    add_lathe_profile("terra_trim", [(0.59, 0.012), (0.555, 0.012), (0.555, -0.01), (0.59, -0.01)], segments=64, location=(0, -0.738, 0.92), rotation=(math.pi / 2, 0, 0), mat=m_brass)
    add_cylinder("terra_dustcap", 0.148, 0.11, vertices=36, location=(0, -0.635, 0.92), rotation=(math.pi / 2, 0, 0), bevel=0.032, mat=m_brass)

    # Lower slotted laminar bass-reflex port
    add_beveled_box("terra_port", (0.94, 0.08, 0.09), location=(0, -0.71, 0.25), bevel_width=0.018, segments=3, mat=m_baffle)

    # 4 Machined Brass Isolation Cones
    for ix in [-0.54, 0.54]:
        for iy in [-0.52, 0.52]:
            bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.075, radius2=0.018, depth=0.14, location=(ix, iy, 0.07), rotation=(math.pi, 0, 0))
            cone = bpy.context.active_object
            cone.name = f"terra_foot_{ix}_{iy}"
            set_smooth(cone)
            cone.data.materials.append(m_brass)

    export_glb("terra_sub.glb")


# ==============================================================================
# 11. ALPHA MAGNETIC ISO-DOCK & STRAP — CNC Billet Charging Puck & Loop
# ==============================================================================
def build_iso_dock():
    clear_scene()
    m_chassis = make_pbr_mat("dock_chassis", (0.54, 0.56, 0.60), metallic=0.92, roughness=0.24, clearcoat=0.12)
    m_pad = make_pbr_mat("dock_pad", (0.04, 0.045, 0.052), metallic=0.06, roughness=0.86)
    m_brass = make_pbr_mat("dock_brass", (0.85, 0.68, 0.36), metallic=0.96, roughness=0.18)
    m_strap = make_pbr_mat("dock_strap", (0.12, 0.13, 0.15), metallic=0.08, roughness=0.84)

    # Weighted rubber base + angled CNC aluminum puck
    add_cylinder("dock_base_pad", 0.66, 0.05, vertices=48, location=(0, 0, 0.025), bevel=0.01, mat=m_pad)
    add_lathe_profile("dock_body", [(0.65, 0.05), (0.64, 0.14), (0.54, 0.28), (0.50, 0.30), (0.0, 0.30)], segments=56, location=(0, 0, 0), mat=m_chassis)

    # Magnetic alignment ring + 3 recessed gold pogo pins
    add_lathe_profile("dock_mag_ring", [(0.36, 0.01), (0.33, 0.01), (0.33, -0.008), (0.36, -0.008)], segments=48, location=(0, 0, 0.305), mat=m_brass)
    for px in [-0.11, 0.0, 0.11]:
        add_cylinder(f"dock_pin_{px}", 0.022, 0.035, vertices=16, location=(px, 0, 0.312), bevel=0.005, mat=m_brass)

    # Sculpted braided carry strap loop resting cleanly at rear anchor
    bpy.ops.mesh.primitive_torus_add(major_radius=0.25, minor_radius=0.036, major_segments=36, minor_segments=14, location=(0, 0.18, 0.52), rotation=(math.radians(78), 0, 0))
    strap = bpy.context.active_object
    strap.name = "dock_strap"
    set_smooth(strap)
    strap.data.materials.append(m_strap)
    add_cylinder("dock_strap_clasp", 0.052, 0.08, vertices=20, location=(0, 0.14, 0.30), bevel=0.008, mat=m_brass)

    export_glb("iso_dock.glb")


if __name__ == "__main__":
    build_monolith_01()
    build_reference_duo()
    build_arc_cinema_bar()
    build_lounge_chair()
    build_basalt_cluster()
    build_planter_urn()
    build_nomad_pro()
    build_pulse_go()
    build_titan_800()
    build_terra_sub()
    build_iso_dock()
    print("ALL 11 ALPHA V17 BLENDER ASSETS GENERATED SUCCESSFULLY.")
