"""Play the seeded Chapter 1 route through the production keyboard and DOM controls."""
import json
import os
import re
import subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

BASE = os.environ.get("PAW_QUEST_URL", "http://127.0.0.1:8080")
CAPTURE = os.environ.get("PAW_QUEST_CAPTURE")
SEED = 42000
DIRECTIONS = dict(up="ArrowUp", down="ArrowDown", left="ArrowLeft", right="ArrowRight")
DYNAMIC = bool(os.environ.get("PAW_QUEST_DYNAMIC"))
KEY = "paw-quest.dev.save.auto" if DYNAMIC else "paw-quest.save.auto"


def capture(page, name):
    if CAPTURE:
        Path(CAPTURE).mkdir(parents=True, exist_ok=True)
        page.screenshot(path=Path(CAPTURE) / (name + ".png"))


def quick_click(locator):
    locator.wait_for(state="visible")
    locator.evaluate("(button) => button.click()")


def commands(page):
    return page.locator("#commands")


def action(page, label):
    quick_click(commands(page).get_by_role("button", name=label, exact=label=="Attack"))


def round_actions(page, choices):
    for entry in choices:
        skill = entry["skill"]
        if skill == "radiant_blade" and entry["actor"] == "halo":
            quick_click(page.locator('#party [data-actor="halo"]'))
        if skill not in ("attack", "defend", "wait"):
            action(page, "Abilities")
            quick_click(commands(page).locator(f'[data-special="{skill}"]'))
        else:
            action(page, skill.title())
        if skill not in ("defend", "wait"):
            target = entry.get("target")
            if target:
                quick_click(page.locator(f'#fighters [data-target="{target}"]').first)
            else:
                quick_click(commands(page).get_by_role("button", name=re.compile("^Confirm ")))
    action(page, "Resolve round")


def begin(page, seed, speed=3, accelerated=True, fixture=None, redesigned=False):
    settings = json.dumps(dict(battleSpeed=speed,enemyAnnouncements="quick",encounterIntroduction="classic" if os.environ.get("PAW_QUEST_CLASSIC") else "dynamic"))
    pace = """
      const now=performance.now.bind(performance), raf=requestAnimationFrame.bind(window);
      const origin=now();
      const time=()=>origin+(now()-origin)*10;
      performance.now=time;
      window.requestAnimationFrame=callback=>raf(()=>callback(time()));
    """ if accelerated else ""
    key = json.dumps(KEY)
    save = f"if(!localStorage.getItem({key})) localStorage.setItem({key}, {json.dumps(json.dumps(fixture))});" if fixture else ""
    page.add_init_script(
        f"crypto.getRandomValues = a => {{a.fill({seed}); return a;}};"
        f"{pace} localStorage.setItem('paw-quest.settings',{json.dumps(settings)}); {save}"
        "window.audioRequests=[]; new PerformanceObserver(list=>window.audioRequests.push(..."
        "list.getEntries().filter(e=>e.name.includes('.mp3')).map(e=>e.name)))"
        ".observe({type:'resource',buffered:true});"
    )
    page.goto(BASE + ("/chapter1/" if redesigned else "/willowbrook/") + ("?dev=1" if DYNAMIC else ""))
    page.get_by_role("button", name="Continue" if fixture else "New Game", exact=True).click()


def drain_visible_dialogue(page):
    while page.locator("#dialogue").is_visible() and not page.locator("#dialogue-choices").is_visible():
        page.locator("#next").click()


def check_field(page, expected_mp, key=KEY):
    page.keyboard.press("Tab")
    quick_click(page.get_by_role("button", name="Abilities", exact=True))
    quick_click(page.get_by_role("button", name=re.compile("^Halo · HP")))
    skill = page.get_by_role("button", name=re.compile("^Heal · 3 MP"))
    quick_click(skill)
    quick_click(page.get_by_role("button", name=re.compile("^Lyra · HP")))
    expect(page.get_by_role("status").filter(has_text="3 MP spent")).to_be_visible()
    capture(page, "field-healing")
    before = page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", key)
    assert before["party"][1]["mp"] == expected_mp
    expect(page.get_by_role("button", name=re.compile("^Lyra · HP.*already full"))).to_have_attribute("aria-disabled", "true")
    quick_click(page.get_by_role("button", name=re.compile("^Lyra · HP.*already full")))
    assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", key) == before
    for _ in range(4):
        page.keyboard.press("Escape")


