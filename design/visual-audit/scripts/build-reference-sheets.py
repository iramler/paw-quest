"""Read production images and write audit-only contact sheets and measurements.

Run from any directory with Python 3.10+, Pillow and NumPy.
"""
import csv
import json
from pathlib import Path
import subprocess

import numpy as np
from PIL import Image, ImageDraw, ImageFont

AUDIT = Path(__file__).resolve().parents[1]
ROOT = AUDIT.parents[1]
SHEETS = AUDIT / "contact-sheets"
SHEETS.mkdir(exist_ok=True)
RUNTIME = json.loads(subprocess.check_output(["node", AUDIT / "scripts/runtime-inventory.mjs"]))
NAMES = {
    "lyra": "Lyra", "halo": "Halo", "angel": "Angel", "mother": "Mom", "father": "Dad",
    "elder": "Elder Whiskerpaw", "buck": "Buck", "gaunt_corrupted": "Corrupted Gaunt",
    "gaunt_purified": "Purified Gaunt",
}
BG, PANEL, INK, MUTED = "#f0eadc", "#e1d8c6", "#242b27", "#4c5148"
TILE = 24
FONT = ImageFont.truetype("DejaVuSans.ttf", 11)
SMALL = ImageFont.truetype("DejaVuSans.ttf", 9)
TITLE = ImageFont.truetype("DejaVuSans.ttf", 23)


def image(asset):
    with Image.open(ROOT / asset) as source:
        return source.convert("RGBA")


def label(key):
    return key.replace("_", " ").replace("-", " ").title()


