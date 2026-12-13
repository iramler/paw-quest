"""Exercise the redesigned cave in Chromium. Start npm run dev first."""
import base64
import io
import json
import os
from pathlib import Path
import runpy
import subprocess

from PIL import Image
from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).resolve().parent
previous = runpy.run_path(str(HERE / "check-woodland-phase3.py"))
phase1 = runpy.run_path(str(HERE / "check-woodland-phase1.py"))
production = runpy.run_path(str(HERE / "check-production-battles.py"))
suspension = runpy.run_path(str(HERE / "check-battle-suspension.py"))
btn, drain, launch, monitor, storage = (phase1[key] for key in ("btn", "drain", "launch", "monitor", "storage"))
NORMAL, DEV = (phase1[key] for key in ("NORMAL", "DEV"))
CAVE = "gaunts_cave"
KEYS = dict(up="ArrowUp", down="ArrowDown", left="ArrowLeft", right="ArrowRight")
CAPTURE = os.environ.get("PAW_QUEST_CAPTURE")
SOUND_PROBE = """
// Keep later cave track requests after the illustrated assets preload.
performance.setResourceTimingBufferSize(1000);
window.caveSources=[];
const startSource=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(when,offset,...rest){
  if(this.loop&&this.loopEnd>108&&this.loopEnd<110)caveSources.push({when,offset,end:this.loopEnd});
  return startSource.call(this,when,offset,...rest);
};
"""
AUDIO_SETTINGS = """
const settings={movement:'walk',battleSpeed:3,enemyAnnouncements:'quick',encounterIntroduction:'classic',
  musicVolume:35,musicMuted:false,effectsMuted:true};
for(const key of ['paw-quest.settings','paw-quest.chapter1.dev.settings']){
  localStorage.setItem(key,JSON.stringify(settings));
}
"""


def capture(page, name):
    if CAPTURE:
        folder = Path(CAPTURE)
        folder.mkdir(parents=True, exist_ok=True)
        with Image.open(io.BytesIO(page.screenshot(scale="css"))) as img:
            img.thumbnail((1040, 650))
            img.save(folder / (name + ".webp"), quality=80)


def seed(page, profile, *, dev=False, level=12, position=None, difficulty="normal", resources="full"):
    key = DEV if dev else NORMAL
    path = "/chapter1/?dev=1" if dev else "/chapter1/"
    launch(page, path)
    page.evaluate("""async ({key,profile,level,position,difficulty,resources})=>{
      const {dataForEdition}=await import('/src/data/game-editions.js');
      const {woodlandEdition}=await import('/src/data/woodland-phase1.js');
      const {serializeSave}=await import('/src/engine/willowbrook.js');
      const {woodlandPlaytestFixture,placeWoodlandPlaytest}=await import('/src/ui/woodland-playtest.js');
      const names=['characters','balance','skills','enemies','encounters','combos'];
      const data=dataForEdition(Object.fromEntries(await Promise.all(names.map(async name=>[name,
        (await(await fetch('/src/data/'+name+'.json')).json()).records]))),woodlandEdition);
      let game=woodlandPlaytestFixture(data,profile,level,{difficulty,resources});
      if(position)game=placeWoodlandPlaytest(game,position[0],position.slice(1));
      game.encounter={...game.encounter,seed:47310};
      localStorage.setItem(key,serializeSave(game));
    }""", dict(key=key, profile=profile, level=level, position=position, difficulty=difficulty, resources=resources))
    launch(page, path)
    btn(page, "Continue").click()


def game(page, dev=False):
    return storage(page, DEV if dev else NORMAL)["game"]


def area(page, name):
    expect(page.locator("#location")).to_have_text("Gaunt’s Cave · " + name)


def key(page, direction):
    page.keyboard.press(KEYS[direction])
    page.wait_for_timeout(75)


