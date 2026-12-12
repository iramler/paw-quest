"""Generate environmental family and placement registers from production maps.

The TSV contains reviewed dimensions for evaluated vector shapes, editorial
observations, and disposition. The JS export derives actual runtime placements.
Python 3.10+, Node 22+, and Pillow are required.
"""
from collections import defaultdict
import csv
from functools import lru_cache
import json
from pathlib import Path
import subprocess

from PIL import Image

AUDIT = Path(__file__).resolve().parents[1]
ROOT = AUDIT.parents[1]
TILE = 24
DATA = json.loads(subprocess.check_output(["node", AUDIT / "scripts/runtime-inventory.mjs"]))
MAPS = DATA["maps"]["chapter1"]
LEGACY_MAPS = DATA["maps"]["willowbrook"]
CATALOG = {
    row["id"]: row for row in csv.DictReader(
        (AUDIT / "scripts/environment-catalog.tsv").open(), delimiter="\t"
    )
}
DISPOSITIONS = {
    "1": "Retain unchanged",
    "2": "Retain with rendering adjustments",
    "3": "Minor artwork revision",
    "4": "Replace with a newly approved illustration",
    "5": "Consolidate with another asset family",
    "6": "Investigate further",
}
CAMERA_ZOOM = {"home": 1, "elder": 1, "village": .72}