def walk(page, directions):
    page.evaluate("""async keys=>{
      for(const key of keys){
        document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true}));
        document.body.dispatchEvent(new KeyboardEvent('keyup',{key,bubbles:true}));
        await Promise.all([
          new Promise(resolve=>setTimeout(resolve,34)),
          new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))),
        ]);
      }
    }""", [DIRECTIONS[direction] for direction in directions])


def wait_for_music(page, filename):
    page.wait_for_function("name=>window.audioRequests.some(url=>url.endsWith('/'+name))", arg=filename)


def continuous(browser, route, inspect_dialogue=None, battle_checkpoint=None):
    page = browser.new_page(viewport=dict(width=1180, height=720))
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(str(response.status) + " " + response.url)
            if response.status >= 400 and "favicon.ico" not in response.url else None)
    page.add_init_script("""window.cueFrequencies=[];
      const start=OscillatorNode.prototype.start;
      OscillatorNode.prototype.start=function(...args){
        cueFrequencies.push(Math.round(this.frequency.value));return start.apply(this,args);
      };
    """)
    redesigned = route.get("redesigned", False)
    key = "paw-quest.chapter1.save.auto" if redesigned else KEY
    begin(page, route["seed"], redesigned=redesigned)
    wait_for_music(page, "willowbrook_a_place_called_home.mp3")
    fought = 0
    captured_story = False
    captured_angel = False
    tested_party = False
    checked_frantic_music = False
    for step in route["script"]:
        kind = step["type"]
        if kind == "move":
            walk(page, step["directions"])
        elif kind == "dialogue":
            if inspect_dialogue:
                inspect_dialogue(page, "#dialogue", step["text"])
            if step.get("beat") in ("gaunt-cleansed","bed-settle"):
                expect(page.locator("#line")).to_have_text(step["text"])
                if step["narration"]:
                    expect(page.locator("#line em")).to_have_text(step["text"])
                capture(page,step["beat"])
            if step.get("text") in ("Halo is coming with you!", "Halo has joined your party!"):
                expect(page.locator("#line")).to_have_text(step["text"])
                recruited=page.evaluate("cueFrequencies.some((_,i)=>cueFrequencies.slice(i,i+4).join()=='392,523,659,784')")
                assert recruited == (step["text"]=="Halo has joined your party!")
            if step.get("text")=="Before long, all three are fast asleep.":
                expect(page.locator("#line em")).to_have_text(step["text"])
            if step.get("text","").startswith("Mom") and "pulls Lyra into a hug" in step["text"]:
                expect(page.locator("#line em")).to_have_text(step["text"])
                capture(page,"homecoming")
            if "choice" in step:
                quick_click(page.locator("#dialogue-choices button").nth(step["choice"]))
            else:
                page.locator("#next").wait_for(state="visible")
                expect(page.locator("#next")).to_be_enabled()
                quick_click(page.locator("#next"))
        elif kind == "act":
            if not tested_party and page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))?.game.party.length===3",key):
                check_party(page)
                tested_party=True
            if step.get("id")=="cave_treasure":
                capture(page,"quartz-hollow")
            page.keyboard.press("Enter")
        elif kind == "chapter-title":
            quick_click(page.locator("#skip-chapter"))
        elif kind == "battle":
            if not fought:
                expect(commands(page).get_by_role("button", name="Attack", exact=True)).to_be_visible()
                capture(page, "woodland-commands")
                wait_for_music(page, "battle_forest_arranged.mp3")
            if step.get("guardId"):
                wait_for_music(page, "battle_forest_arranged.mp3")
            if step["bossStory"]:
                expect(commands(page).get_by_role("button", name=re.compile("^Flee"))).to_have_attribute("aria-disabled", "true")
                capture(page, "gaunt-battle")
                if not redesigned:
                    wait_for_music(page, "battle_cave_arranged.mp3")
                wait_for_music(page, "gaunt_wings_of_dread_main.mp3")
                assert not page.evaluate("window.audioRequests.some(url=>url.endsWith('/gaunt_wings_of_dread_frantic.mp3'))")
            if "angel" in step["companions"] and not captured_angel:
                expect(page.locator("#party")).to_have_attribute("data-count", "3")
                expect(commands(page).get_by_role("button", name="Attack", exact=True)).to_be_visible()
                capture(page, "angel-in-combat")
                captured_angel=True
            if battle_checkpoint:
                battle_checkpoint(page,step,"opening",fought)
            for number,choices in enumerate(step["rounds"],1):
                try:
                    round_actions(page, choices)
                    if step["bossStory"]:
                        while True:
                            page.wait_for_function("""document.querySelector('#commands h2') ||
                                !document.querySelector('.scripted-battle-dialogue').hidden""")
                            scene=page.locator(".scripted-battle-dialogue")
                            if not scene.is_visible():
                                break
                            if inspect_dialogue:
                                inspect_dialogue(page, ".scripted-battle-dialogue", scene.locator("p").inner_text())
                            if not captured_story:
                                capture(page, "gaunt-scripted-dialogue")
                                captured_story=True
                            if "The pain is coming back" in scene.inner_text():
                                wait_for_music(page, "gaunt_wings_of_dread_frantic.mp3")
                                checked_frantic_music = True
                            expect(page.locator("#battle-settings")).to_be_disabled()
                            expect(page.locator("#log")).to_be_disabled()
                            page.keyboard.press("Enter")
                        if battle_checkpoint:
                            battle_checkpoint(page,step,number,fought)
                except Exception:
                    print("Battle divergence",fought+1,number,choices,
                          page.locator("#location").text_content(),page.locator("#commands").text_content(),
                          page.locator("#fighters .enemy-name").all_text_contents(),flush=True)
                    capture(page,"battle-divergence")
                    raise
            result = page.get_by_role("region", name="Battle results")
            if step["bossStory"]:
                expect(result).to_be_hidden()
                action(page, "Combo")
                action(page, "Radiant Blade")
                page.wait_for_function("""document.querySelector('.production-battle').dataset.phase==='playback' &&
                    document.querySelector('#narration').textContent.includes('Radiant Blade')""")
                page.wait_for_timeout(460)
                capture(page, "radiant-blade-awakening")
                scene=page.locator(".scripted-battle-dialogue")
                while not result.is_visible():
                    page.wait_for_function("""!document.querySelector('.scripted-battle-dialogue').hidden ||
                        !document.querySelector('.battle-results').hidden""")
                    if scene.is_visible():
                        quick_click(scene.get_by_role("button", name="Continue"))
                capture(page, "gaunt-results")
            # Any XP gain might add individual pages. Their detailed checks
            # run on a separate real-time scenario.
            skip = result.get_by_role("button", name="Skip to summary")
            skip.or_(result.get_by_role("button", name="Continue", exact=True)).first.wait_for(state="visible", timeout=15000)
            if skip.is_visible():
                quick_click(skip)
            quick_click(result.get_by_role("button", name="Continue", exact=True))
            fought += 1
            if fought % 10 == 0:
                print(f"Continuous Chapter 1: {fought} encounters resolved", flush=True)
        elif kind == "field":
            check_field(page, step["mp"], key)
        elif kind == "complete":
            finish = page.get_by_role("button", name="Continue Exploring" if redesigned else "Continue exploring", exact=True)
            expect(finish).to_be_visible()
            capture(page, "chapter-complete")
            if redesigned:
                page.get_by_role("button", name="Save Game", exact=True).click()
                page.get_by_role("button", name="Save to Slot 1", exact=True).click()
                assert page.evaluate("JSON.parse(localStorage.getItem('paw-quest.chapter1.save.1')).game.finale") == "complete"
            state = page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", key)
            assert state["finale"] == "complete" and state["radiantUnlocked"]
            assert state["playtime"]["totalMs"] > 0
            assert state["playtime"]["completedChapters"]["1"] == state["playtime"]["totalMs"]
            assert [{name:actor[name] for name in ("id","hp","mp","level","xp")} for actor in state["party"]] == step["party"]
            quick_click(finish)
            expect(page.locator("#panel")).to_be_hidden()
            expect(page.locator("#location")).to_have_text("Lyra’s home")
            assert [hero["id"] for hero in state["party"]] == ["lyra","halo","angel"]
            if redesigned:
                page.keyboard.press("ArrowLeft")
                # Ordinary room steps do not autosave. Verify the live
                # moved position through the same manual interface as players.
                expect(page.locator("#prompt")).to_be_hidden()
                page.locator("#menu").click()
                page.get_by_role("button", name="Save", exact=True).click()
                page.get_by_role("button", name="Save to Slot 2", exact=True).click()
                moved = page.evaluate("JSON.parse(localStorage.getItem('paw-quest.chapter1.save.2')).game")
                assert (moved["mapId"], moved["x"], moved["y"], moved["finale"]) == ("home", 1, 3, "complete")
    assert not errors, errors
    assert tested_party and captured_story and captured_angel
    if not redesigned:
        assert checked_frantic_music
    print(f"Continuous production {'redesigned' if redesigned else 'original'} run: {fought} encounters, field healing, Gaunt, escort, Radiant Blade, and Chapter 1 completion", flush=True)
    page.close()