def go(page, map_id, start, goal, purified=False):
    route = page.evaluate("""async ({mapId,start,goal,purified})=>{
      const {mapsForEdition}=await import('/src/data/game-editions.js');
      const {woodlandEdition}=await import('/src/data/woodland-phase1.js');
      const {mapForState}=await import('/src/engine/willowbrook.js');
      const {findRoute}=await import('/src/engine/pathfinding.js');
      const state={mapId,edition:woodlandEdition,quest:'ready',opening:{buckCleared:true},
        radiantUnlocked:purified,woodland:{flags:[],harvested:[]},scriptedDefeats:[],treasures:[]};
      const map=mapForState(state,mapsForEdition(woodlandEdition));
      return findRoute(map,{x:start[0],y:start[1]},[goal],{blocked:(x,y)=>
        map.doors.some(d=>d.x===x&&d.y===y&&(x!==goal[0]||y!==goal[1]))});
    }""", dict(mapId=map_id, start=start, goal=goal, purified=purified))
    assert route is not None, (map_id, start, goal)
    for direction in route:
        key(page, direction)


def face_and_read(page, direction, prompt):
    key(page, direction)
    expect(page.locator("#prompt")).to_have_text(prompt)
    page.keyboard.press("Enter")
    expect(page.locator("#dialogue")).to_be_visible()
    return drain(page)


def expect_sound(page, suffix):
    page.wait_for_function("""suffix=>performance.getEntriesByType('resource').some(entry=>
      entry.name.endsWith('/cave_secrets_of_the_deep'+suffix+'.mp3'))""", arg=suffix, timeout=12000)


def battle_plan(state):
    simulator = """
      import {readFileSync} from 'node:fs';
      import {data} from './tools/simulate-trail.mjs';
      import {bossCommands} from './tools/simulate-gaunt-route.mjs';
      import {beginEncounter} from './src/engine/woodland.js';
      import {resolvePartyRound} from './src/engine/party-battle.js';
      const game=JSON.parse(readFileSync(0,'utf8'));
      const begun=beginEncounter(game,data.encounters.gaunt,data,{bossStory:true});
      let battle=begun.battle;
      const rounds=[];
      for(let i=0;i<60&&battle.outcome==='active';i++){
        const actions=bossCommands(battle,'conserve');
        rounds.push(actions);
        battle=resolvePartyRound(battle,actions,data,begun.rng);
      }
      console.log(JSON.stringify({outcome:battle.outcome,rounds}));
    """
    out = subprocess.check_output(["node", "--input-type=module", "-e", simulator],
                                  input=json.dumps(state), text=True, cwd=HERE.parent)
    return json.loads(out)


def play_boss(page, expected, dev=False):
    plan = battle_plan(game(page, dev))
    assert plan["outcome"] == expected, plan
    scene = page.locator(".scripted-battle-dialogue")
    result = page.get_by_role("region", name="Battle results")
    for actions in plan["rounds"]:
        production["round_actions"](page, actions)
        while True:
            page.wait_for_function("""document.querySelector('#commands h2') ||
              !document.querySelector('.scripted-battle-dialogue').hidden ||
              !document.querySelector('.battle-results').hidden""")
            if not scene.is_visible():
                break
            production["quick_click"](btn(scene, "Continue"))
    if expected == "awakening":
        production["action"](page, "Combo")
        production["action"](page, "Radiant Blade")
        while not result.is_visible():
            page.wait_for_function("""!document.querySelector('.scripted-battle-dialogue').hidden ||
              !document.querySelector('.battle-results').hidden""")
            if scene.is_visible():
                production["quick_click"](btn(scene, "Continue"))
    expect(result).to_contain_text("+600 XP" if expected == "awakening" else "The party fell")
    skip = btn(result, "Skip to summary")
    skip.or_(btn(result, "Continue")).first.wait_for(state="visible")
    if skip.is_visible():
        production["quick_click"](skip)
    btn(result, "Continue").click()
    expect(page.locator("#dialogue")).to_be_visible()
    return drain(page)


