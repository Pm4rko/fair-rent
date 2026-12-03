"""Build the hero flat in Blender, bake its lighting and export it for the web.

    pip install bpy==5.3.0 pyoidn     # Blender as a Python module (headless, CPU) + Intel Open Image Denoise
    python3 scripts/3d/fetch_assets.py assets-3d
    python3 scripts/3d/build_flat.py --assets assets-3d --out public/3d --size 2048 --samples 128

Writes flat-poster.webp (the first scroll frame, path-traced) and desktop/ + mobile/ (glTF, the mobile textures at
half size). The committed files took about an hour on four CPU cores; --size 512 --samples 16 --no-poster is a
one-minute check.

A Swiss 3½-room flat (11 × 7.5 m): open living/dining/kitchen, bedroom, bath, hall. Shell, kitchen, bed, sofa and
dining set are modelled here; the rest is CC0 furniture from Poly Haven. Lighting (sun + sky HDRI + pendant lamps)
is path-traced once with Cycles and baked into three texture atlases, so the browser only draws textures.
The ceiling is baked (it shapes the light) but faces down: the web culls its back face, so from above you look in.

--preview renders the camera keys instead of baking, to check the look quickly.
"""
import argparse, json, math, os, sys, tempfile

import bpy  # first: addon_utils and bmesh only exist once bpy is loaded
import addon_utils
import bmesh
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument("--assets", default="assets-3d")
ap.add_argument("--out", default="public/3d")
ap.add_argument("--size", type=int, default=4096)
ap.add_argument("--samples", type=int, default=256)
ap.add_argument("--preview", action="store_true")
ap.add_argument("--no-poster", action="store_true")
args = ap.parse_args()

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CAMERA = json.load(open(os.path.join(ROOT, "src/components/home/flat-camera.json")))
A = os.path.abspath(args.assets)
OUT = os.path.abspath(args.out)
os.makedirs(OUT, exist_ok=True)

H = 2.6  # storey height
W = 11.0  # outer size of the flat
D = 7.5

bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable("cycles", default_set=True)
scene = bpy.context.scene


def collection(name):
    c = bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c


SHELL, FLOOR, FURN, TMP = collection("shell"), collection("floor"), collection("furniture"), collection("tmp")

# ---------------------------------------------------------------- materials


def principled(name, color=(0.8, 0.8, 0.8), rough=0.6, metal=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = m.node_tree.nodes["Principled BSDF"]
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    return m


def textured(name, folder, scale=1.0, tint=None, rough_mul=1.0, flat=None):
    """PBR texture in world-space box projection (objects here keep their origin at 0, so scale is in metres)."""
    m = principled(name)
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    tc, mp = nt.nodes.new("ShaderNodeTexCoord"), nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

    def img(file, data=False):
        n = nt.nodes.new("ShaderNodeTexImage")
        n.image = bpy.data.images.load(os.path.join(A, "textures", folder, file), check_existing=True)
        n.projection, n.projection_blend = "BOX", 0.25
        if data:
            n.image.colorspace_settings.name = "Non-Color"
        nt.links.new(mp.outputs["Vector"], n.inputs["Vector"])
        return n

    if flat:  # colour from a token, texture only for relief and roughness (plaster reads too grey otherwise)
        p.inputs["Base Color"].default_value = (*flat, 1)
    col = None if flat else img("diff.jpg").outputs["Color"]
    if tint and col:
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type, mix.blend_type = "RGBA", "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(col, mix.inputs["A"])
        mix.inputs["B"].default_value = (*tint, 1)
        col = mix.outputs["Result"]
    if col:
        nt.links.new(col, p.inputs["Base Color"])
    r = nt.nodes.new("ShaderNodeMath")
    r.operation, r.inputs[1].default_value = "MULTIPLY", rough_mul
    nt.links.new(img("rough.jpg", True).outputs["Color"], r.inputs[0])
    nt.links.new(r.outputs[0], p.inputs["Roughness"])
    nm = nt.nodes.new("ShaderNodeNormalMap")
    nm.inputs["Strength"].default_value = 0.6
    nt.links.new(img("nor.jpg", True).outputs["Color"], nm.inputs["Color"])
    nt.links.new(nm.outputs["Normal"], p.inputs["Normal"])
    return m


def srgb(h):
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)