def check_party(page):
    page.keyboard.press("Tab")
    quick_click(page.get_by_role("button", name="Party", exact=True))
    cards=page.locator(".party-cards")
    expect(cards).to_contain_text("Angel")
    expect(cards.locator("button")).to_have_count(3)
    capture(page, "party-overview")
    quick_click(cards.get_by_role("button",name=re.compile("^Angel")))
    expect(page.locator("#panel")).to_contain_text("Heal · 3 MP")
    expect(page.locator("#panel")).to_contain_text("Permanent upgrades")
    capture(page, "angel-party-details")
    page.keyboard.press("Escape")
    page.keyboard.press("Escape")
    page.keyboard.press("Escape")


def fixture(kind):
    output = subprocess.check_output(["node", "--input-type=module", "-e", """
      import {arrivalFixtures} from './tools/cave-arrival-fixtures.mjs';
      import {serializeSave} from './src/engine/willowbrook.js';
      import {data,departedParty} from './tools/simulate-trail.mjs';
      const kind=process.argv[1];
      let save;
      if(kind==='captivity'){
        save=[...arrivalFixtures()].find(x=>x.name==='gaunt-l6-heartstone-full').save;
        Object.assign(save,{x:11,y:8,facing:'right'});
      }else if(kind==='temporary'){
        save=departedParty(42000,'normal');
        Object.assign(save,{mapId:'village',x:31,y:16,radiantUnlocked:true,finale:'resident'});
        save.party[0].hp=25;
      }else if(['bedtime','wibbles','canoe'].includes(kind)){
        save=departedParty(42000,'normal');
        const [mapId,x,y,facing]={
          bedtime:['home',2,3,'up'],wibbles:['village',25,10,'down'],canoe:['village',12,27,'right'],
        }[kind];
        Object.assign(save,{mapId,x,y,facing,finale:'bedtime',radiantUnlocked:true});
        save.party[0].hp=3;
      }else{
        save=departedParty(42000,'easy');
        Object.assign(save,{mapId:'lower',x:2,y:13,facing:'right',followers:[],
          encounter:{zone:'woodland',steps:0,threshold:1,seed:42000,trailQuarter:2}});
        save.party[0].xp=95; save.party[1].xp=95;
      }
      console.log(serializeSave(save));
    """, kind], text=True)
    return json.loads(output)


