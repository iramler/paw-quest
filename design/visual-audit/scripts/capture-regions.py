"""Capture unmodified Chapter 1 with Chromium, using isolated production saves.

Start npm run dev first. Set CHROMIUM to an alternate Chromium executable or
PAW_QUEST_URL to a different repository server. Requires Pillow and Playwright.
"""
import argparse
import io
import json
import os
from pathlib import Path
import runpy

from PIL import Image
from playwright.sync_api import expect, sync_playwright

AUDIT = Path(__file__).resolve().parents[1]
ROOT = AUDIT.parents[1]
SUPPORT = runpy.run_path(str(ROOT / "tools/check-woodland-phase1.py"))
PHASE2 = runpy.run_path(str(ROOT / "tools/check-playtest2-phase2.py"))
NORMAL, ORIGINAL = SUPPORT["NORMAL"], SUPPORT["ORIGINAL"]
launch, fixture, btn, storage, monitor, drain = (
    SUPPORT[name] for name in ("launch", "fixture", "btn", "storage", "monitor", "drain")
)

# name, fixture, map, x, y, facing, optional persisted patch. Coordinates are
# checked against the loaded save; map name is read from the actual screen.
SCENES = [
    ("willowbrook-square", "opening", "village", 27, 16, "up", {}),
    ("willowbrook-brook", "opening", "village", 12, 15, "left", {}),
    ("willowbrook-canoe", "opening", "village", 15, 27, "left", {}),
    ("willowbrook-recruitment-oak", "opening", "village", 24, 23, "down", {"quest": "tipped"}),
    ("willowbrook-east-trail", "entrance", "village", 44, 14, "right", {}),
    ("lyras-house", "opening", "home", 7, 4, "down", {}),
    ("whiskerpaws-cottage", "escort", "elder", 6, 4, "up", {}),
    ("woodland-entrance-west", "entrance", "woodland_entrance", 7, 17, "right", {}),
    ("woodland-entrance-oak", "entrance", "woodland_entrance", 19, 7, "up", {}),
    ("woodland-entrance-crossroads", "entrance", "woodland_entrance", 24, 16, "right", {}),
    ("woodland-entrance-sun-rock", "entrance", "woodland_entrance", 33, 19, "down", {}),
    ("brookside-fallen-tree", "entrance", "brookside_trail", 17, 21, "down", {}),
    ("brookside-fallen-tree-cleared", "guard-cleared", "brookside_trail", 17, 21, "down", {}),
    ("brookside-berry-ripe", "entrance", "brookside_trail", 14, 19, "up", {}),
    ("brookside-berry-harvested", "entrance", "brookside_trail", 14, 19, "up",
     {"woodland": {"flags": [], "harvested": ["B04"]}}),
    ("brookside-spiritstone", "guard-cleared", "brookside_trail", 11, 32, "down", {}),
    ("brookside-spiritstone-collected", "stone-collected", "brookside_trail", 11, 32, "down", {}),
    ("ranger-encampment", "camp-before", "ranger_encampment", 13, 13, "up", {}),
    ("ranger-encampment-purified", "camp-purified", "ranger_encampment", 13, 13, "up", {}),
    ("gathering-grounds", "gathering-unknown", "gathering_grounds", 34, 13, "up", {}),
    ("gathering-grounds-purified", "gathering-purified", "gathering_grounds", 34, 13, "up", {}),
    ("hidden-hollow-clearing", "hollow-seen", "hidden_hollow", 12, 7, "down", {}),
    ("hidden-hollow-spring", "hollow-spring-normal", "hidden_hollow", 10, 12, "down", {}),
    ("hidden-hollow-spring-dry", "hollow-spring-hard", "hidden_hollow", 10, 12, "down", {}),
    ("beaver-workshop", "workshop-both", "beaver_workshop", 11, 12, "up", {}),
    ("beaver-workshop-purified", "workshop-complete", "beaver_workshop", 11, 12, "up", {}),
    ("deep-woodland", "deep-first", "deep_woodland", 11, 9, "down", {}),
    ("deep-woodland-purified", "deep-return", "deep_woodland", 11, 9, "down", {}),
    ("deep-woodland-damaged-trees", "deep-damaged", "deep_woodland", 24, 6, "up", {}),
    ("rocky-foothills-slope", "foothills-slope", "rocky_foothills", 14, 10, "right", {}),
    ("rocky-foothills-nest", "beetle-nest", "rocky_foothills", 18, 35, "down", {}),
    ("rocky-foothills-mightstone", "nest-victory", "rocky_foothills", 18, 38, "down", {}),
    ("rocky-foothills-overlook", "overlook-first", "rocky_foothills", 34, 29, "down", {}),
    ("rocky-foothills-overlook-purified", "overlook-return", "rocky_foothills", 34, 29, "down", {}),
    ("rocky-foothills-cave-mouth", "foothills-upper", "rocky_foothills", 36, 28, "right", {}),
    ("cave-entrance", "cave-inner", "gaunts_cave", 12, 29, "up", {}),
    ("cave-inner-cavern", "cave-inner", "gaunts_cave", 13, 18, "left", {}),
    ("cave-recovery-spring", "cave-spring", "gaunts_cave", 6, 16, "left", {}),
    ("cave-shrine", "cave-shrine", "gaunts_cave", 28, 17, "right", {}),
    ("cave-shrine-purified", "cave-shrine-revisit", "gaunts_cave", 28, 17, "right", {}),
    ("cave-final-approach", "cave-cry", "gaunts_cave", 18, 12, "up", {}),
    ("cave-chamber-purified", "cave-cleansed", "gaunts_cave", 17, 5, "up", {}),
]
PREFS = "paw-quest.settings"
PATH = "/chapter1/"