M = {
    "plaster": textured("plaster", "white_plaster_02", 0.5, flat=srgb("efece6")),
    "parquet": textured("parquet", "herringbone_parquet", 0.55, tint=(1.35, 1.22, 1.05), rough_mul=1.6),
    "tiles": textured("tiles", "long_white_tiles", 0.8),
    "marble": textured("marble", "marble_01", 0.7, rough_mul=0.5),
    "linen": textured("linen", "rough_linen", 2.0, flat=srgb("f4f2ec")),
    "sofa": textured("sofa", "rough_linen", 2.0, flat=srgb("b9aa92")),
    "rug": textured("rug", "poly_wool_herringbone", 1.5, tint=srgb("e9e4d8")),
    "headboard": textured("headboard", "rough_linen", 2.0, flat=srgb("4f6b57")),
    "throw": textured("throw", "rough_linen", 2.0, flat=srgb("e2c24c")),
    "white": principled("white", srgb("f2f2ef"), 0.35),
    "front": principled("front", srgb("1f4a2c"), 0.45),  # kitchen fronts: forest, the brand's dark green
    "oak": textured("oak", "oak_veneer_01", 1.0, tint=(1.15, 1.05, 0.95)),
    "dark": principled("dark", srgb("2a2a28"), 0.4),
    "steel": principled("steel", srgb("c8c8c4"), 0.25, 1.0),
    "glass_black": principled("glass_black", srgb("111111"), 0.08),
    "concrete": principled("concrete", srgb("cfd3cd"), 0.8),
    "paper": principled("paper", srgb("fbfaf6"), 0.7),
    "mirror": principled("mirror", srgb("a9b4b6"), 0.05, 0.6),
}

# ---------------------------------------------------------------- geometry helpers