def pad(page, index):
    page.evaluate("(i)=>window.padButtons[i]=true", index)
    page.wait_for_timeout(90)
    page.evaluate("(i)=>window.padButtons[i]=false", index)
    page.wait_for_timeout(90)


def landscape(browser):
    page = browser.new_page(viewport=dict(width=667, height=375), is_mobile=True, has_touch=True,
                            device_scale_factor=2, reduced_motion="reduce")
    page.add_init_script("""
      window.padButtons=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]}))}];
    """)
    errors=[]
    page.on("pageerror", lambda error: errors.append(str(error)))
    begin(page, SEED, speed=1, accelerated=False, fixture=fixture("woodland"))
    page.locator('.pad [data-dir="right"]').tap()
    attack = commands(page).get_by_role("button", name="Attack", exact=True)
    expect(attack).to_be_focused()
    pad(page, 13)
    expect(commands(page).get_by_role("button", name="Abilities", exact=True)).to_be_focused()
    pad(page, 12)
    pad(page, 0)
    expect(page.locator('#fighters [data-target="enemy_0"]')).to_be_focused()
    capture(page, "mobile-targeting")
    pad(page, 0)
    quick_click(attack)
    page.locator('#fighters [data-target="enemy_0"]').tap()
    expect(commands(page).get_by_role("heading", name="Confirm round")).to_be_visible()
    quick_click(commands(page).get_by_role("button", name=re.compile("^Lyra · Attack")))
    quick_click(attack)
    page.locator('#fighters [data-target="enemy_0"]').tap()
    quick_click(commands(page).get_by_role("button", name="Resolve round"))
    foe=page.locator('#fighters [data-fighter="enemy_0"]')
    expect(foe).to_be_visible()
    pad(page, 3)
    expect(page.get_by_role("dialog", name="Battle log")).to_be_hidden()
    expect(page.locator("#battle-settings")).to_be_disabled()
    for _ in range(8):
        page.wait_for_function("document.querySelector('#commands h2') || !document.querySelector('.battle-results').hidden")
        if page.locator(".battle-results").is_visible():
            break
        quick_click(page.locator("#battle-settings"))
        select=page.get_by_role("dialog",name="Battle settings").get_by_label("Battle speed",exact=True)
        for speed in ("1.5","2","1","3"):
            select.select_option(speed)
            expect(select).to_have_value(speed)
        quick_click(page.get_by_role("button",name="Done",exact=True))
        action(page,"Auto Attack")
    result=page.get_by_role("region",name="Battle results")
    expect(result).to_be_visible()
    capture(page, "shared-experience")
    next_step=result.get_by_role("button",name="Next",exact=True)
    if next_step.is_visible():
        quick_click(next_step)
        quick_click(next_step)
        details=result.locator(".level-up-details")
        expect(details).to_be_visible()
        portrait=details.locator(".level-portrait").bounding_box()
        stats=details.locator(".stat-gains").bounding_box()
        assert portrait["x"]<stats["x"]
        capture(page,"level-up-portrait")
    skip=result.get_by_role("button",name="Skip to summary")
    if skip.is_visible():
        quick_click(skip)
    quick_click(result.get_by_role("button",name="Continue",exact=True))
    assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game.party[0].level", KEY)>=2
    assert page.evaluate("window.audioRequests.some(url=>url.endsWith('paws_of_triumph.mp3'))")
    # Explore fullscreen after the battle, then resize back to a landscape phone.
    page.locator("#fullscreen").tap()
    page.wait_for_function("document.fullscreenElement || document.querySelector('main').classList.contains('viewport-fill')")
    page.locator("#fullscreen").tap()
    page.wait_for_function("!document.fullscreenElement && !document.querySelector('main').classList.contains('viewport-fill')")
    assert not errors, errors
    print("Landscape touch and gamepad: focus, targeting, revision, round lock, Settings speed, Auto Attack, XP and fullscreen")
    page.close()


