"""Chromium verification for the developer encounter prototype. Start npm run dev first."""
import json
import os
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("PAW_QUEST_URL", "http://127.0.0.1:8080")
CAPTURE = os.environ.get("PAW_QUEST_CAPTURE")
DEV = BASE + "/willowbrook/?dev=1"
KEY = "paw-quest.dev.save.auto"
ORDINARY = "paw-quest.save.auto"
INTRO = "#world[data-encounter-intro]"
TYPES = [
    ("Green Slime", "green_slime"), ("Amber Slime", "amber_slime"),
    ("Green Bramble", "green_bramble"), ("Autumn Bramble", "autumn_bramble"),
    ("Shadow-Touched Squirrel", "shadow_touched_squirrel"),
    ("Shadow-Touched Songbird", "shadow_touched_songbird"),
    ("Cave Beetle", "cave_beetle"), ("Shadow-Touched Boar", "shadow_touched_boar"),
    ("Iron Beetle", "iron_beetle"),
]


def screen(page, name):
    if CAPTURE:
        path = Path(CAPTURE)
        path.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=path / (name + ".png"))


def start(page, url=DEV):
    page.goto(url)
    page.get_by_role("button", name="New Game", exact=True).wait_for()


def choose(page, text):
    return page.get_by_role("button", name=text, exact=True)


def enable(page):
    choose(page, "Playtest tools").click()
    page.get_by_label("Encounter Introduction",exact=True).select_option("dynamic")


def previews(browser):
    page = browser.new_page(viewport={"width": 1110, "height": 680})
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    start(page)
    choose(page, "Playtest tools").click()
    page.get_by_label("Encounter Introduction",exact=True).select_option("classic")
    choose(page, "Preview Green Slime").click()
    expect(page.get_by_role("region", name="Battle", exact=True)).to_be_visible()
    expect(page.locator(INTRO)).to_have_count(0)
    choose(page, "End preview").click()
    page.get_by_label("Encounter Introduction",exact=True).select_option("dynamic")
    for name, species in TYPES:
        choose(page, "Preview " + name).click()
        expect(page.locator(f'#world[data-encounter-intro="{species}"]')).to_be_visible()
        page.wait_for_timeout(110)
        screen(page, species + "-start")
        page.wait_for_timeout(150)
        screen(page, species + "-approach")
        expect(page.locator("#fighters .enemy-name")).to_have_text([name])
        choose(page, "End preview").click()
        expect(page.get_by_label("Encounter Introduction",exact=True)).to_have_value("dynamic")
    page.get_by_label("Preview terrain").select_option("cave_outer")
    choose(page, "Preview Shadow-Touched Songbird").click()
    expect(page.locator(INTRO)).to_be_visible()
    page.wait_for_timeout(160)
    screen(page, "confined-cave")
    expect(page.locator("#fighters .enemy-name")).to_have_text(["Shadow-Touched Songbird"])
    choose(page, "End preview").click()
    expect(page.get_by_label("Preview terrain")).to_have_value("cave_outer")
    assert page.evaluate("keys=>keys.every(key=>localStorage.getItem(key)===null)", [KEY, ORDINARY])
    assert not errors, errors
    page.close()