def set_preferences(page, **updates):
    prefs = dict(musicMuted=True, effectsMuted=True, reducedMotion=False, palette="standard",
                 textSize="standard", encounterIntroduction="classic", battleSpeed=3) | updates
    page.evaluate("([key, value])=>localStorage.setItem(key, JSON.stringify(value))", [PREFS, prefs])


def enter(page, profile, position, patch=None, **prefs):
    launch(page, PATH)
    set_preferences(page, **prefs)
    fixture(page, NORMAL, profile, position)
    if patch:
        page.evaluate("""([key,patch])=>{
          const save=JSON.parse(localStorage.getItem(key));
          Object.assign(save.game,patch);
          localStorage.setItem(key,JSON.stringify(save));
        }""", [NORMAL, patch])
    launch(page, PATH)
    btn(page, "Continue").click()
    expect(page.locator("#world")).to_be_visible()
    # The title checks decoding before enabling Continue. Let the field draw
    # two animation frames on its real canvas before the screenshot.
    page.evaluate("()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))")
    game = storage(page, NORMAL)["game"]
    assert (game["mapId"], game["x"], game["y"]) == tuple(position[:3]), (position, game["mapId"], game["x"], game["y"])


def capture(page, folder, name, selector="#screen"):
    area = page.locator(selector)
    with Image.open(io.BytesIO(area.screenshot(scale="css", animations="allow"))) as img:
        img.thumbnail((960, 600), Image.Resampling.LANCZOS)
        img.save(folder / (name + ".webp"), quality=83, method=5)


def play_stage(page, folder, records):
    enter(page, "cave-gaunt", ["gaunts_cave", 18, 11, "up"])
    page.keyboard.press("ArrowUp")
    expect(page.locator("#location")).to_have_text("Gaunt’s Cave · Gaunt’s Chamber")
    expect(page.locator("#line")).to_contain_text("Halo spots a Flying Wibble")
    page.wait_for_timeout(400)
    capture(page, folder, "cave-chamber")
    records.append({"file": "cave-chamber.webp", "method": "live pre-purification confrontation",
                    "location": page.locator("#location").inner_text()})

    enter(page, "escort", ["elder", 6, 3, "up"])
    PHASE2["activate"](page)
    PHASE2["next_to"](page, "basics of adventuring")
    capture(page, folder, "cottage-tutorial-before")
    btn(page, "Yes, please!").click()
    expect(page.locator("#line")).to_contain_text("settles comfortably")
    page.wait_for_timeout(520)
    capture(page, folder, "cottage-tutorial-chair")
    drain(page)
    assert storage(page, NORMAL)["game"]["opening"]["tutorial"] == "completed"
    records.extend([
        {"file": "cottage-tutorial-before.webp", "method": "live tutorial choice"},
        {"file": "cottage-tutorial-chair.webp", "method": "live lesson staging after Yes"},
    ])

    enter(page, "opening", ["village", 24, 23, "down"], {"quest": "tipped"})
    PHASE2["activate"](page)
    PHASE2["next_to"](page, "cautiously emerges")
    capture(page, folder, "willowbrook-halo-emergence")
    drain(page)
    assert storage(page, NORMAL)["game"]["quest"] == "escort"
    records.append({"file": "willowbrook-halo-emergence.webp", "method": "live bush interaction"})


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=AUDIT / "captures")
    parser.add_argument("--only", action="append", help="Capture only the given scene(s)")
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    errors = []
    records = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        page = browser.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
        monitor(page, errors)
        for name, profile, map_id, x, y, facing, patch in SCENES:
            if args.only and name not in args.only:
                continue
            enter(page, profile, [map_id, x, y, facing], patch)
            capture(page, args.output, name)
            records.append(dict(file=name+".webp", fixture=profile, map=map_id, xy=[x,y],
                                facing=facing, location=page.locator("#location").inner_text(), patch=patch,
                                dialogue=page.locator("#dialogue").is_visible()))
            print(name, records[-1]["location"], flush=True)
        if not args.only:
            enter(page, "opening", ["village", 12, 15, "left"], reducedMotion=True)
            capture(page, args.output, "willowbrook-brook-reduced-motion")
            records.append({"file": "willowbrook-brook-reduced-motion.webp", "method": "same camera, reduced motion"})
            play_stage(page, args.output, records)
            enter(page, "entrance", ["woodland_entrance", 24, 16, "right"])
            PHASE2["menu"](page, "Party")
            PHASE2["select_party"](page, "Lyra")
            PHASE2["portrait"](page, "Neutral")
            capture(page, args.output, "party-lyra-neutral")
            records.append({"file": "party-lyra-neutral.webp", "method": "live Party menu and character detail"})
            launch(page, "/willowbrook/")
            fixture(page, ORIGINAL, "original")
            launch(page, "/willowbrook/")
            btn(page, "Continue").click()
            expect(page.locator("#world")).to_be_visible()
            capture(page, args.output, "original-edition-smoke")
            records.append({"file": "original-edition-smoke.webp", "method": "original edition isolated Continue smoke"})
        browser_version = browser.version
        browser.close()
    assert not errors, errors
    if not args.only:
        (args.output / "capture-log.json").write_text(json.dumps(
            {"browser": browser_version, "viewport_css_px": [1280,720], "entry": PATH, "captures": records}, indent=2
        )+"\n")


if __name__ == "__main__":
    main()
