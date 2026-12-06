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
    quick_click(commands(page).get_by_role("button", name=label))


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


def begin(page, seed, speed=3, accelerated=True, fixture=None):
    settings = json.dumps(dict(battleSpeed=speed,enemyAnnouncements="quick",encounterIntroduction="classic" if os.environ.get("PAW_QUEST_CLASSIC") else "dynamic"))
    pace = """
      const now=performance.now.bind(performance), raf=requestAnimationFrame.bind(window);
      const origin=now();
      const time=()=>origin+(now()-origin)*10;
      performance.now=time;
      window.requestAnimationFrame=callback=>raf(()=>callback(time()));
    """ if accelerated else ""
    save = f"localStorage.setItem({json.dumps(KEY)}, {json.dumps(json.dumps(fixture))});" if fixture else ""
    page.add_init_script(
        f"crypto.getRandomValues = a => {{a.fill({seed}); return a;}};"
        f"{pace} localStorage.setItem('paw-quest.settings',{json.dumps(settings)}); {save}"
        "window.audioRequests=[]; new PerformanceObserver(list=>window.audioRequests.push(..."
        "list.getEntries().filter(e=>e.name.includes('.mp3')).map(e=>e.name)))"
        ".observe({type:'resource',buffered:true});"
    )
    page.goto(BASE + "/willowbrook/" + ("?dev=1" if DYNAMIC else ""))
    page.get_by_role("button", name="Continue" if fixture else "New Game", exact=True).click()


def drain_visible_dialogue(page):
    while page.locator("#dialogue").is_visible() and not page.locator("#dialogue-choices").is_visible():
        page.locator("#next").click()


def check_field(page, expected_mp):
    page.keyboard.press("Tab")
    quick_click(page.get_by_role("button", name="Abilities", exact=True))
    quick_click(page.get_by_role("button", name=re.compile("^Halo · HP")))
    skill = page.get_by_role("button", name=re.compile("^Heal · 3 MP"))
    quick_click(skill)
    quick_click(page.get_by_role("button", name=re.compile("^Lyra · HP")))
    expect(page.get_by_role("status").filter(has_text="3 MP spent")).to_be_visible()
    capture(page, "field-healing")
    before = page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", KEY)
    assert before["party"][1]["mp"] == expected_mp
    expect(page.get_by_role("button", name=re.compile("^Lyra · HP.*already full"))).to_have_attribute("aria-disabled", "true")
    quick_click(page.get_by_role("button", name=re.compile("^Lyra · HP.*already full")))
    assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", KEY) == before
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


def continuous(browser, route):
    page = browser.new_page(viewport=dict(width=1180, height=720))
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(str(response.status) + " " + response.url)
            if response.status >= 400 and "favicon.ico" not in response.url else None)
    begin(page, route["seed"])
    fought = 0
    for step in route["script"]:
        kind = step["type"]
        if kind == "move":
            walk(page, step["directions"])
        elif kind == "dialogue":
            if "choice" in step:
                quick_click(page.locator("#dialogue-choices button").nth(step["choice"]))
            else:
                page.locator("#next").wait_for(state="visible")
                expect(page.locator("#next")).to_be_enabled()
                quick_click(page.locator("#next"))
        elif kind == "act":
            if step.get("id")=="cave_treasure":
                capture(page,"quartz-hollow")
            page.keyboard.press("Enter")
        elif kind == "chapter-title":
            quick_click(page.locator("#skip-chapter"))
        elif kind == "battle":
            if not fought:
                expect(commands(page).get_by_role("button", name="Attack", exact=True)).to_be_visible()
                capture(page, "woodland-commands")
            if step["bossStory"]:
                expect(commands(page).get_by_role("button", name=re.compile("^Flee"))).to_have_attribute("aria-disabled", "true")
                capture(page, "gaunt-battle")
            for number,choices in enumerate(step["rounds"],1):
                try:
                    round_actions(page, choices)
                except Exception:
                    print("Battle divergence",fought+1,number,choices,
                          page.locator("#location").text_content(),page.locator("#commands").text_content(),
                          page.locator("#fighters .enemy-name").all_text_contents(),flush=True)
                    capture(page,"battle-divergence")
                    raise
            result = page.get_by_role("region", name="Battle results")
            if step["bossStory"]:
                expect(result).to_be_visible()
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
            check_field(page, step["mp"])
        elif kind == "complete":
            quick_click(page.get_by_role("button", name="Continue exploring"))
            state = page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", KEY)
            assert state["finale"] == "complete" and state["radiantUnlocked"]
            assert [{key:actor[key] for key in ("id","hp","mp","level","xp")} for actor in state["party"]] == step["party"]
            expect(page.locator("#location")).to_have_text("Whiskerpaw’s cottage")
            capture(page, "chapter-complete")
    assert not errors, errors
    print(f"Continuous production run: {fought} encounters, field healing, Gaunt, escort, Radiant Blade, and Chapter 1 completion")
    page.close()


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
    expect(page.get_by_role("dialog", name="Battle log")).to_be_visible()
    before=page.locator("#stage canvas").evaluate("(c)=>c.toDataURL()")
    page.wait_for_timeout(650)
    assert before == page.locator("#stage canvas").evaluate("(c)=>c.toDataURL()")
    expect(page.locator("#entries")).to_contain_text("Round 1")
    expect(page.locator("#entries")).not_to_contain_text("Victory")
    pad(page, 1)
    expect(page.get_by_role("dialog", name="Battle log")).not_to_be_visible()
    for speed in ("1.5", "2", "3", "1"):
        button=page.locator(f'#speed [data-speed="{speed}"]')
        button.tap()
        expect(button).to_have_attribute("aria-pressed","true")
    for _ in range(8):
        page.wait_for_function("document.querySelector('#commands h2') || !document.querySelector('.battle-results').hidden")
        if page.locator(".battle-results").is_visible():
            break
        quick_click(page.locator('#speed [data-speed="3"]'))
        for _ in range(2):
            quick_click(attack)
            quick_click(page.locator('#fighters [data-target]').first)
        quick_click(commands(page).get_by_role("button",name="Resolve round"))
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
    print("Landscape touch and gamepad: focus, targeting, revision, log pause/resume, four speeds, XP and fullscreen")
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
    quick_click(inspection.get_by_role("button",name="Captive slime"))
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
    drain_visible_dialogue(page)
    restored=page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game", KEY)
    assert restored["mapId"]=="cave_recovery" and not restored.get("radiantUnlocked")
    assert all(actor["hp"]==actor["stats"]["hp"] and actor["mp"]==actor["stats"]["mp"] for actor in restored["party"])
    settings=page.evaluate("JSON.parse(localStorage.getItem('paw-quest.settings'))")
    assert settings["battleTheme"]=="c" and settings["musicMuted"]
    assert not errors, errors
    print("Staged legacy arrival: hidden conditions, no Flee, parchment, audio settings, captive defeat and checkpoint")
    page.close()


def main():
    command=["node","tools/production-playtest-route.mjs",os.environ.get("PAW_QUEST_SEED","42002")]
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
        else:
            continuous(browser, route)
        browser.close()


if __name__ == "__main__":
    main()