def primary(browser, errors):
    page = browser.new_page(viewport=dict(width=1280, height=720), reduced_motion="reduce")
    monitor(page, errors)
    page.add_init_script(previous["CLOCK"] + SOUND_PROBE + AUDIO_SETTINGS)
    seed(page, "cave-entrance", position=["rocky_foothills", 36, 28, "right"])
    key(page, "right")
    area(page, "Entrance Cavern")
    expect_sound(page, "_light")
    capture(page, "entrance-before")
    go(page, CAVE, [12, 30], [12, 28])
    assert "This must be where Gaunt lives." in drain(page)
    assert "cave-arrival" in game(page)["woodland"]["flags"]
    go(page, CAVE, [12, 28], [13, 18])
    area(page, "Inner Cavern")
    capture(page, "inner-before")
    assert any("Robert was so worried" in text for text in face_and_read(page, "left", "Scattered belongings"))
    go(page, CAVE, [13, 18], [23, 20])
    key(page, "right")
    area(page, "Shrine Alcove")
    expect_sound(page, "_high")
    assert any("crystal pulses" in text for text in drain(page))
    capture(page, "shrine-before")
    assert face_and_read(page, "right", "Ancient shrine") == ["There's something strange about this crystal. I don't think we should touch it."]
    go(page, CAVE, [28, 17], [23, 20])
    go(page, CAVE, [23, 20], [28, 17])
    assert any("how long this has been here" in text for text in face_and_read(page, "right", "Ancient shrine"))
    go(page, CAVE, [28, 17], [18, 14])
    key(page, "up")
    expect(page.locator("#line")).to_contain_text("Halo suddenly stops")
    capture(page, "approach-before")
    assert any("distressed wibble" in text for text in drain(page))
    go(page, CAVE, [18, 13], [10, 19])
    key(page, "left")
    area(page, "Recovery Spring")
    expect_sound(page, "")
    assert any("somewhere peaceful" in text for text in drain(page))
    capture(page, "spring-before")
    face_and_read(page, "left", "Recovery spring")
    assert game(page)["checkpoint"] == dict(mapId=CAVE, x=6, y=16)
    page.wait_for_function("()=>caveSources.length>=3 && caveSources.some(source=>source.offset>0)")
    go(page, CAVE, [6, 16], [18, 11])
    key(page, "up")
    area(page, "Gaunt’s Chamber")
    expect_sound(page, "_medium")
    expect(page.locator("#line")).to_contain_text("Halo spots a Flying Wibble")
    capture(page, "chamber-before")
    confrontation = drain(page)
    assert any("Stay back!" in text for text in confrontation)
    expect(btn(page, "Attack")).to_be_visible()
    # Suspend in the normal namespace and consume the record exactly once.
    suspension["suspend_dialog"](page).get_by_role("button", name="Suspend & Quit").click()
    expect(btn(page, "Resume Adventure")).to_be_visible()
    launch(page, "/chapter1/")
    btn(page, "Resume Adventure").click()
    expect(btn(page, "Attack")).to_be_focused()
    lines = play_boss(page, "awakening")
    assert any("truly sorry" in text for text in lines)
    assert "Angel joins the party." in lines
    assert game(page)["radiantUnlocked"] and len(game(page)["party"]) == 3
    area(page, "Gaunt’s Chamber")
    capture(page, "chamber-after")
    go(page, CAVE, [18, 6], [23, 20], True)
    key(page, "right")
    area(page, "Shrine Alcove")
    lines = drain(page)
    assert any("glowing nearly as brightly" in text for text in lines) and "Wibble...?" in lines
    capture(page, "shrine-after")
    go(page, CAVE, [28, 17], [23, 20], True)
    go(page, CAVE, [23, 20], [28, 17], True)
    assert any("glowing more brightly before" in text for text in face_and_read(page, "right", "Ancient shrine"))
    go(page, CAVE, [28, 17], [17, 5], True)
    lines = face_and_read(page, "up", "Gaunt")
    assert any("I remember what I did" in text for text in lines)
    go(page, CAVE, [17, 5], [13, 18], True)
    assert any("Robert will be relieved" in text for text in face_and_read(page, "left", "Scattered belongings"))
    go(page, CAVE, [13, 18], [12, 31], True)
    expect(page.locator("#location")).to_have_text("Rocky Foothills")
    # Raise only the return-leg threshold in this test save. The simulation
    # separately exercises encounters with the production threshold policy.
    page.evaluate("""key=>{
      const save=JSON.parse(localStorage.getItem(key));
      save.game.encounter.threshold=900;
      localStorage.setItem(key,JSON.stringify(save));
    }""", NORMAL)
    launch(page, "/chapter1/")
    expect(btn(page, "Resume Adventure")).to_have_count(0)
    btn(page, "Continue").click()
    go(page, "rocky_foothills", [36, 28], [0, 19], True)
    go(page, "deep_woodland", [48, 19], [11, 11], True)
    key(page, "up")
    expect(page.locator("#line")).to_contain_text("Halo pauses")
    assert any("Elder Whiskerpaw" in text for text in drain(page))
    staged = game(page)
    go(page, "deep_woodland", [staged["x"], staged["y"]], [4, 0], True)
    go(page, "gathering_grounds", [26, 36], [13, 0], True)
    go(page, "ranger_encampment", [13, 22], [0, 12], True)
    go(page, "woodland_entrance", [46, 12], [0, 17], True)
    expect(page.locator("#location")).to_have_text("Willowbrook Village")
    go(page, "village", [45, 14], [37, 7], True)
    go(page, "elder", [6, 5], [6, 3], True)
    face_and_read(page, "up", "Elder Whiskerpaw")
    go(page, "elder", [6, 3], [6, 6], True)
    go(page, "village", [37, 8], [20, 7], True)
    go(page, "home", [7, 7], [4, 3], True)
    face_and_read(page, "down", "Dad")
    go(page, "home", [4, 3], [2, 3], True)
    key(page, "up")
    page.keyboard.press("Enter")
    btn(page, "Go to sleep — End Chapter 1").click()
    btn(page, "Yes").click()
    drain(page)
    btn(page, "Continue Exploring").click()
    assert game(page)["finale"] == "complete"
    assert game(page)["party"][-1]["id"] == "angel"
    assert game(page)["playtime"]["completedChapters"]["1"] > 0
    page.locator("#menu").click()
    btn(page, "Save").click()
    btn(page, "Save to Slot 1").click()
    launch(page, "/chapter1/")
    btn(page, "Load").click()
    btn(page, "Load Slot 1").click()
    expect(page.locator("#location")).to_have_text("Lyra’s home")
    page.locator("#menu").click()
    btn(page, "Party").click()
    expect(page.locator("#panel")).to_contain_text("Angel")
    print("Desktop: foothills to bedroom, shrine progression, spring retreat, music loops, suspend/resume, boss victory, reunion and reload.", flush=True)
    page.close()