def landscape_party(browser):
    page=browser.new_page(viewport=dict(width=568,height=320),is_mobile=True,has_touch=True,device_scale_factor=2)
    page.add_init_script("""
      window.padButtons=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]}))}];
    """)
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    begin(page, SEED, fixture=fixture("temporary"))
    page.evaluate("""() => {
      const key='paw-quest.settings';
      localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)),textSize:'extra-large'}));
      dispatchEvent(new StorageEvent('storage',{key}));
    }""")
    cards=page.locator(".party-cards")
    pad(page, 3)
    quick_click(page.get_by_role("button",name="Party",exact=True))
    expect(cards.get_by_role("button")).to_have_count(3)
    for card in cards.get_by_role("button").all():
        expect(card).to_be_in_viewport()
    capture(page,"phone-party-overview")
    quick_click(cards.get_by_role("button",name=re.compile("^Lyra")))
    pad(page,5)
    expect(page.get_by_role("heading",name="Halo",exact=True)).to_be_visible()
    pad(page,5)
    expect(page.get_by_role("heading",name="Angel",exact=True)).to_be_visible()
    pad(page,4)
    expect(page.get_by_role("heading",name="Halo",exact=True)).to_be_visible()
    page.keyboard.press("Escape")
    expect(cards).to_be_visible()
    page.keyboard.press("Escape")
    quick_click(page.get_by_role("button",name="Abilities",exact=True))
    quick_click(page.get_by_role("button",name=re.compile("^Angel · HP")))
    quick_click(page.get_by_role("button",name=re.compile("^Heal · 3 MP")))
    quick_click(page.get_by_role("button",name=re.compile("^Lyra · HP")))
    expect(page.get_by_role("status").filter(has_text="3 MP spent")).to_be_visible()
    saved=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game",KEY)
    assert saved["temporaryCompanions"]==["angel"] and saved["party"][-1]["mp"]==saved["party"][-1]["stats"]["mp"]-3
    assert not errors,errors
    print("Small landscape: Extra Large Party cards, controller shoulder switching, legacy save and Angel field Heal")
    page.close()