def write_csv(name, rows):
    with (AUDIT / name).open("w", newline="") as output:
        writer = csv.DictWriter(output, list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def save(sheet, name):
    sheet.convert("RGB").save(SHEETS / f"{name}.webp", quality=87, method=6)


def fit(art, width, height):
    scale = min(width / art.width, height / art.height)
    return art.resize((round(art.width * scale), round(art.height * scale)), Image.Resampling.LANCZOS)


def grid(title, subtitle, records, name, cols=6, cell=(170, 171), render=None):
    width, height = cell
    rows = (len(records) + cols - 1) // cols
    sheet = Image.new("RGBA", (cols * width + 24, 70 + height * rows + 12), BG)
    draw = ImageDraw.Draw(sheet)
    draw.text((14, 12), title, font=TITLE, fill=INK)
    draw.text((15, 44), subtitle, font=FONT, fill=MUTED)
    for index, record in enumerate(records):
        col, row = index % cols, index // cols
        left, y = 12 + col * width, 69 + row * height
        draw.rounded_rectangle((left + 2, y + 2, left + width - 4, y + height - 5), 7, fill=PANEL)
        art = record["image"]
        art = render(record) if render else fit(art, width - 16, height - 51)
        sheet.alpha_composite(art, (left + (width - art.width) // 2, y + 6 + (height - 48 - art.height) // 2))
        for offset, line in enumerate(record["caption"]):
            draw.text((left + 8, y + height - 41 + 12 * offset), line, font=FONT if offset == 0 else SMALL, fill=INK)
    save(sheet, name)


def luminance(rgb):
    srgb = rgb.astype(np.float32) / 255
    linear = np.where(srgb <= .04045, srgb / 12.92, ((srgb + .055) / 1.055) ** 2.4)
    return linear @ np.array([.2126, .7152, .0722])


def rgb_hex(arr):
    return "#" + "".join(f"{round(channel):02x}" for channel in arr)


def portrait_measurements(art):
    arr = np.asarray(art)
    h, w = arr.shape[:2]
    Y = luminance(arr[..., :3])
    core = Y[h//4:h*3//4, w//4:w*3//4]
    edge = arr[h//4:h*3//4, :max(2, round(w*.02)), :3]
    inner = arr[h//4:h*3//4, round(w*.08):round(w*.10), :3]
    profile = Y[h//4:h*3//4, :round(w*.14)].mean(axis=0)
    # Largest adjacent luminance change in the first 14% of the center half
    # of the left edge. This is an edge feature, not a semantic border width.
    change = int(np.argmax(np.abs(np.diff(profile)))) + 1
    rgb = arr[..., :3].astype(float) / 255
    max_c, min_c = rgb.max(axis=2), rgb.min(axis=2)
    hsv_s = (max_c - min_c) / np.maximum(max_c, 1/255)
    return {
        "native_px": f"{w}x{h}", "alpha_under_255_pct": round(100*np.mean(arr[..., 3] < 255), 3),
        "mean_Y": round(float(Y.mean()), 4), "center_half_mean_Y": round(float(core.mean()), 4),
        "median_hsv_s": round(float(np.median(hsv_s)), 4), "left_0_2pct_median_rgb": rgb_hex(np.median(edge, axis=(0, 1))),
        "left_8_10pct_median_rgb": rgb_hex(np.median(inner, axis=(0, 1))),
        "left_edge_strongest_transition_x_px": change,
        "left_edge_transition_delta_Y": round(float(profile[change] - profile[change-1]), 4),
        "corner_rgb_tl_tr_bl_br": " ".join(rgb_hex(arr[y, x, :3]) for y, x in [(0,0),(0,w-1),(h-1,0),(h-1,w-1)]),
    }


def portraits():
    records, rows, fallback = [], [], []
    sets = RUNTIME["portraitSets"]
    for char, character in NAMES.items():
        group = []
        for expression in sets[char]["expressions"]:
            asset = f"assets/dialogue/{char}/{expression}.png"
            art = image(asset)
            is_fallback = expression == sets[char]["fallback"]
            record = {
                "character": char, "expression": expression, "image": art,
                "caption": [character, label(expression), f"{char}/{expression}.png"],
            }
            group.append(record)
            rows.append(dict(character=character, character_id=char, expression=expression,
                             asset=asset, fallback=is_fallback, **portrait_measurements(art)))
            if is_fallback:
                fallback.append(record)
        records.extend(group)
        grid(character, "Production dialogue portraits • original aspect ratios • IDs under assets/dialogue/",
             group, f"portrait-{char.replace('_', '-')}", cols=min(5, len(group)), cell=(171, 187))
    actual = {str(path.relative_to(ROOT)) for path in (ROOT / "assets/dialogue").glob("*/*.png")}
    assert actual == {row["asset"] for row in rows}
    write_csv("portrait-inventory.csv", rows)
    grid("Chapter 1 dialogue cast", f"{len(records)} approved runtime files • source IDs under assets/dialogue/",
         records, "portraits-all", cols=8, cell=(156, 157))
    grid("Default portrait comparison", "Eight Neutral expressions and Corrupted Gaunt’s Defensive fallback.",
         fallback, "portraits-neutral", cols=5, cell=(176, 193))
    families = [
        ("Resolve / tension", ["determined", "focused_determined", "serious_firm", "defensive"]),
        ("Surprise / curiosity", ["surprised", "surprised_curious", "confused"]),
        ("Concern / regret", ["worried", "worried_sad", "concerned_serious", "remorseful"]),
        ("Joy / approval", ["happy", "warm_proud", "proud_approving", "delighted"]),
    ]
    for family, expressions in families:
        key = family.split()[0].lower()
        selected = [r for r in records if r["expression"] in expressions]
        grid(family, "Related authored expressions • exact names and source IDs below each image.",
             selected, f"portraits-emotions-{key}", cols=6, cell=(161, 176))


def edge_stats(art):
    arr = np.asarray(art)
    opaque = arr[..., 3] >= 128
    field = np.pad(opaque, 1, constant_values=False)
    interior = field[:-2, 1:-1] & field[2:, 1:-1] & field[1:-1, :-2] & field[1:-1, 2:]
    edge = opaque & ~interior
    samples = arr[edge, :3]
    return {
        "alpha_content_box_128": ",".join(map(str, Image.fromarray(opaque.astype("uint8")).getbbox() or ())),
        "alpha_edge_median_rgb": rgb_hex(np.median(samples, axis=0)),
        "alpha_edge_max_channel_lte_50_pct": round(100*np.mean(samples.max(axis=1) <= 50), 2),
    }


def sprite_data():
    maps = RUNTIME["maps"]["chapter1"]
    aliases = {}
    for map_id, states in maps.items():
        for state in states.values():
            for npc in state["npcs"]:
                if sprite := npc.get("sprite"):
                    aliases.setdefault(sprite, set()).add((npc["name"], map_id))

    for char in ("lyra", "halo", "angel"):
        manifest_id = "halo" if char == "angel" else char
        data = json.loads((ROOT / f"assets/{manifest_id}/overworld/sprites.json").read_text())
        uses = "party / exploration" if char != "angel" else "captive, cave escort, Willowbrook homecoming"
        yield char, NAMES[char], uses, f"assets/{char}/overworld/overworld_walk.png", {
            **data, "scale": .016, "foot": (32, 92 if char == "lyra" else 0),
            "idleFrame": data.get("idleFrame", 0), "columns": 3,
        }
    for char, data in RUNTIME["npcSprites"].items():
        if char not in aliases:
            continue
        names = "/".join(sorted({name for name, _ in aliases[char]}))
        maps_used = "; ".join(sorted({map_id for _, map_id in aliases[char]}))
        yield char, names, maps_used, f"assets/npc/{char.replace('-', '_')}_walk.png", data


def sprites():
    poses, rows = [], []
    for char, name, uses, asset, meta in sprite_data():
        sheet = image(asset)
        fw, fh = meta["frameWidth"], meta["frameHeight"]
        assert sheet.height == fh*len(meta["directions"]) and sheet.width >= fw*meta["columns"], asset
        scale = TILE * meta["scale"]
        reference = []
        for y, direction in enumerate(meta["directions"]):
            for x in range(meta["columns"]):
                frame = sheet.crop((x*fw, y*fh, (x+1)*fw, (y+1)*fh))
                stats = edge_stats(frame)
                left, top, right, bottom = map(int, stats["alpha_content_box_128"].split(","))
                idle = x == meta["idleFrame"]
                rows.append(dict(sprite=char, role=name, maps_or_use=uses, asset=asset, facing=direction, column=x,
                                 idle_or_first_hover=idle, atlas_px=f"{sheet.width}x{sheet.height}",
                                 cell_px=f"{fw}x{fh}", floor_anchor_source_px=','.join(map(str, meta["foot"])),
                                 rendered_cell_world_px=f"{fw*scale:.2f}x{fh*scale:.2f}",
                                 rendered_visible_world_px=f"{(right-left)*scale:.2f}x{(bottom-top)*scale:.2f}",
                                 animation_ms=meta.get("frameDurationMs",meta.get("frameMs")),
                                 sequence=meta.get("walkSequence", meta.get("sequence")), **stats))
                if idle or direction == "right" and x != meta["idleFrame"]:
                    reference.append((direction if idle else f"step {x+1}", frame, scale, meta["foot"]))
        poses.append((name, Path(asset).name, reference))
    special = [
        ("Corrupted Gaunt", "assets/gaunt/overworld/corrupted.webp", "cave", 2.9*TILE, 2.30*TILE),
        ("Purified Gaunt", "assets/gaunt/overworld/purified.webp", "cave", 2.9*TILE, 2.30*TILE),
        ("Captive Angel · hurt", "assets/angel/battle/battle.png", "cave captive override", None, None),
        ("Stumpcrusher", "assets/trail/chapter1/stumpcrusher.png", "Brookside guard", None, TILE*1.35),
        ("Cave Beetle", "assets/trail/chapter1/cave_beetle.png", "Foothills nest guard", None, TILE*.89),
        ("Iron Beetle", "assets/trail/chapter1/iron_beetle.png", "Foothills nest guard", None, TILE*1.12),
    ]
    monsters = json.loads((ROOT / "design/approved-assets/monsters/chapter1/manifest.json").read_text())["enemies"]
    for name, asset, use, width, height in special:
        source = image(asset)
        art = source
        if "Captive" in name:
            meta = json.loads((ROOT / "assets/halo/battle/sprites.json").read_text())
            # captiveHurtColumn in src/ui/wibble-art.js. Angel uses the Halo battle manifest.
            import re
            col = int(re.search(r"captiveHurtColumn\s*=\s*(\d+)", (ROOT / "src/ui/wibble-art.js").read_text())[1])
            row = meta["rows"].index("hurt")
            w, h = meta["frameWidth"], meta["frameHeight"]
            art = source.crop((col*w, row*h, (col+1)*w, (row+1)*h))
            scale = .016 * .82 * TILE
        elif "trail/chapter1" in asset:
            art = source.crop(tuple(monsters[Path(asset).stem]["content_box"]))
            scale = height / art.height
        else:
            scale = min(width/art.width, height/art.height)
        stats = edge_stats(art)
        left, top, right, bottom = map(int, stats["alpha_content_box_128"].split(","))
        rows.append(dict(sprite=Path(asset).stem, role=name, maps_or_use=use, asset=asset, facing="fixed", column="",
                         idle_or_first_hover=True, atlas_px=f"{source.width}x{source.height}",
                         cell_px=f"{art.width}x{art.height}", floor_anchor_source_px="center,bottom (hover adjusted)",
                         rendered_cell_world_px=f"{art.width*scale:.2f}x{art.height*scale:.2f}",
                         rendered_visible_world_px=f"{(right-left)*scale:.2f}x{(bottom-top)*scale:.2f}",
                         animation_ms="", sequence="fixed pose; renderer displacement when applicable", **stats))
        poses.append((name, f"{Path(asset).parent.name}/{Path(asset).name}", [("fixed", art, scale, (art.width/2,art.height))]))
    write_csv("sprite-inventory.csv", rows)
    return poses


def sprite_sheets(poses):
    for start in range(0, len(poses), 9):
        batch = poses[start:start+9]
        height = 127
        sheet = Image.new("RGBA", (920, 76+len(batch)*height), BG)
        draw = ImageDraw.Draw(sheet)
        draw.text((15, 12), "Overworld poses at a common in-game scale", font=TITLE, fill=INK)
        draw.text((16, 46), "2× world pixels • 24 world px per tile • use sprite-inventory.csv for paths and pose metrics.",
                  font=FONT, fill=MUTED)
        for i, (name, file, examples) in enumerate(batch):
            y = 74+i*height
            draw.rounded_rectangle((12, y, 908, y+height-5), 7, fill=PANEL)
            draw.text((20, y+32), name, font=FONT, fill=INK)
            draw.text((20, y+54), file, font=SMALL, fill=INK)
            for j, (facing, art, scale, anchor) in enumerate(examples):
                x = 264+j*109
                box = art.getchannel("A").getbbox()
                crop = art.crop(box)
                display = crop.resize((round(crop.width*scale*2), round(crop.height*scale*2)), Image.Resampling.NEAREST)
                draw.line((x-22, y+100, x+22, y+100), fill="#a79c86")
                if name in ("Halo", "Angel"):
                    base = y+100+(box[3]-96)*scale*2
                elif "Captive" in name:
                    base = y+48
                else:
                    base = y+100+(box[3]-anchor[1])*scale*2
                sheet.alpha_composite(display, (round(x-display.width/2), round(base-display.height)))
                draw.text((x-18, y+106), facing, font=SMALL, fill=INK)
        save(sheet, f"overworld-sprites-{start//9+1}")


def monsters():
    manifest = json.loads((ROOT / "design/approved-assets/monsters/chapter1/manifest.json").read_text())
    records=[]
    for key, data in manifest["enemies"].items():
        percent = data["visible_height_percent_of_lyra"]
        asset = f"assets/trail/chapter1/{key}.png"
        art = image(asset).crop(tuple(data["content_box"]))
        records.append(dict(image=art, cap=percent, caption=[data["name"], f"{key}.png", f"{percent}% of Lyra’s visible battle height"]))
    grid("Approved monster silhouettes", "Production visible crops • proportional to approved battle heights • assets/trail/chapter1/",
         records, "approved-monsters", cols=5, cell=(188, 181),
         render=lambda r: fit(r["image"], 171, round(.96*r["cap"])))


def furniture():
    actor_rows = [
        ("Lyra", "assets/lyra/overworld/overworld_walk.png", (128,0,192,96), .384),
        ("Mom", "assets/npc/calico_mother_walk.png", (0,0,64,96), .384),
        ("Dad", "assets/npc/orange_tabby_father_walk.png", (0,0,64,96), .384),
        ("Whiskerpaw", "assets/npc/whiskerpaw_walk.png", (0,0,128,192), .2304),
    ]
    notes = []
    references = []
    for name, path, box, scale in actor_rows:
        art = image(path).crop(box)
        references.append((name, art.crop(art.getchannel("A").getbbox()), scale))
    for map_id in ("home", "elder"):
        for item in RUNTIME["maps"]["chapter1"][map_id]["before"]["art"]:
            key = item["art"]
            asset = f"assets/mode-d/{key}.webp"
            box_width, box_height = item["w"]*TILE, item["h"]*TILE
            footprint = item.get("block", [9,1,1,1] if key=="elder-chair" else [])
            art = image(asset) if (ROOT / asset).is_file() else None
            scale = min(box_width/art.width, box_height/art.height) if art else 1
            visible = art.getchannel("A").getbbox() if art else None
            vw = (visible[2]-visible[0])*scale if visible else box_width
            vh = (visible[3]-visible[1])*scale if visible else box_height
            notes.append(dict(map=map_id,id=key,asset=asset if art else "src/ui/willowbrook-art.js::chair",
                              native_px=f"{art.width}x{art.height}" if art else "procedural",
                              placement_xy=f'{item["x"]},{item["y"]}',
                              art_box_tiles=f'{item["w"]}x{item["h"]}',
                              blocked_tiles_xywh=','.join(map(str, footprint)),
                              draw_world_px=f"{art.width*scale:.1f}x{art.height*scale:.1f}" if art else f"{box_width:.1f}x{box_height:.1f}",
                              visible_world_px_alpha_gt_0=f"{vw:.1f}x{vh:.1f}" if art else "See procedural draw box",
                              visible_height_vs_lyra_down=round(vh/(references[0][1].height*references[0][2]),2) if art else ""))
            if art and key not in ("rug", "blue-rug"):
                references.append((key+(" · cottage" if map_id=="elder" else ""), art.crop(visible), scale))
    write_csv("interior-furniture.csv", notes)
    sheet = Image.new("RGBA", (840, 74+156*((len(references)+4)//5)), BG)
    draw = ImageDraw.Draw(sheet)
    draw.text((15, 10), "Character and furniture scale", font=TITLE, fill=INK)
    draw.text((16, 43), "1.5× world pixels • lines indicate one 24 px tile each • visible cutouts bottom aligned.",
              font=FONT, fill=MUTED)
    for i, (name, art, scale) in enumerate(references):
        col, row = i%5, i//5
        x, y = 84+col*168, 71+row*156
        for n in range(4):
            draw.line((x-76, y+112-n*36, x+76, y+112-n*36), fill="#cdc2ad", width=1)
        size = (round(art.width*scale*1.5), round(art.height*scale*1.5))
        enlarged = art.resize(size, Image.Resampling.NEAREST if i<4 else Image.Resampling.LANCZOS)
        sheet.alpha_composite(enlarged, (x-enlarged.width//2, y+112-enlarged.height))
        draw.text((x-72,y+120), label(name), font=FONT, fill=INK)
        draw.text((x-72,y+135), f"{art.width*scale:.1f} × {art.height*scale:.1f} world px", font=SMALL, fill=MUTED)
    save(sheet, "interior-character-scale")


if __name__ == "__main__":
    portraits()
    sprite_sheets(sprites())
    monsters()
    furniture()