def checkpoint_and_controls(browser, errors):
    page = browser.new_page(viewport=dict(width=844,height=390), has_touch=True,
                            is_mobile=True, reduced_motion="reduce")
    monitor(page, errors)
    page.add_init_script(previous["CLOCK"] + AUDIO_SETTINGS + """
      window.padButtons=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:17},(_,i)=>({pressed:!!window.padButtons[i]}))}];
    """)
    seed(page,"cave-gaunt",dev=True,level=1,resources="empty")
    page.locator('.pad [data-dir="up"]').tap()
    expect(page.locator("#line")).to_contain_text("Halo spots a Flying Wibble")
    production["pad"](page, 0)
    expect(page.locator("#line")).to_contain_text("Do you know")
    drain(page,touch=True)
    expect(btn(page,"Attack")).to_be_focused()
    production["pad"](page, 0)
    page.wait_for_function("()=>document.activeElement.dataset.target==='enemy_0'")
    production["pad"](page, 1)
    expect(btn(page,"Attack")).to_be_focused()
    play_boss(page,"defeat",True)
    expect(page.locator("#location")).to_have_text("Lyra’s home")
    assert game(page,True)["gauntAttempted"]
    assert game(page,True).get("radiantUnlocked") is not True
    assert storage(page,NORMAL) is None
    # The first post-rescue discovery is a separate branch. Visit the spring
    # first, and then enter the alcove with no prior shrine history.
    seed(page,"cave-spring",dev=True)
    page.locator('.pad [data-dir="left"]').tap()
    expect(page.locator("#line")).to_contain_text("visibly relaxing")
    drain(page,touch=True)
    seed(page,"cave-shrine-first-after",dev=True)
    page.locator('.pad [data-dir="right"]').tap()
    expect(page.locator("#line")).to_contain_text("wonder who built it")
    assert "Wibble...?" in drain(page,touch=True)
    assert "cave-shrine-before" not in game(page,True)["woodland"]["flags"]
    assert "cave-shrine-after" in game(page,True)["woodland"]["flags"]
    print("Landscape: virtual-pad movement and dialogue, simulated standard controller confirm/cancel and target selection, boss defeat and recovery, and first post-purification shrine discovery.", flush=True)
    page.close()