def bedtime_controls(browser):
    page=browser.new_page(viewport=dict(width=568,height=320),is_mobile=True,has_touch=True,device_scale_factor=2,
                          reduced_motion="reduce")
    page.add_init_script("""
      window.padButtons=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]}))}];
    """)
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    begin(page, SEED, accelerated=False, fixture=fixture("bedtime"))
    page.evaluate("""() => {
      const key='paw-quest.settings';
      localStorage.setItem(key, JSON.stringify({...JSON.parse(localStorage.getItem(key)),textSize:'extra-large',brightEffects:false}));
      dispatchEvent(new StorageEvent('storage',{key}));
    }""")
    by_choice=lambda label:page.locator("#dialogue-choices").get_by_role("button",name=label,exact=True)
    page.locator("#confirm").tap()
    expect(by_choice("Rest and recover")).to_be_focused()
    by_choice("Rest and recover").tap()
    rested=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game",KEY)
    assert rested["finale"]=="bedtime" and rested["party"][0]["hp"]==rested["party"][0]["stats"]["hp"]
    pad(page,0)
    expect(by_choice("Rest and recover")).to_be_focused()
    by_choice("Go to sleep — End Chapter 1").tap()
    expect(by_choice("Yes")).to_be_focused()
    capture(page,"bedtime-confirmation-mobile")
    by_choice("No").tap()
    expect(page.locator("#dialogue")).to_be_hidden()
    pad(page,0)
    pad(page,13)
    expect(by_choice("Go to sleep — End Chapter 1")).to_be_focused()
    pad(page,0)
    pad(page,1)
    expect(page.locator("#dialogue")).to_be_hidden()
    page.locator("#restore-touch").tap()
    page.locator("#confirm").tap()
    by_choice("Go to sleep — End Chapter 1").tap()
    by_choice("Yes").tap()
    expect(page.locator("#line em")).to_contain_text("Lyra climbs into bed")
    page.keyboard.down("Enter")
    expect(page.locator("#line")).to_contain_text("That was quite an adventure")
    page.keyboard.down("Enter")
    expect(page.locator("#line")).to_contain_text("That was quite an adventure")
    page.keyboard.up("Enter")
    while page.locator("#dialogue").is_visible():
        page.locator("#next").tap()
    expect(page.get_by_role("heading",name="Chapter 1 Complete")).to_be_visible()
    completion=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game.playtime",KEY)
    page.get_by_role("button",name="Continue exploring").tap()
    page.wait_for_timeout(600)
    page.locator("[data-action=menu]").tap()
    page.get_by_role("button",name="Save",exact=True).tap()
    page.get_by_role("button",name="Save to Slot 1",exact=True).tap()
    later=page.evaluate("JSON.parse(localStorage.getItem('paw-quest.save.1')).game.playtime")
    assert later["totalMs"]>completion["totalMs"]
    assert later["completedChapters"]==completion["completedChapters"]
    page.reload()
    page.get_by_role("button",name="Continue",exact=True).click()
    expect(page.locator("#dialogue")).to_be_hidden()
    saved=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game",KEY)
    assert saved["finale"]=="complete" and len(saved["party"])==3
    page.locator("#confirm").tap()
    expect(by_choice("Go to sleep — End Chapter 1")).to_have_count(0)
    assert not errors,errors
    print("Small landscape: ordinary rest, ending confirmation, No/Back, held Enter, bedtime completion and reload")
    page.close()