def fixtures():
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
      import {departedParty,data} from './tools/simulate-trail.mjs';
      import {serializeSave} from './src/engine/willowbrook.js';
      import {recordTravel} from './src/engine/woodland.js';
      const options=[
        {mapId:'lower', x:14,y:16,zone:'woodland',valid:g=>g.includes('green_slime')&&new Set(g).size===2},
        {mapId:'cave_outer', x:2,y:10,zone:'gaunts_cave',valid:g=>g.every(id=>id==='cave_beetle')},
      ];
      console.log(JSON.stringify(options.map(({mapId,x,y,zone,valid})=>{
        const base=departedParty(42000,'easy');
        for(let seed=1;seed<10000;seed++){
          const state={...base,mapId,x,y,facing:'right',followers:[{id:'halo',x:x-1,y}],
            encounter:{zone,steps:0,threshold:1,seed}};
          const {encounter}=recordTravel(state,{...state,x:x+1,steps:state.steps+1},data);
          if(valid(encounter.enemies))return {
            save:{...JSON.parse(serializeSave(state)),development:true},
            names:encounter.enemies.map(id=>data.enemies[id].name),
          };
        }
        throw Error('No suitable encounter fixture');
      })));
    """], text=True))


def seed_save(page, key, fixture):
    saved = dict(fixture["save"])
    if key == ORDINARY:
        saved.pop("development")
    page.evaluate("([key,save])=>localStorage.setItem(key,JSON.stringify(save))", [key, saved])


def touch_and_controller(browser, samples):
    page = browser.new_page(viewport={"width": 568, "height": 320}, is_mobile=True, has_touch=True)
    page.add_init_script("""
      window.pad=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:16},(_,i)=>({pressed:!!window.pad[i]}))}];
    """)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    start(page)
    seed_save(page, KEY, samples[0])
    seed_save(page, ORDINARY, samples[1])
    original = page.evaluate("(key)=>localStorage.getItem(key)", ORDINARY)
    start(page)
    enable(page)
    choose(page, "Back").click()
    choose(page, "Continue").click()
    page.evaluate("window.pad[15]=true")
    expect(page.locator('#world[data-encounter-intro="green_slime"]')).to_be_visible()
    page.keyboard.down("ArrowDown")
    page.locator("#fullscreen").tap()
    page.wait_for_function("document.fullscreenElement || document.querySelector('main').classList.contains('viewport-fill')")
    expect(page.get_by_role("region", name="Battle", exact=True)).to_be_visible()
    attack = choose(page, "Attack")
    expect(attack).to_be_focused()
    page.keyboard.down("ArrowDown")
    page.wait_for_timeout(400)
    expect(attack).to_be_focused()
    expect(page.get_by_role("dialog", name="Battle log")).to_be_hidden()
    page.keyboard.up("ArrowDown")
    page.evaluate("window.pad[15]=false")
    assert sorted(page.locator("#fighters .enemy-name").all_text_contents()) == sorted(samples[0]["names"])
    assert page.evaluate("(key)=>localStorage.getItem(key)", ORDINARY) == original
    assert not errors,errors
    page.close()


def fallback(browser, fixture):
    page = browser.new_page(viewport={"width": 667, "height": 375}, is_mobile=True, has_touch=True)
    start(page)
    seed_save(page, KEY, fixture)
    start(page)
    choose(page, "Playtest tools").click()
    page.get_by_label("Encounter Introduction",exact=True).select_option("classic")
    choose(page, "Back").click()
    choose(page, "Continue").click()
    page.locator('.pad [data-dir="right"]').tap()
    expect(page.get_by_role("region", name="Battle", exact=True)).to_be_visible()
    expect(page.locator(INTRO)).to_have_count(0)
    assert page.locator("#fighters .enemy-name").all_text_contents() == [f"{name} {chr(65+i)}" for i,name in enumerate(fixture["names"])]
    page.close()

    page = browser.new_page(viewport={"width": 667, "height": 375}, reduced_motion="reduce")
    start(page)
    enable(page)
    choose(page, "Preview Shadow-Touched Boar").click()
    expect(page.get_by_role("region", name="Battle", exact=True)).to_be_visible()
    expect(page.locator(INTRO)).to_have_count(0)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as playwright:
        executable=os.environ.get("CHROMIUM")
        browser=playwright.chromium.launch(executable_path=executable,args=["--no-sandbox"])
        previews(browser)
        samples=fixtures()
        touch_and_controller(browser,samples)
        fallback(browser,samples[1])
        browser.close()
    print("Classic and all nine dynamic previews, confined terrain, mixed group, held inputs, fullscreen, fallbacks and save isolation passed")
