"""Focused production usability checks. Run with npm run dev and Playwright Chromium."""
import json
import os
import runpy
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

shared = runpy.run_path(str(Path(__file__).with_name("check-production-battles.py")))
BASE, KEY = shared["BASE"], shared["KEY"]
capture, pad = shared["capture"], shared["pad"]
quick_click, drain = shared["quick_click"], shared["drain_visible_dialogue"]


def fixtures():
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
      import {departedParty,data} from './tools/simulate-trail.mjs';
      import {deriveStats,cumulativeXp} from './src/engine/calculations.js';
      import {serializeSave} from './src/engine/willowbrook.js';
      const ready=departedParty(42000,'easy');
      const fixture=(mapId,x,y,facing,change={})=>JSON.parse(serializeSave({...ready,mapId,x,y,
        facing,followers:[{id:'halo',x,y}],...change}));
      const party=ready.party.map(hero=>{
        const stats=deriveStats(data.characters[hero.id],5,data.balance,hero.bonuses);
        return {...hero,level:5,xp:cumulativeXp(5,data.balance),stats,hp:stats.hp-20,mp:stats.mp};
      });
      console.log(JSON.stringify({
        well:fixture('village',29,16,'up'),
        edge:fixture('village',1,12,'left'),
        exit:fixture('village',43,14,'right'),
        dad:fixture('home',4,5,'up'),
        title:fixture('home',7,7,'down',{opening:{...ready.opening,titleSeen:false}}),
        guard:fixture('middle',23,6,'up',{party}),
        pond:fixture('lower',20,25,'up'),
        battle:fixture('lower',2,13,'right',{party,
          encounter:{zone:'woodland',steps:0,threshold:1,seed:42000,trailQuarter:2}}),
      }));
    """], text=True))


def enter(page, fixture=None):
    page.goto(BASE + "/willowbrook/")
    page.get_by_role("button", name="New Game", exact=True).wait_for()
    if fixture:
        page.evaluate("([key,value])=>localStorage.setItem(key,JSON.stringify(value))", [KEY, fixture])
        page.reload()
        page.get_by_role("button", name="Continue", exact=True).click()


def button(page, label):
    return page.get_by_role("button", name=label, exact=True)


def usability_exploration(browser, saves):
    errors = []
    page = browser.new_page(viewport=dict(width=1180, height=720), accept_downloads=True)
    page.on("pageerror", lambda error: errors.append(str(error)))
    enter(page)
    button(page, "Accessibility").click()
    for size, factor in [("standard",1),("large",1.33),("extra-large",1.55)]:
        page.get_by_label("Text size",exact=True).select_option(size)
        expect(page.locator("html")).to_have_attribute("data-text-size",size)
        assert page.locator(".text-sample").evaluate("e=>getComputedStyle(e).fontSize")==f"{16*factor:g}px"
    page.get_by_label("Color and contrast").select_option("high-contrast")
    page.get_by_label("Reduce motion").check()
    page.get_by_label("Screen shake").uncheck()
    page.get_by_label("Bright battle effects").uncheck()
    capture(page,"accessibility-settings")
    page.reload()
    expect(page.locator("html")).to_have_attribute("data-text-size","extra-large")
    expect(page.locator("html")).to_have_attribute("data-palette","high-contrast")
    button(page,"New Game").click()
    expect(page.locator("#dialogue")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#dialogue")).to_be_visible()
    capture(page,"extra-large-dialogue")
    drain(page)

    enter(page,saves["title"])
    page.keyboard.press("ArrowDown")
    expect(page.locator("#chapter-title")).to_be_visible()
    page.wait_for_timeout(3400)
    expect(page.locator("#chapter-title")).to_be_visible()
    page.locator("#skip-chapter").click()
    expect(page.locator("#chapter-title")).to_be_hidden()

    enter(page,saves["pond"])
    capture(page,"lower-woodland-pond")
    enter(page,saves["well"])
    expect(page.locator("#prompt")).to_have_text("Village well")
    capture(page,"willowbrook-well")
    page.keyboard.press("ArrowUp")
    page.wait_for_timeout(275)
    expect(page.locator("#prompt")).to_have_text("Village well")
    page.keyboard.press("Enter")
    expect(page.locator("#line em")).to_contain_text("stone lip")
    capture(page,"environment-inspection")
    button(page,"Close").click()
    expect(page.locator("#dialogue")).to_be_hidden()
    page.keyboard.press("r")
    expect(page.locator("#movement")).to_have_text("Run")
    page.keyboard.press("r")
    expect(page.locator("#movement")).to_have_text("Walk")

    enter(page,saves["edge"])
    page.keyboard.down("ArrowLeft")
    expect(page.locator("#line em")).to_have_text("I should stick to the path when leaving town.")
    button(page,"Close").click()
    page.keyboard.down("ArrowLeft")  # a repeat event while the key is still held
    page.wait_for_timeout(350)
    expect(page.locator("#dialogue")).to_be_hidden()
    page.keyboard.up("ArrowLeft")

    enter(page,saves["dad"])
    expect(page.locator("#prompt")).to_have_text("Dad")
    page.keyboard.press("z")
    expect(page.locator("#dialogue")).to_be_visible()
    expect(button(page,"Close")).to_be_hidden()
    drain(page)
    page.keyboard.press("z")
    button(page,"Close").click()
    expect(page.locator("#dialogue")).to_be_hidden()

    enter(page,saves["exit"])
    capture(page,"woodland-exit")
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(240)
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(240)
    page.keyboard.press("ArrowRight")
    expect(page.locator("#location")).to_have_text("Lower Woodland")
    expect(page.locator("#save-indicator")).to_have_text("✓ Autosaved")
    capture(page,"autosave")
    button(page,"Menu").click()
    button(page,"Save").click()
    button(page,"Save to Slot 1").click()
    capture(page,"save-management")
    keys=["paw-quest.save.auto","paw-quest.save.1"]
    before=page.evaluate("keys=>keys.map(k=>localStorage.getItem(k))",keys)
    for label,raw in [("Export Autosave",before[0]),("Export Slot 1",before[1]),("Export active game",None)]:
        with page.expect_download() as pending:
            button(page,label).click()
        payload=Path(pending.value.path()).read_text()
        assert json.loads(payload)["game"]["mapId"]=="lower"
        if raw:
            assert payload==raw
    assert page.evaluate("keys=>keys.map(k=>localStorage.getItem(k))",keys)==before
    button(page,"Back").click()
    button(page,"Load").click()
    expect(button(page,"Load Autosave")).to_be_visible()
    page.locator('input[type="file"]').set_input_files(dict(
        name="old-save.json",mimeType="application/json",buffer=json.dumps(saves["well"]).encode()))
    expect(page.locator("#location")).to_have_text("Willowbrook")
    assert not errors,errors
    page.close()
    print("Desktop title, settings persistence, well, exit, inspection, repeat dialogue, pace, autosave, exports and legacy import passed")


def narrow_landscape(browser,saves):
    errors=[]
    page=browser.new_page(viewport=dict(width=568,height=320),is_mobile=True,has_touch=True,
                         device_scale_factor=2,reduced_motion="reduce")
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.add_init_script("""
      window.padButtons=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]}))}];
    """)
    for size in ("standard","large","extra-large"):
        enter(page,saves["well"])
        button(page,"Menu").tap()
        button(page,"Settings").tap()
        page.get_by_label("Text size",exact=True).select_option(size)
        button(page,"Back").tap()
        button(page,"Back").tap()
        page.locator("#confirm").tap()
        expect(page.locator("#dialogue")).to_be_visible()
        if size!="standard":
            capture(page,f"{size}-mobile-dialogue")
        button(page,"Close").tap()
        for name in ("Party","Journal","Bestiary","Save","Load"):
            button(page,"Menu").tap()
            button(page,name).tap()
            expect(page.get_by_role("heading",name=name,exact=True)).to_be_visible()
            button(page,"Back").tap()
            button(page,"Back").tap()

        enter(page,saves["battle"])
        run=page.locator("#touch-movement")
        if run.get_attribute("aria-pressed")=="true":
            run.tap()
        run.tap()
        expect(run).to_have_attribute("aria-pressed","true")
        pad(page,3)
        expect(page.get_by_role("heading",name="Menu",exact=True)).to_be_visible()
        pad(page,3)
        expect(run).to_have_attribute("aria-pressed","true")
        page.locator("#restore-touch").tap()
        if size == "standard":
            page.evaluate("window.padButtons[15]=true")
            expect(page.locator("#commands").get_by_role("button",name="Attack",exact=True)).to_be_focused()
            page.wait_for_timeout(400)
            expect(page.locator("#commands").get_by_role("button",name="Attack",exact=True)).to_be_focused()
            expect(page.get_by_role("dialog",name="Battle log")).to_be_hidden()
            page.evaluate("window.padButtons[15]=false")
        else:
            page.locator('.pad [data-dir="right"]').tap()
        page.locator("#commands").get_by_role("button",name="Abilities",exact=True).tap()
        page.locator('[data-special="sweeping_slash"]').tap()
        expect(page.locator("#fighters [data-marker]")).to_have_count(2)
        expect(page.locator("#fighters [data-target]")).to_have_count(0)
        expect(button(page,"Confirm Sweeping Slash")).to_be_focused()
        if size=="large":
            capture(page,"large-group-targeting")
        if size=="extra-large":
            capture(page,"extra-large-battle")
        button(page,"Confirm Sweeping Slash").tap()
        page.locator("#commands").get_by_role("button",name="Abilities",exact=True).tap()
        page.locator('[data-special="healing_wave"]').tap()
        expect(page.locator("#fighters [data-marker]")).to_have_count(2)
        expect(page.locator("#fighters [data-target]")).to_have_count(0)
        button(page,"Confirm Healing Wave").tap()
        expect(page.locator("#commands h2")).to_have_text("Confirm round")
        expect(button(page,"Resolve round")).to_be_visible()
        page.locator("#battle-settings").tap()
        expect(page.get_by_role("dialog",name="Battle settings")).to_be_visible()
        page.get_by_role("dialog").get_by_label("Color and contrast").select_option("blue-amber")
        page.get_by_role("dialog").get_by_label("Battle Ability Announcements").select_option("quick")
        button(page,"Done").tap()
        page.locator("#battle-fullscreen").tap()
        page.wait_for_function("document.fullscreenElement || document.querySelector('main').classList.contains('viewport-fill')")
        button(page,"Resolve round").tap()
        expect(page.locator("#fighters [data-acting]")).not_to_have_count(0)
        if size=="standard":
            capture(page,"active-combatant")
        log = page.get_by_role("dialog",name="Battle log")
        page.keyboard.press("l")
        expect(log).to_be_hidden()
        expect(page.locator(".production-battle")).not_to_have_attribute("data-phase","playback",timeout=20000)
        page.keyboard.press("l")
        expect(log).to_be_visible()
        page.keyboard.press("Escape")
        page.locator("#battle-fullscreen").tap()
        page.wait_for_function("!document.fullscreenElement && !document.querySelector('main').classList.contains('viewport-fill')")
    assert not errors,errors
    page.close()
    print("568 × 320 touch and gamepad emulation passed across all text sizes, including group targeting, battle settings, log and fullscreen")


def tools_and_guard(browser,saves):
    page=browser.new_page(viewport=dict(width=1100,height=650),reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda error:errors.append(str(error)))
    enter(page,saves["guard"])
    ordinary=page.evaluate("(key)=>localStorage.getItem(key)", KEY)
    expect(page.locator("#prompt")).to_have_text("Treasure chest")
    page.keyboard.press("Enter")
    expect(page.locator("#commands").get_by_role("button",name="Flee",exact=False)).to_have_attribute("aria-disabled","true")
    expect(page.locator("#fighters .hero-scene-hp")).to_have_count(2)
    page.goto(BASE+"/willowbrook/?dev=1")
    button(page,"Playtest tools").click()
    page.get_by_label("Party level").fill("5")
    button(page,"Go to Middle Woodland").click()
    expect(page.locator("#location")).to_have_text("Middle Woodland")
    assert page.evaluate("(key)=>localStorage.getItem(key)", KEY)==ordinary
    button(page,"Menu").click()
    button(page,"Party").click()
    expect(page.get_by_text("Party level 5",exact=True)).to_be_visible()
    expect(page.locator(".party-meter progress")).to_have_count(5)
    capture(page,"party-progression")
    assert not errors,errors
    page.close()
    print("Guarded chest starts no-flee battle; in-scene HP and isolated developer travel/level verified")


if __name__=="__main__":
    saves=fixtures()
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(**({"executable_path":os.environ["CHROMIUM"]} if "CHROMIUM" in os.environ else {}))
        usability_exploration(browser,saves)
        narrow_landscape(browser,saves)
        tools_and_guard(browser,saves)
        browser.close()