def wibble_loop_and_canoe(browser):
    page=browser.new_page(viewport=dict(width=1050,height=630))
    begin(page,SEED,fixture=fixture("wibbles"))
    page.keyboard.press("Enter")
    drain_visible_dialogue(page)
    for _ in range(4):
        expect(page.locator("#dialogue-choices")).to_be_visible()
        page.locator("#dialogue-choices").get_by_role("button",name="No",exact=True).click()
        expect(page.locator("#line em")).to_have_text("Heather looks determined.")
        drain_visible_dialogue(page)
    capture(page,"wibble-choice")
    page.locator("#dialogue-choices").get_by_role("button",name="Yes",exact=True).click()
    drain_visible_dialogue(page)
    expect(page.locator("#dialogue")).to_be_hidden()
    page.close()
    page=browser.new_page(viewport=dict(width=1050,height=630))
    begin(page,SEED,fixture=fixture("canoe"),accelerated=False)
    expect(page.locator("#prompt")).to_have_text("Canoe")
    page.keyboard.press("Enter")
    expect(page.locator("#line em")).to_have_text("Someday I want to go on a canoeing trip.")
    capture(page,"canoe-inspection")
    drain_visible_dialogue(page)
    def water():
        return page.locator("#world").evaluate("""canvas=>{
          const sw=Math.round(canvas.width*2.65/22.22), sh=Math.round(canvas.height*9/12.5);
          const rgba=canvas.getContext('2d').getImageData(Math.round(canvas.width*8.2/22.22),
            Math.round(canvas.height*2/12.5),sw,sh).data;
          return Array.from(rgba).reduce((hash,value)=>Math.imul(hash^value,16777619),2166136261);
        }""")
    before=water()
    page.wait_for_timeout(650)
    assert before!=water()
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator("#world")).to_be_visible()
    page.wait_for_function("matchMedia('(prefers-reduced-motion: reduce)').matches")
    samples=page.evaluate("""async()=>{
      const [{createPainter},{maps}] = await Promise.all([
        import('../src/ui/willowbrook-art.js'),import('../src/data/willowbrook.js'),
      ]);
      const canvas=document.createElement('canvas');
      canvas.width=768;canvas.height=432;
      const draw=await createPainter(canvas,{modeD:true,smooth:true});
      const snapshot=(now,reduced)=>{
        draw(maps.village,{mapId:'village',quest:'ready',treasures:[]},12,27,[],now,null,1,reduced);
        return canvas.toDataURL();
      };
      return {moving:snapshot(1000,false)!==snapshot(1700,false),
              still:snapshot(1000,true)===snapshot(1700,true)};
    }""")
    assert samples=={"moving":True,"still":True}
    page.keyboard.press("ArrowRight")
    expect(page.locator("#prompt")).to_have_text("Canoe")
    print("Desktop: four No loops and Yes, canoe collision and inspection, brook motion stops under Reduced Motion")
    page.close()