def migration(browser, errors):
    page = browser.new_page(viewport=dict(width=1280,height=720), reduced_motion="reduce")
    monitor(page, errors)
    page.add_init_script(previous["CLOCK"] + AUDIO_SETTINGS)
    seed(page,"cave-cleansed",level=7)
    old = storage(page,NORMAL)
    state = old["game"]
    state.update(mapId="cave_recovery", x=7, y=8, facing="down", finale="complete",
                 gauntAttempted=True, checkpoint=dict(mapId="cave_recovery", x=7, y=8),
                 playtime=dict(totalMs=63000,completedChapters={"1":59000}),
                 springs=dict(cave_spring=True),
                 encounter=dict(zone="gaunts_cave",steps=4,threshold=7,seed=7321))
    state["party"][0]["bonuses"]["atk"] = 2
    state["treasures"].append("cave_treasure")
    page.locator("#menu").click()
    btn(page,"Load").click()
    phase1["set_source"](page,json.dumps(old))
    expect(page.locator("#notice")).to_contain_text("Save imported")
    area(page,"Recovery Spring")
    page.locator("#menu").click()
    btn(page,"Save").click()
    btn(page,"Save to Slot 1").click()
    with page.expect_download() as download:
        btn(page,"Export Slot 1").click()
    migrated = json.loads(download.value.path().read_text())["game"]
    assert migrated["checkpoint"] == dict(mapId=CAVE,x=6,y=16)
    assert migrated["playtime"]["completedChapters"] == {"1":59000}
    assert migrated["finale"] == "complete" and migrated["party"][-1]["id"] == "angel"
    assert migrated["party"][0]["bonuses"]["atk"] == 2 and "cave_treasure" in migrated["treasures"]
    assert not any(flag.startswith("cave-shrine-") for flag in migrated["woodland"]["flags"])
    launch(page,"/chapter1/?dev=1")
    btn(page,"Playtest tools").click()
    btn(page,"Migrate old Gaunt retry save with spring checkpoint").click()
    area(page,"Final Approach")
    key(page,"up")
    expect(page.locator("#line")).to_contain_text("The shadow still grips Gaunt")
    print("Portable legacy cave import, migrated slot export, retained completion/upgrades, and a live developer retry fixture.",flush=True)
    page.close()


def overviews(browser, errors):
    if not CAPTURE:
        return
    page = browser.new_page(viewport=dict(width=1280,height=720), reduced_motion="reduce")
    monitor(page, errors)
    page.add_init_script(previous["CLOCK"] + AUDIO_SETTINGS)
    for area_name,x,y,facing in [('entrance',12,29,'up'),('inner',16,19,'left'),
                                 ('spring',6,16,'left'),('approach',18,12,'up')]:
        seed(page,"cave-cleansed",position=[CAVE,x,y,facing])
        capture(page,area_name+"-after")
    raw = page.evaluate("""async ()=>{
      const {redesignedCaveForState}=await import('/src/data/gaunt-cave-redesign.js');
      const {createPainter}=await import('/src/ui/willowbrook-art.js');
      const canvas=document.createElement('canvas');
      canvas.width=34*32;
      canvas.height=32*32;
      const paint=await createPainter(canvas,{modeD:true,smooth:true,outdoors:true});
      return [false,true].map(radiantUnlocked=>{
        const state={mapId:'gaunts_cave',radiantUnlocked,difficulty:'normal',springs:{},treasures:[]};
        const map=redesignedCaveForState(state);
        paint(map,state,0,0,[],0,null,0,true,false,true);
        return canvas.toDataURL('image/webp',.8).split(',')[1];
      });
    }""")
    for name, data in zip(("overview-before","overview-after"),raw):
        (Path(CAPTURE)/(name+".webp")).write_bytes(base64.b64decode(data))
    print("Captured both complete production map renders and the remaining area views.",flush=True)
    page.close()


if __name__ == "__main__":
    options = dict(headless=True,args=["--no-sandbox","--disable-dev-shm-usage"])
    if os.environ.get("CHROMIUM"):
        options["executable_path"] = os.environ["CHROMIUM"]
    modes = dict(primary=primary, controls=checkpoint_and_controls, migration=migration, atlas=overviews)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(**options)
        errors = []
        for name in os.environ.get("PAW_QUEST_CASES","primary,controls,migration,atlas").split(","):
            modes[name](browser, errors)
        assert not errors, errors