def csv_write(filename, rows):
    with (AUDIT / filename).open("w", newline="") as out:
        writer = csv.DictWriter(out, list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def asset_path(row):
    source = row["source"]
    if source.startswith("mode-d:"):
        return f"assets/mode-d/{source.removeprefix('mode-d:')}.webp"
    return source


@lru_cache
def image_data(asset):
    if not asset.startswith("assets/"):
        return None, None, None, "Canvas paint composited on scene"
    with Image.open(ROOT / asset) as im:
        a = im.convert("RGBA").getchannel("A")
        mode = "Opaque" if a.getextrema() == (255,255) else "RGBA cutout"
        return im.width, im.height, a.getbbox(), mode


def coords(items):
    return " ".join(f"{x},{y}" for x,y in items)


def dimensions(dims):
    return "×".join(f"{d:.2f}".rstrip("0").rstrip(".") for d in dims)


def family_id(item):
    if name := item.get("art"):
        return name
    kind = item["woodlandProp"]["kind"]
    return {"flowers": "woodland-flowers", "boundary": "stream-boundary"}.get(kind, kind)


def cave_rim(map_data):
    # The actual Mode D loop runs for non-redesign maps with a zone.
    # In this map map.corruption is absent, so dark-crag/crystals are inactive.
    tiles, layout, art = (map_data[k] for k in ("tiles", "caveLayout", "art"))
    for y in range(1, len(tiles)-2):
        for x in range(2, len(tiles[y])-2):
            if tiles[y][x] != "#" or tiles[y+1][x] == "#" or (x*19+y*7)%13 > 1:
                continue
            if layout[y][x] != "#" or any(abs(p["x"]+p["w"]/2-x)<.9 and abs(p["depth"]-y)<1.2 for p in art):
                continue
            name = "cave-mushrooms" if (x+y)%3 == 0 else "crag"
            yield dict(art=name, x=x-.14, y=y-.32, w=1.28, h=1.27, depth=y+.9, groundXY=[x,y])


def entries(map_id, stage, data):
    yield from data["art"]
    yield from data["props"]
    if map_id in ("home", "elder"):
        yield dict(art="threshold", x=data["doors"][0]["x"], y=len(data["tiles"])-.55, w=1, h=.47, ground=True)
    if map_id == "gaunts_cave":
        yield from cave_rim(data)


def footprint(row, item, data):
    if rect := item.get("block"):
        x, y, w, h = rect
        return coords((a,b) for b in range(y,y+h) for a in range(x,x+w)), ""
    x, y = item["x"], item["y"]
    points = [*data["npcs"], *data.get("scenery",[]), *data.get("inspections",[])]
    point = item.get("woodlandProp") if item.get("woodlandProp", {}).get("id") else None
    if not point:
        for name, dx, dy in [
            ("ancient-oak",1.15,2.25),("sun-rock",.31,.37),("timber",0,.18),
            ("fallen-tree",2.04,1.3948),("cave_shrine",.28,1.94),("cave_spring",2.12,2.2),
        ]:
            point = next((q for q in points if q["id"]==name and abs(q["x"]-x-dx)<.02 and abs(q["y"]-y-dy)<.02), None)
            if point:
                break
    if not point and row["id"] == "sign":
        point = next((q for q in points if q.get("kind")=="sign" and abs(q["x"]-x-.10)<.03 and abs(q["y"]-y-.31)<.03), None)
    if point:
        xy = (point.get("x",round(x)),point.get("y",round(y)))
        footprint = point.get("footprint", [xy])
        known_solid = [
            (a,b) for a,b in footprint if data["tiles"][b][a] in "#~" or any(
                n["x"]==a and n["y"]==b for n in data["npcs"]
            )
        ]
        return coords(known_solid), f'{point["id"]} ({coords(footprint)}); approach {point.get("interactionTile") or "via target"}'
    if row["id"] == "elder-chair":
        return "9,1", "Whiskerpaw lesson"
    if row["id"] == "canoe":
        return "13,27 14,27 12,28 13,28", ""
    if row["id"] in ("oak", "crag") and (ground := item.get("groundXY") or item.get("ground")) and isinstance(ground,list):
        return coords([ground]), "Terrain anchor; see map grid for blocked cells"
    return "", ""


def placement_rows():
    records = []
    for map_id, phases in MAPS.items():
        # Before/purified cover static art with either placement of the log
        # and either visible state of the collected stone/defeated guard.
        groups = {}
        for phase in ("before", "cleared"):
            data = phases[phase]
            for item in entries(map_id, phase, data):
                key = family_id(item)
                row = CATALOG[key]
                asset = asset_path(row)
                w, h, alpha_box, _ = image_data(asset)
                size = row["world_px_for_procedural"]
                fit = w and min(item["w"]*TILE/w, item["h"]*TILE/h)
                compression = item.get("groundScale",1)
                visible = ""
                if fit:
                    size = dimensions((w*fit,h*fit*compression))
                    visible = dimensions(((alpha_box[2]-alpha_box[0])*fit,(alpha_box[3]-alpha_box[1])*fit*compression))
                elif item.get("w") and item.get("h") and not size:
                    size = dimensions((item["w"]*TILE,item["h"]*TILE*compression))
                solid, interact = footprint(row, item, data)
                group = (key, round(item["x"],3), round(item["y"],3), size, solid, interact)
                if group in groups:
                    groups[group]["progression"] = "both sampled states"
                    continue
                groups[group] = dict(
                    id=key, map=map_id, progression=phase, source=asset,
                    x_tile=group[1], y_tile=group[2], depth_tile=round(item.get("depth",0),3),
                    ground_layer=item.get("ground") is True, stamp_world_px=size,
                    alpha_visible_world_px=visible, camera_zoom=CAMERA_ZOOM.get(map_id,.84),
                    visual_anchor="bottom-center before tilt" if w else "procedure-local origin",
                    blocked_from_associated_point=solid, interaction_from_point=interact,
                )
        records.extend(groups.values())
    return records


def map_selector(name):
    kind = {"water":"~", "bridge":"=", "stepping":"s", "rock":"r"}
    if name.startswith("@woodland"):
        suffix = name.removeprefix("@woodland").strip("-")
        for map_id, phases in MAPS.items():
            m = phases["before"]
            if not (terrain := m.get("terrain")):
                continue
            if suffix == "boundaries":
                if m["boundaries"]:
                    yield map_id
            elif suffix == "stepping" and map_id in ("deep_woodland", "rocky_foothills"):
                continue
            elif not suffix or any(kind[suffix] in row for row in terrain):
                yield map_id
    elif name:
        yield from name.split("; ")


def family_rows(placements):
    grouped = defaultdict(list)
    for row in placements:
        grouped[row["id"]].append(row)
    rows = []
    for key, row in CATALOG.items():
        asset = asset_path(row)
        w, h, bbox, alpha = image_data(asset)
        instances = grouped[key]
        maps = sorted({item["map"] for item in instances} | set(map_selector(row["maps_if_not_listed"])))
        observed_legacy = [map_id for map_id, phases in LEGACY_MAPS.items() if any(
            item.get("art")==key for item in phases["before"]["art"]
        )]
        inactive = key in ("crystals", "cave-rock", "stream-boundary")
        sizes = sorted({p["stamp_world_px"] for p in instances if p["stamp_world_px"]})
        if len(sizes)>12:
            sizes = [f"{len(sizes)} exact sizes in environment-placements.csv"]
        rows.append(dict(
            id=key, family=row["family"], production_source=asset,
            native_px=f"{w}×{h}" if w else "n/a", alpha_box_native=coords([bbox[:2],bbox[2:]]) if bbox else "",
            transparency_background=alpha,
            render_method=("CSS background-size: cover" if row["family"]=="battle environment"
                           else "Proportional Mode D WebP stamp" if w else "Procedural Canvas draw"),
            actual_world_px="; ".join(sizes) if sizes else row["world_px_for_procedural"],
            maps="; ".join(maps), state_placement_rows=len(instances), collision_interaction=row["collision_or_interaction"],
            cross_edition=row["shared_art"], original_authored_maps="; ".join(observed_legacy),
            animation_or_variant=row["animation"], asset_type="Mode D illustration" if w else "Procedural",
            status="Conditional renderer branch not reached in sampled Chapter 1 maps" if inactive else "Used",
            disposition=row["disposition"]+" "+DISPOSITIONS[row["disposition"]],
            playtest=row["playtest"], assessment=row["assessment"],
        ))
    return rows


if __name__ == "__main__":
    placements = placement_rows()
    csv_write("environment-placements.csv", placements)
    csv_write("environment-inventory.csv", family_rows(placements))
    print(f"{len(CATALOG)} families and {len(placements)} placements.")