def captive_failure(browser):
    page=browser.new_page(viewport=dict(width=1024,height=700),reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    begin(page,SEED,fixture=fixture("captivity"))
    page.keyboard.press("Enter")
    drain_visible_dialogue(page)
    quick_click(page.locator("#dialogue-choices button").first)
    expect(commands(page).get_by_role("button",name=re.compile("^Flee"))).to_have_attribute("aria-disabled","true")
    page.keyboard.press("i")
    inspection=page.get_by_role("dialog",name="Inspect combatants")
    expect(inspection).to_be_visible()
    quick_click(inspection.get_by_role("button",name="Captive Wibble"))
    expect(inspection).to_contain_text("Observed abilities · None yet")
    expect(inspection).not_to_contain_text("Knocking out")
    page.keyboard.press("Escape")
    quick_click(page.locator("#battle-settings"))
    dialog=page.get_by_role("dialog",name="Battle settings")
    dialog.get_by_label("Interface theme",exact=True).select_option("c")
    dialog.get_by_role("checkbox",name="Mute music").check()
    expect(page.locator(".production-battle")).to_have_attribute("data-style","c")
    quick_click(dialog.get_by_role("button",name="Done"))
    for _ in range(3):
        if page.get_by_role("region",name="Battle results").is_visible():
            break
        round_actions(page,[dict(actor="lyra",skill="attack",target="enemy_1"),
                            dict(actor="halo",skill="holy_light",target="enemy_1")])
        page.wait_for_function("document.querySelector('#commands h2') || !document.querySelector('.battle-results').hidden")
    result=page.get_by_role("region",name="Battle results")
    expect(result).to_contain_text("The party fell")
    page.keyboard.press("l")
    expect(page.get_by_role("dialog",name="Battle log")).to_contain_text("enraged Wing Buffet")
    page.keyboard.press("Escape")
    quick_click(result.get_by_role("button",name="Continue",exact=True))
    expect(page.locator("#line")).to_contain_text("A rush of wings")
    page.locator("#next").click()
    expect(page.locator("#line em")).to_contain_text("The last adventurer falls")
    capture(page,"first-defeat")
    drain_visible_dialogue(page)
    restored=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", KEY)
    assert restored["mapId"]=="cave_recovery" and not restored.get("radiantUnlocked")
    assert restored["recoverySeen"]==["halo"]
    assert all(actor["hp"]==actor["stats"]["hp"] and actor["mp"]==actor["stats"]["mp"] for actor in restored["party"])
    settings=page.evaluate("JSON.parse(localStorage.getItem('paw-quest.settings'))")
    assert settings["battleTheme"]=="c" and settings["musicMuted"]
    assert not errors, errors
    print("Staged legacy arrival: hidden conditions, no Flee, parchment, audio settings, captive defeat and checkpoint")
    page.close()


def playtime_persistence(browser):
    page=browser.new_page(viewport=dict(width=640,height=360),is_mobile=True,has_touch=True,device_scale_factor=2)
    old=fixture("temporary")
    old["game"].pop("playtime", None)
    begin(page,SEED,accelerated=False,fixture=old)
    page.locator("[data-action=menu]").tap()
    page.get_by_role("button",name="Party",exact=True).tap()
    meter=page.locator(".party-playtime")
    expect(meter).to_have_text(re.compile(r"Playtime · \d+:\d{2}:\d{2}"))
    page.wait_for_function("document.querySelector('.party-playtime').textContent!=='Playtime · 00:00:00'")
    capture(page,"party-playtime")

    page.evaluate("""() => {
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
    }""")
    hidden=meter.text_content()
    page.wait_for_timeout(1150)
    expect(meter).to_have_text(hidden)
    page.evaluate("""() => {
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
        document.dispatchEvent(new Event('freeze'));
    }""")
    frozen=meter.text_content()
    page.wait_for_timeout(1150)
    expect(meter).to_have_text(frozen)
    page.evaluate("document.dispatchEvent(new Event('resume'))")
    expect(meter).not_to_have_text(frozen)

    page.get_by_role("button",name="Back",exact=True).tap()
    page.get_by_role("button",name="Save",exact=True).tap()
    page.get_by_role("button",name="Save to Slot 1",exact=True).tap()
    manual=page.evaluate("JSON.parse(localStorage.getItem('paw-quest.save.1'))")
    assert manual["game"]["playtime"]["totalMs"]>=1000
    expect(page.locator(".save-entry").filter(has_text="Slot 1")).to_contain_text("Played 00:")
    capture(page,"save-playtime")
    with page.expect_download() as individual:
        page.get_by_role("button",name="Export Slot 1",exact=True).tap()
    serialized=Path(individual.value.path()).read_bytes()
    assert json.loads(serialized)==manual

    page.wait_for_timeout(650)
    with page.expect_download() as active:
        page.get_by_role("button",name="Export active game",exact=True).tap()
    newest=json.loads(Path(active.value.path()).read_bytes())["game"]["playtime"]["totalMs"]
    assert newest>manual["game"]["playtime"]["totalMs"]
    page.get_by_role("button",name="Back",exact=True).tap()
    page.get_by_role("button",name="Load",exact=True).tap()
    importing=page.evaluate("performance.now()")
    page.locator('#panel input[type=file]').set_input_files({"name":"playtime.json","mimeType":"application/json","buffer":serialized})
    expect(page.locator("#notice")).to_contain_text("Save imported")
    page.locator("[data-action=menu]").tap()
    page.get_by_role("button",name="Save",exact=True).tap()
    with page.expect_download() as reloaded:
        page.get_by_role("button",name="Export active game",exact=True).tap()
    after=json.loads(Path(reloaded.value.path()).read_bytes())["game"]["playtime"]["totalMs"]
    elapsed=page.evaluate("start=>performance.now()-start",importing)
    assert 0<=after-manual["game"]["playtime"]["totalMs"]<=elapsed+5
    print("Landscape playtime: timer, simulated visibility and freeze, manual slot, individual and active export, and import")
    page.close()


def main():
    command=["node","tools/production-playtest-route.mjs",os.environ.get("PAW_QUEST_SEED","42002")]
    if os.environ.get("PAW_QUEST_REDESIGNED"):
        command.append("--redesigned")
    if os.environ.get("PAW_QUEST_TREASURE"):
        command.append("--treasure")
    route=None if os.environ.get("PAW_QUEST_STAGED") else json.loads(subprocess.check_output(command,text=True))
    options = {"args":["--no-sandbox"]}
    if "CHROMIUM" in os.environ:
        options["executable_path"] = os.environ["CHROMIUM"]
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(**options)
        if os.environ.get("PAW_QUEST_STAGED"):
            landscape(browser)
            captive_failure(browser)
            landscape_party(browser)
            bedtime_controls(browser)
            playtime_persistence(browser)
            wibble_loop_and_canoe(browser)
        else:
            continuous(browser, route)
        browser.close()


if __name__ == "__main__":
    main()