def box(name, x0, y0, z0, x1, y1, z1, mat, coll=SHELL, bevel=0.0, seg=3):
    """Axis-aligned box in world coordinates; origin stays at 0 so box-projected textures share one scale."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((x0 + (v.co.x + 0.5) * (x1 - x0), y0 + (v.co.y + 0.5) * (y1 - y0), z0 + (v.co.z + 0.5) * (z1 - z0)))
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    if mat:
        me.materials.append(mat)
    if bevel:
        b = ob.modifiers.new("bevel", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, seg, "ANGLE"
    return ob


def apply_modifiers(ob):
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(dg))
    ob.modifiers.clear()
    ob.data = me


def cut(ob, *cutters):
    for c in cutters:
        b = ob.modifiers.new("cut", "BOOLEAN")
        b.object, b.operation, b.solver = c, "DIFFERENCE", "EXACT"
    apply_modifiers(ob)
    for c in cutters:
        bpy.data.objects.remove(c)


PANES = []  # window glass, added only at export (see there)


def window(axis, at, a0, a1, z0, z1, depth):
    """White frame with a mullion in an opening of a wall that runs along `axis` ('x' or 'y') at coordinate `at`."""
    f, t = 0.06, 0.07  # frame width, frame depth

    def bar(b0, b1, h0, h1):
        if axis == "x":
            box("frame", b0, at - t / 2, h0, b1, at + t / 2, h1, M["white"])
        else:
            box("frame", at - t / 2, b0, h0, at + t / 2, b1, h1, M["white"])

    bar(a0, a1, z0, z0 + f)
    bar(a0, a1, z1 - f, z1)
    bar(a0, a0 + f, z0 + f, z1 - f)  # uprights stop at the rails: overlapping boxes flicker
    bar(a1 - f, a1, z0 + f, z1 - f)
    if a1 - a0 > 1.4:
        mid = (a0 + a1) / 2
        bar(mid - f / 2, mid + f / 2, z0 + f, z1 - f)
    PANES.append((axis, at, a0 + f, a1 - f, z0 + f, z1 - f))


def wall(x0, y0, x1, y1, holes=(), windows=False):
    """A wall with door/window openings (along-wall start, end, bottom, top)."""
    ob = box("wall", x0, y0, 0, x1, y1, H, M["plaster"])
    along_x = (x1 - x0) > (y1 - y0)
    cutters = []
    for a0, a1, z0, z1 in holes:
        if along_x:
            cutters.append(box("c", a0, y0 - 0.1, z0, a1, y1 + 0.1, z1, None, TMP))
        else:
            cutters.append(box("c", x0 - 0.1, a0, z0, x1 + 0.1, a1, z1, None, TMP))
        if windows:
            window("x" if along_x else "y", (y0 + y1) / 2 if along_x else (x0 + x1) / 2, a0, a1, z0, z1, abs(y1 - y0) if along_x else abs(x1 - x0))
    if cutters:
        cut(ob, *cutters)
    return ob


def place(model, x, y, z=0.0, face=(0, -1), scale=1.0, budget=2000):
    """Import a Poly Haven glTF, stand it on z, centre it on (x, y) and turn its front (−Y in the file) to `face`."""
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(A, "models", model, f"{model}.gltf"))
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        for c in o.users_collection:
            c.objects.unlink(o)
        FURN.objects.link(o)
    tris = {o: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in new if o.type == "MESH"}
    ratio = budget / max(1, sum(tris.values()))  # a web budget: ~2k triangles per prop; baked light hides the lost detail
    for o, n in tris.items():
        if ratio < 1 and n > 200:
            o.modifiers.new("decimate", "DECIMATE").ratio = max(0.05, ratio)
    roots = [o for o in new if o.parent is None]
    pivot = bpy.data.objects.new(model, None)
    FURN.objects.link(pivot)
    for r in roots:
        r.parent = pivot
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in new if o.type == "MESH" for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)])
    hi = Vector([max(p[i] for p in pts) for i in range(3)])
    for r in roots:
        r.location -= Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    pivot.scale = (scale,) * 3
    pivot.rotation_euler.z = math.atan2(face[0], -face[1])
    pivot.location = (x, y, z)
    return pivot, hi - lo


# ---------------------------------------------------------------- shell

box("slab", -0.2, -0.2, -0.35, W + 0.2, D + 0.2, -0.03, M["concrete"])
box("floor", 0, 0, -0.03, W, D, 0, M["parquet"], FLOOR)
box("bath_floor", 8.55, 0, 0, W, 3.45, 0.004, M["tiles"], FLOOR)

# Ceiling: one quad facing down (vertex order gives −Z).
me = bpy.data.meshes.new("ceiling")
me.from_pydata([(0, 0, H), (0, D, H), (W, D, H), (W, 0, H)], [], [(0, 1, 2, 3)])
ceiling = bpy.data.objects.new("ceiling", me)
SHELL.objects.link(ceiling)
# Camera rays that meet its back (from above) pass through, like the web's back-face culling; light rays never do,
# so the rooms are still lit as under a roof.
cm = principled("ceiling", srgb("f6f5f2"), 0.8)
nt = cm.node_tree
mix, geo, lp, mul = (nt.nodes.new(t) for t in ("ShaderNodeMixShader", "ShaderNodeNewGeometry", "ShaderNodeLightPath", "ShaderNodeMath"))
mul.operation = "MULTIPLY"
nt.links.new(geo.outputs["Backfacing"], mul.inputs[0])
nt.links.new(lp.outputs["Is Camera Ray"], mul.inputs[1])
nt.links.new(mul.outputs[0], mix.inputs["Fac"])
nt.links.new(nt.nodes["Principled BSDF"].outputs["BSDF"], mix.inputs[1])
nt.links.new(nt.nodes.new("ShaderNodeBsdfTransparent").outputs["BSDF"], mix.inputs[2])
nt.links.new(mix.outputs["Shader"], nt.nodes["Material Output"].inputs["Surface"])
me.materials.append(cm)

# Exterior walls, outside the 11 × 7.5 m interior; windows get frames.
wall(-0.2, -0.2, W + 0.2, 0, [(0.7, 2.9, 0.0, 2.3), (3.5, 5.9, 0.0, 2.3), (9.2, 10.4, 1.2, 2.2)], windows=True)
wall(-0.2, D, W + 0.2, D + 0.2, [(1.1, 2.6, 1.05, 2.25)], windows=True)
wall(-0.2, 0, 0, D, [(2.8, 4.6, 0.6, 2.3)], windows=True)
wall(W, 0, W + 0.2, D, [(4.2, 6.0, 0.6, 2.25)], windows=True)
# Interior: living | hall + bedroom, hall | bath, hall + bath | bedroom.
wall(6.45, 0, 6.55, D, [(2.55, 3.35, 0, 2.05)])
wall(8.45, 0, 8.55, 3.45, [(1.4, 2.2, 0, 2.05)])
wall(6.55, 3.45, W, 3.55, [(7.0, 7.85, 0, 2.05)])


def casing(axis, w0, w1, a0, a1, top=2.05):
    """White door frame round an opening (a0–a1) in a wall that runs along `axis`, from w0 to w1 across it.
    The frame overlaps the opening by 1 cm, so it covers the cut faces instead of sharing a plane with them."""
    f, lip = 0.05, 0.015

    def bar(b0, b1, h0, h1):
        if axis == "x":
            box("door_frame", b0, w0 - lip, h0, b1, w1 + lip, h1, M["white"])
        else:
            box("door_frame", w0 - lip, b0, h0, w1 + lip, b1, h1, M["white"])

    bar(a0 - f, a0 + 0.01, 0, top + f)
    bar(a1 - 0.01, a1 + f, 0, top + f)
    bar(a0 + 0.01, a1 - 0.01, top - 0.01, top + f)


def door(hinge, closed, opened, width=0.78):
    """A door leaf hinged at `hinge` (x, y). Closed it points along the angle `closed` (degrees) across the opening;
    it stands open by `opened` degrees (negative: clockwise). box() keeps the origin at 0, so the leaf is built at the
    origin and then turned and moved to the hinge: rotating in place would swing it round the corner of the flat."""
    leaf = box("door", 0.005, -0.02, 0.01, width, 0.02, 2.02, M["white"], bevel=0.004, seg=1)
    handle = box("door_handle", width - 0.15, -0.05, 1.0, width - 0.05, 0.05, 1.03, M["steel"])
    for o in (leaf, handle):
        o.rotation_euler.z = math.radians(closed + opened)
        o.location = (hinge[0], hinge[1], 0)


# Interior doors, each standing open into the room it leads to.
casing("y", 6.45, 6.55, 2.55, 3.35)
door((6.57, 2.57), 90, -80)  # living → hall
casing("y", 8.45, 8.55, 1.4, 2.2)
door((8.57, 1.42), 90, -75)  # hall → bath
casing("x", 3.45, 3.55, 7.0, 7.85)
door((7.83, 3.57), 180, -80)  # hall → bedroom
box("entry_door", 7.1, 0.0, 0, 8.1, 0.04, 2.1, M["white"], bevel=0.005)
box("entry_handle", 7.95, 0.04, 1.0, 8.07, 0.07, 1.03, M["steel"])

# Skirting boards along the main rooms.
for x0, y0, x1, y1 in [(0, 0, 6.45, 0.012), (0, D - 0.012, 6.45, D), (0, 0, 0.012, D), (6.438, 0, 6.45, D), (6.55, D - 0.012, W, D), (W - 0.012, 3.55, W, D)]:
    box("skirting", x0, y0, 0, x1, y1, 0.07, M["white"])

# ---------------------------------------------------------------- kitchen (back wall, forest fronts, marble top)

box("k_carcass", 0, 6.92, 0.1, 4.2, D, 0.86, M["front"])
box("k_plinth", 0, 6.97, 0, 4.2, D, 0.1, M["dark"])
for i in range(7):
    box("k_door", i * 0.6 + 0.002, 6.89, 0.104, i * 0.6 + 0.598, 6.92, 0.856, M["front"], bevel=0.002, seg=1)
box("k_top", 0, 6.87, 0.86, 4.2, D, 0.9, M["marble"])
box("k_sink", 0.9, 7.0, 0.899, 1.6, 7.4, 0.902, M["steel"])
box("k_tap", 1.22, 7.38, 0.9, 1.28, 7.42, 1.22, M["steel"])
box("k_spout", 1.22, 7.2, 1.18, 1.28, 7.42, 1.22, M["steel"])
box("k_hob", 2.9, 7.0, 0.9, 3.5, 7.45, 0.906, M["glass_black"])
for x0, x1 in [(0, 1.05), (2.65, 4.2)]:
    box("k_upper", x0, 7.15, 1.5, x1, D, 2.25, M["front"])
    n = round((x1 - x0) / 0.52)
    w = (x1 - x0) / n
    for i in range(n):
        box("k_upper_door", x0 + i * w + 0.002, 7.12, 1.502, x0 + (i + 1) * w - 0.002, 7.15, 2.248, M["front"], bevel=0.002, seg=1)
box("k_tall", 4.2, 6.92, 0, 4.85, D, 2.25, M["front"])
box("k_tall_door", 4.202, 6.89, 0.002, 4.848, 6.92, 1.2, M["front"], bevel=0.002, seg=1)
box("k_tall_door2", 4.202, 6.89, 1.204, 4.848, 6.92, 2.248, M["front"], bevel=0.002, seg=1)

# ---------------------------------------------------------------- bath

tub = box("tub", 10.25, 0.1, 0, 10.95, 1.8, 0.55, M["white"], bevel=0.03)
apply_modifiers(tub)
cut(tub, box("c", 10.33, 0.18, 0.12, 10.87, 1.72, 0.7, None, TMP))
box("toilet", 8.6, 2.6, 0, 9.2, 2.98, 0.42, M["white"], bevel=0.05, seg=4)
box("toilet_tank", 8.56, 2.6, 0.42, 8.74, 2.98, 0.82, M["white"], bevel=0.03)
box("vanity", 9.4, 2.98, 0.5, 10.4, 3.44, 0.82, M["oak"], bevel=0.005)
box("basin", 9.6, 3.0, 0.82, 10.2, 3.4, 0.9, M["white"], bevel=0.03)
box("mirror", 9.45, 3.43, 1.1, 10.35, 3.445, 1.9, M["mirror"])
for x0, y0, x1, y1 in [(8.55, 3.44, W, 3.45), (W - 0.01, 0, W, 3.45), (8.55, 0, 8.56, 3.45), (8.55, 0, W, 0.01)]:
    t = box("tile_wall", x0, y0, 0, x1, y1, 1.3, M["tiles"])
cut(t, box("c", 9.2, -0.1, 1.2, 10.4, 0.1, 2.2, None, TMP))

# ---------------------------------------------------------------- living

# Sofa: three-seater, back to the dining area, facing the sideboard (+x).
box("sofa_base", 2.15, 0.8, 0.1, 3.0, 3.0, 0.38, M["sofa"], FURN, 0.02)
box("sofa_back", 2.1, 0.75, 0.1, 2.36, 3.05, 0.8, M["sofa"], FURN, 0.04, 4)
box("sofa_arm_l", 2.1, 0.75, 0.1, 3.05, 0.97, 0.62, M["sofa"], FURN, 0.04, 4)
box("sofa_arm_r", 2.1, 2.83, 0.1, 3.05, 3.05, 0.62, M["sofa"], FURN, 0.04, 4)
for y0, y1 in [(0.97, 1.9), (1.9, 2.83)]:
    box("sofa_seat", 2.36, y0 + 0.005, 0.36, 3.03, y1 - 0.005, 0.5, M["sofa"], FURN, 0.05, 5)
    box("sofa_cushion", 2.36, y0 + 0.01, 0.48, 2.6, y1 - 0.01, 0.86, M["sofa"], FURN, 0.07, 5)
for x, y in [(2.15, 0.8), (2.95, 0.8), (2.15, 2.95), (2.95, 2.95)]:
    box("sofa_leg", x, y, 0, x + 0.05, y + 0.05, 0.1, M["oak"], FURN)
box("rug", 3.0, 0.55, 0, 5.7, 3.25, 0.012, M["rug"], FURN, 0.004, 1)
place("throw_pillows_01", 2.62, 2.3, 0.5, face=(1, 0), scale=0.8)
place("coffee_table_round_01", 4.15, 1.9, 0.012, scale=0.85)
place("mid_century_lounge_chair", 4.75, 0.75, 0.012, face=(-0.6, 0.8))
place("modern_wooden_cabinet", 6.18, 1.35, face=(-1, 0))
place("hanging_picture_frame_02", 6.43, 1.35, 1.45, face=(-1, 0), scale=1.4)
place("ceramic_vase_01", 6.2, 2.2, 0.68)
place("potted_plant_04", 6.2, 0.55, 0.68)
place("potted_plant_04", 0.55, 0.55, scale=3.2)  # real geometry; alpha-card plants bake into opaque squares
place("side_table_tall_01", 2.55, 0.42)
place("modern_arm_chair_01", 5.0, 3.35, face=(-0.3, -1))
place("wall_clock", 5.6, D - 0.03, 1.75, face=(0, -1))

# ---------------------------------------------------------------- dining

box("table_top", 1.0, 3.75, 0.72, 2.8, 4.65, 0.75, M["oak"], FURN, 0.006, 2)
for x, y in [(1.08, 3.83), (2.67, 3.83), (1.08, 4.52), (2.67, 4.52)]:
    box("table_leg", x, y, 0, x + 0.05, y + 0.05, 0.72, M["oak"], FURN)
for cx, side in [(1.45, -1), (2.35, -1), (1.45, 1), (2.35, 1)]:
    cy = 4.2 + side * 0.72
    box("chair_seat", cx - 0.22, cy - 0.21, 0.43, cx + 0.22, cy + 0.21, 0.46, M["oak"], FURN, 0.008, 2)
    by = cy + side * 0.19
    box("chair_back", cx - 0.21, by - 0.015, 0.62, cx + 0.21, by + 0.015, 0.86, M["oak"], FURN, 0.008, 2)
    for dx in (-0.19, 0.17):
        for dy in (-0.19, 0.17):
            box("chair_leg", cx + dx, cy + dy, 0, cx + dx + 0.025, cy + dy + 0.025, 0.43, M["dark"], FURN)
        box("chair_post", cx + dx, by - 0.012, 0.43, cx + dx + 0.022, by + 0.012, 0.86, M["dark"], FURN)
# The lease (A4) and a pen, turned a little. box() keeps the origin at 0, so they are built round the origin and then
# turned and moved: rotating a box in place swings it round the corner of the flat (it used to hang off the table).
lease = box("lease", -0.105, -0.1485, 0.751, 0.105, 0.1485, 0.753, M["paper"], FURN)
pen = box("pen", 0.15, -0.08, 0.751, 0.16, 0.07, 0.761, M["dark"], FURN)
for o in (lease, pen):
    o.rotation_euler.z = math.radians(-12)
    o.location = (1.62, 4.2, 0)
place("ceramic_vase_01", 2.35, 4.25, 0.75, scale=0.8, budget=8000)  # the last scroll frame looks right at it
for x in (1.5, 2.3):
    lamp, size = place("modern_ceiling_lamp_01", x, 4.2)
    lamp.location.z = H - size.z

# ---------------------------------------------------------------- bedroom

box("headboard", 7.85, 7.36, 0.0, 9.85, 7.48, 1.05, M["headboard"], FURN, 0.03, 4)
box("bed_frame", 7.95, 5.45, 0.08, 9.75, 7.36, 0.32, M["oak"], FURN, 0.01)
box("mattress", 7.98, 5.47, 0.32, 9.72, 7.34, 0.52, M["white"], FURN, 0.04, 4)
box("duvet", 7.93, 5.43, 0.5, 9.77, 6.95, 0.6, M["linen"], FURN, 0.05, 5)
box("throw", 7.9, 5.55, 0.6, 9.8, 5.95, 0.62, M["throw"], FURN, 0.01, 2)
for x0 in (8.08, 8.92):
    box("pillow", x0, 6.98, 0.52, x0 + 0.72, 7.32, 0.68, M["linen"], FURN, 0.07, 5)
for x0 in (7.38, 9.92):
    box("nightstand", x0, 6.98, 0, x0 + 0.45, 7.42, 0.5, M["oak"], FURN, 0.006)
place("potted_plant_04", 7.6, 7.2, 0.5)
place("ceramic_vase_01", 10.14, 7.2, 0.5, scale=0.7)
box("wardrobe", 6.55, 4.0, 0, 7.15, D, 2.3, M["white"])
for i in range(5):
    y0 = 4.0 + i * 0.7
    box("wardrobe_door", 7.15, y0 + 0.002, 0.004, 7.17, y0 + 0.698, 2.296, M["white"], bevel=0.002, seg=1)

for o in list(TMP.objects):
    bpy.data.objects.remove(o)

# ---------------------------------------------------------------- light

world = bpy.data.worlds.new("sky")
scene.world = world
world.use_nodes = True
wn = world.node_tree
env = wn.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load(os.path.join(A, "hdri", "kloofendal_48d_partly_cloudy_puresky.hdr"))
wn.links.new(env.outputs["Color"], wn.nodes["Background"].inputs["Color"])
wn.nodes["Background"].inputs["Strength"].default_value = 1.6

sun_data = bpy.data.lights.new("sun", "SUN")
sun_data.energy, sun_data.angle, sun_data.color = 6.0, math.radians(1.2), (1.0, 0.93, 0.82)
sun = bpy.data.objects.new("sun", sun_data)
scene.collection.objects.link(sun)
travel = Vector((0.55, 0.78, -0.42)).normalized()  # late afternoon from the front left, through the big windows
sun.rotation_euler = (-travel).to_track_quat("Z", "Y").to_euler()

for x in (1.5, 2.3):  # warm bulbs in the pendants
    b = bpy.data.lights.new("bulb", "POINT")
    b.energy, b.color, b.shadow_soft_size = 25, (1.0, 0.8, 0.6), 0.08
    o = bpy.data.objects.new("bulb", b)
    o.location = (x, 4.2, 1.9)
    scene.collection.objects.link(o)

for name, x, y, w, d, power in [("hall", 7.5, 1.7, 1.2, 2.4, 60), ("bath", 9.7, 1.7, 1.6, 2.4, 50), ("bedroom", 8.8, 5.5, 2.0, 2.0, 50)]:
    a = bpy.data.lights.new(name, "AREA")  # soft ceiling lights where no window reaches
    a.shape, a.size, a.size_y, a.energy, a.color = "RECTANGLE", w, d, power, (1.0, 0.88, 0.74)
    o = bpy.data.objects.new(name, a)
    o.location = (x, y, H - 0.02)
    scene.collection.objects.link(o)

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.max_bounces = 6
scene.cycles.use_denoising = True
scene.view_settings.view_transform = "AgX"
for look in ("AgX - Medium High Contrast", "Medium High Contrast"):
    try:
        scene.view_settings.look = look
        break
    except TypeError:
        pass
scene.view_settings.exposure = 1.6

# ---------------------------------------------------------------- camera (poster / preview)


def camera_at(key):
    cam = bpy.data.cameras.new("cam")
    cam.sensor_fit, cam.angle_y = "VERTICAL", math.radians(CAMERA["fov"])
    co = bpy.data.objects.new("cam", cam)
    scene.collection.objects.link(co)
    co.location = Vector(key["pos"])
    co.rotation_euler = (Vector(key["target"]) - co.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = co
    return co


def render(path, key, w, h, samples):
    camera_at(key)
    scene.render.resolution_x, scene.render.resolution_y = w, h
    scene.cycles.samples = samples
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 82
    scene.render.film_transparent = True  # the page's forest shows around the model, as it does behind WebGL
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)


if args.preview:
    for i, k in enumerate(CAMERA["keys"]):
        render(os.path.join(OUT, f"preview-{i}"), k, 960, 600, args.samples)
    sys.exit(0)

# The poster is the first scroll frame, path-traced; it shows until WebGL is ready (and stays for reduced motion).
if not args.no_poster:
    render(os.path.join(OUT, "flat-poster"), CAMERA["keys"][0], 2400, 1500, 256)

# ---------------------------------------------------------------- bake


def join(coll, name):
    for o in list(coll.objects):
        if o.type == "MESH":
            apply_modifiers(o)
    meshes = [o for o in coll.objects if o.type == "MESH"]
    target = bpy.data.objects.new(name, bpy.data.meshes.new(name))
    coll.objects.link(target)
    with bpy.context.temp_override(active_object=target, selected_editable_objects=[target, *meshes], selected_objects=[target, *meshes]):
        bpy.ops.object.join()
    for o in list(coll.objects):
        if o is not target:
            bpy.data.objects.remove(o)
    for slot in target.material_slots:  # some imported parts carry an empty slot; the bake needs a material on every face
        if slot.material is None:
            slot.material = M["white"]
    return target


def prune(ob, only_up=False):
    """Drop faces nobody sees, so the atlas spends no texels on them: undersides at floor level (or all but the top)."""
    bm = bmesh.new()
    bm.from_mesh(ob.data)
    gone = [f for f in bm.faces if (f.normal.z < 0.7 if only_up else (f.normal.z < -0.7 and f.calc_center_median().z < 0.06))]
    bmesh.ops.delete(bm, geom=gone, context="FACES")
    bm.to_mesh(ob.data)
    bm.free()


def unwrap(ob):
    uv = ob.data.uv_layers.new(name="bake")
    ob.data.uv_layers.active = uv
    if len(ob.data.uv_layers) > 1:
        ob.data.uv_layers[0].active_render = True  # the PBR textures keep reading their own UVs
    bpy.context.view_layer.objects.active = ob
    with bpy.context.temp_override(active_object=ob, object=ob, selected_editable_objects=[ob], selected_objects=[ob]):
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0015, area_weight=1.0)
        bpy.ops.object.mode_set(mode="OBJECT")


def bake(ob, name):
    img = bpy.data.images.new(name, args.size, args.size, float_buffer=True)
    added = []
    for mat in {slot.material for slot in ob.material_slots}:  # a material can fill several slots
        n = mat.node_tree.nodes.new("ShaderNodeTexImage")
        n.image = img
        mat.node_tree.nodes.active = n
        added.append((mat, n))
    for o in scene.objects:
        o.select_set(o is ob)
    bpy.context.view_layer.objects.active = ob
    rb = scene.render.bake
    rb.use_pass_direct = rb.use_pass_indirect = rb.use_pass_diffuse = rb.use_pass_transmission = rb.use_pass_emit = True
    rb.use_pass_glossy = False  # view-dependent; a fixed texture can't carry it
    rb.margin = 6
    scene.cycles.samples = args.samples
    bpy.ops.object.bake(type="COMBINED")
    denoise(ob, img)
    path = os.path.join(tempfile.gettempdir(), f"{name}.png")  # lossless in-between; the export re-encodes as WebP
    scene.render.image_settings.file_format = "PNG"
    img.save_render(path, scene=scene)  # applies AgX + exposure, like the poster
    for mat, n in added:  # leave the materials as they were for the next bake
        mat.node_tree.nodes.remove(n)
    return path


def denoise(ob, img):
    """Clean the bake with OIDN, guided by a one-sample albedo bake so texture detail stays sharp."""
    try:
        import numpy as np
        import pyoidn
    except ImportError:
        print("pyoidn missing: bake stays noisy")
        return
    alb = bpy.data.images.new(img.name + "_albedo", img.size[0], img.size[1], float_buffer=True)
    for mat in {slot.material for slot in ob.material_slots}:
        mat.node_tree.nodes.active.image = alb
    rb = scene.render.bake
    rb.use_pass_direct = rb.use_pass_indirect = False
    rb.use_pass_color = True
    samples, scene.cycles.samples = scene.cycles.samples, 1
    bpy.ops.object.bake(type="DIFFUSE")
    scene.cycles.samples = samples
    for mat in {slot.material for slot in ob.material_slots}:
        mat.node_tree.nodes.active.image = img
    w, h = img.size

    def rgba(i):
        a = np.empty(w * h * 4, np.float32)
        i.pixels.foreach_get(a)
        return a.reshape(h, w, 4)

    col, albedo = rgba(img), rgba(alb)
    col[..., :3] = pyoidn.denoise(np.ascontiguousarray(col[..., :3]), np.ascontiguousarray(np.clip(albedo[..., :3], 0, 1)), hdr=True)
    img.pixels.foreach_set(col.ravel())
    bpy.data.images.remove(alb)


floor, shell, furn = join(FLOOR, "atlas_floor"), join(SHELL, "atlas_shell"), join(FURN, "atlas_furniture")
print("triangles", {o.name: sum(len(p.vertices) - 2 for p in o.data.polygons) for o in (floor, shell, furn)})
prune(floor, only_up=True)
for ob in (shell, furn):
    prune(ob)
for ob in (floor, shell, furn):
    unwrap(ob)
baked = {ob: bake(ob, f"flat-{name}") for ob, name in ((floor, "floor"), (shell, "shell"), (furn, "furniture"))}

# ---------------------------------------------------------------- export: one textured material per atlas, bake UVs only

images = []
for ob, path in baked.items():
    me = ob.data
    for uv in [u for u in me.uv_layers if u.name != "bake"]:
        me.uv_layers.remove(uv)
    me.materials.clear()
    m = principled(f"{ob.name}_baked", rough=1.0)
    t = m.node_tree.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path)
    images.append(t.image)
    m.node_tree.links.new(t.outputs["Color"], m.node_tree.nodes["Principled BSDF"].inputs["Base Color"])
    me.materials.append(m)
    for p in me.polygons:
        p.material_index = 0

# Window glass: one-sided quads facing into the rooms, unlit daylight white. From outside the browser culls them,
# so you look in; from inside a window reads as bright daylight instead of the page background.
verts, faces = [], []
inward = {"x": lambda at: 1 if at < D / 2 else -1, "y": lambda at: 1 if at < W / 2 else -1}
for axis, at, a0, a1, z0, z1 in PANES:
    n = len(verts)
    if axis == "x":
        quad = [(a0, at, z0), (a1, at, z0), (a1, at, z1), (a0, at, z1)]
        flip = inward["x"](at) > 0  # this vertex order faces −y
    else:
        quad = [(at, a1, z0), (at, a0, z0), (at, a0, z1), (at, a1, z1)]
        flip = inward["y"](at) > 0  # this vertex order faces −x
    verts += quad
    faces.append(tuple(n + i for i in ((3, 2, 1, 0) if flip else (0, 1, 2, 3))))
pm = bpy.data.meshes.new("panes")
pm.from_pydata(verts, [], faces)
pm.materials.append(principled("daylight", (0.86, 0.91, 0.93), 1.0))
panes = bpy.data.objects.new("panes", pm)
scene.collection.objects.link(panes)

for o in scene.objects:
    o.select_set(o in baked or o is panes)

def export(folder, size):
    """One model per screen class. glTF with separate WebP files, not GLB: three.js reads embedded images through
    blob: URLs, which the site's CSP (connect-src 'self') refuses. No Draco/meshopt either: their decoders are WASM."""
    for img in images:
        if img.size[0] != size:
            img.scale(size, size)
    os.makedirs(os.path.join(OUT, folder), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(OUT, folder, "flat.gltf"),
        export_format="GLTF_SEPARATE",
        use_selection=True,
        export_yup=True,
        export_normals=False,  # unlit in the browser: normals would only add bytes
        export_materials="EXPORT",
        export_image_format="WEBP",
        export_image_quality=88,
        export_cameras=False,
        export_lights=False,
    )


export("desktop", args.size)
export("mobile", args.size // 2)
print("done", OUT)
