"""Download the CC0 Poly Haven assets the flat is built from (models as glTF, textures, one HDRI).

Usage: python3 scripts/3d/fetch_assets.py <out-dir>
Every asset is CC0 (https://polyhaven.com/license): no attribution needed, commercial use allowed.
"""
import json, os, sys, urllib.request

OUT = sys.argv[1] if len(sys.argv) > 1 else "assets-3d"
API = "https://api.polyhaven.com"
MODELS = sys.argv[2].split(",") if len(sys.argv) > 2 else [
    "sofa_03", "mid_century_lounge_chair", "modern_coffee_table_01", "modern_wooden_cabinet", "throw_pillows_01",
    "potted_plant_02", "potted_plant_04", "gallinera_table", "gallinera_chair", "modern_ceiling_lamp_01",
    "hanging_picture_frame_02", "side_table_tall_01", "ceramic_vase_01", "bar_chair_round_01", "ClassicNightstand_01",
    "steel_frame_shelves_03",
]
TEXTURES = ["herringbone_parquet", "white_plaster_02", "marble_01", "long_white_tiles", "rough_linen", "poly_wool_herringbone"]
HDRI = "kloofendal_48d_partly_cloudy_puresky"


# The API refuses urllib's default User-Agent.
urllib.request.install_opener(urllib.request.build_opener())
urllib.request._opener.addheaders = [("User-Agent", "fair-rent-asset-fetch/1.0")]


def get(url, path):
    if os.path.exists(path):
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    urllib.request.urlretrieve(url, path)


def files(asset):
    with urllib.request.urlopen(f"{API}/files/{asset}") as r:
        return json.load(r)


for m in MODELS:
    g = files(m)["gltf"]["1k"]["gltf"]
    base = os.path.join(OUT, "models", m)
    get(g["url"], os.path.join(base, f"{m}.gltf"))
    for rel, f in g["include"].items():
        get(f["url"], os.path.join(base, rel))
    print("model", m)

for t in TEXTURES:
    f = files(t)
    for key, name in [("Diffuse", "diff"), ("Rough", "rough"), ("nor_gl", "nor")]:
        if key in f:
            fmt = f[key]["2k"]
            get((fmt.get("jpg") or fmt["png"])["url"], os.path.join(OUT, "textures", t, f"{name}.jpg"))
    print("texture", t)

get(files(HDRI)["hdri"]["2k"]["hdr"]["url"], os.path.join(OUT, "hdri", f"{HDRI}.hdr"))
print("hdri", HDRI)
