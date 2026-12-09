"""Exercise the production suspension UI and real IndexedDB transactions in Chromium."""
import io
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
from tempfile import TemporaryDirectory

from playwright.sync_api import expect, sync_playwright

production = runpy.run_path(str(Path(__file__).with_name("check-production-battles.py")))
BASE = production["BASE"]
fixture = production["fixture"]
pad = production["pad"]
capture_dir = os.environ.get("PAW_QUEST_CAPTURE")
KEY = "paw-quest.save.battle-continuation"
RESUME = "Resume Adventure"
SUSPEND = "Suspend & Quit"


def capture(page, name):
    if not capture_dir:
        return
    from PIL import Image
    out = Path(capture_dir)
    out.mkdir(parents=True, exist_ok=True)
    with Image.open(io.BytesIO(page.screenshot(scale="css"))) as image:
        image.save(out / (name + ".webp"), quality=83)


def button(page, name):
    return page.get_by_role("button", name=name, exact=True)


def record(page, value=None):
    return page.evaluate("""async ([key, replacement]) => {
      const {createBattleContinuationStore} = await import('/src/ui/battle-continuation-store.js');
      const store = createBattleContinuationStore(()=>indexedDB,key);
      const raw=await store.read();
      if(replacement!==null)await store.save(replacement,raw);
      return raw ?? null;
    }""", [KEY, value])


def suspend_dialog(page):
    page.locator("#battle-settings").click()
    button(page, SUSPEND).click()
    confirm = page.get_by_role("dialog", name="Suspend & Quit?")
    expect(confirm.get_by_role("button", name=SUSPEND)).to_be_enabled()
    return confirm


def title(page):
    page.goto(BASE + "/willowbrook/")
    expect(page.get_by_role("heading", name="Paw Quest")).to_be_visible()


def seed(page, kind, overrides=None):
    saved = fixture(kind)
    saved["game"]["playtime"] = dict(totalMs=52000, completedChapters={"1": 45000})
    settings = dict(battleSpeed=3, enemyAnnouncements="quick", encounterIntroduction="classic",
                    musicMuted=True, effectsMuted=True)
    settings.update(overrides or {})
    page.add_init_script(f"""
      localStorage.setItem('paw-quest.settings',{json.dumps(json.dumps(settings))});
      if(!localStorage.getItem('paw-quest.save.auto')){{
        localStorage.setItem('paw-quest.save.auto',{json.dumps(json.dumps(saved))});
      }}
    """)



def monitor(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    return errors


def desktop(chromium, options):
    with TemporaryDirectory(prefix="paw-quest-profile-") as profile:
        settings = dict(**options, viewport=dict(width=1180, height=720), reduced_motion="reduce")
        context = chromium.launch_persistent_context(profile, **settings)
        page = context.pages[0]
        errors = monitor(page)
        seed(page, "woodland")
        title(page)
        button(page, "Continue").click()
        page.keyboard.press("Tab")
        button(page, "Save").click()
        button(page, "Save to Slot 1").click()
        for _ in range(2):
            page.keyboard.press("Escape")
        ordinary = page.evaluate("""() => Object.fromEntries(Object.keys(localStorage)
            .filter(key=>key.startsWith('paw-quest.save.')).map(key=>[key,localStorage.getItem(key)]))""")
        assert set(ordinary) == {"paw-quest.save.auto", "paw-quest.save.1"}
        page.keyboard.press("ArrowRight")
        expect(button(page, "Attack")).to_be_focused()
        page.keyboard.press("Enter")
        page.keyboard.press("Enter")
        expect(page.locator("#commands h2")).to_have_text("Halo")
        page.keyboard.press("Enter")
        target = page.locator('#fighters [data-target="enemy_0"]').first
        expect(target).to_be_focused()
        dialog = suspend_dialog(page)
        expect(button(page, "Keep Battling")).to_be_focused()
        page.keyboard.press("Enter")
        expect(target).to_be_focused()
        assert record(page) is None

        # Synchronous quota failure while creating the record leaves the same
        # target and queued command available.
        page.evaluate("""() => {
          const put=IDBObjectStore.prototype.put;
          IDBObjectStore.prototype.put=function(...args){
            if(window.rejectBattlePut)throw new DOMException('test quota','QuotaExceededError');
            return put.apply(this,args);
          };
          window.rejectBattlePut=true;
        }""")
        dialog = suspend_dialog(page)
        dialog.get_by_role("button", name=SUSPEND).click()
        expect(dialog.get_by_role("status")).to_contain_text("couldn’t be saved")
        assert record(page) is None
        button(page, "Keep Battling").click()
        expect(target).to_be_focused()
        page.evaluate("window.rejectBattlePut=false")
        dialog = suspend_dialog(page)
        capture(page, "desktop-confirmation")
        context.set_offline(True)
        page.keyboard.press("Tab")
        expect(dialog.get_by_role("button", name=SUSPEND)).to_be_focused()
        page.keyboard.press("Enter")
        expect(button(page, RESUME)).to_be_visible()
        context.set_offline(False)
        captured = record(page)
        snapshot = json.loads(json.loads(captured)["payload"])
        assert snapshot["selection"]["actions"] == [{"actor": "lyra", "skill": "attack", "target": "enemy_0"}]
        assert snapshot["marked"] == "enemy_0"
        assert snapshot["game"]["playtime"]["completedChapters"] == {"1": 45000}
        assert snapshot["game"]["playtime"]["totalMs"] > 52000
        assert page.evaluate("(records)=>Object.keys(records).every(k=>localStorage.getItem(k)===records[k])", ordinary)

        # Starting a different game and loading an old slot leave this record alone.
        button(page, "New Game").click()
        button(page, "Start New Game").click()
        expect(page.locator("#dialogue")).to_be_visible()
        assert record(page) == captured
        title(page)
        button(page, "Load").click()
        button(page, "Load Slot 1").click()
        assert record(page) == captured
        page.keyboard.press("ArrowRight")
        dialog = suspend_dialog(page)
        expect(dialog).to_contain_text("replace the battle you already have waiting")
        button(page, "Keep Battling").click()
        assert record(page) == captured
        assert not errors, errors
        context.close()

        # Relaunch a fresh Chromium process using the same profile.
        context = chromium.launch_persistent_context(profile, **settings)
        page = context.pages[0]
        errors = monitor(page)
        target = page.locator('#fighters [data-target="enemy_0"]').first
        title(page)
        expect(button(page, RESUME)).to_be_visible()
        capture(page, "title-after-browser-restart")
        assert record(page) == captured

        # Abort after the battle DOM has mounted, at the deletion request.
        page.evaluate("""() => {
          const remove=IDBObjectStore.prototype.delete;
          IDBObjectStore.prototype.delete=function(...args){
            if(window.abortBattleResume){
              window.wasMounted=document.querySelector('.production-battle').inert &&
                document.querySelector('.production-battle').dataset.phase==='target';
              this.transaction.abort();
              return;
            }
            return remove.apply(this,args);
          };
          window.abortBattleResume=true;
        }""")
        button(page, RESUME).click()
        expect(page.locator("#notice")).to_contain_text("Couldn’t resume")
        expect(button(page, RESUME)).to_be_visible()
        assert page.evaluate("window.wasMounted")
        assert record(page) == captured
        stale = context.new_page()
        title(stale)
        expect(button(stale, RESUME)).to_be_visible()
        page.bring_to_front()
        page.evaluate("window.abortBattleResume=false")
        context.set_offline(True)
        button(page, RESUME).click()
        expect(target).to_be_focused()
        assert record(page) is None
        capture(page, "desktop-restored-target")
        context.set_offline(False)
        stale.bring_to_front()
        button(stale, RESUME).click()
        expect(stale.locator("#notice")).to_contain_text("Couldn’t resume")
        expect(button(stale, RESUME)).to_have_count(0)
        stale.close()
        page.bring_to_front()
        page.keyboard.press("Enter")
        expect(page.locator("#commands h2")).to_have_text("Confirm round")
        expect(page.locator("#commands")).to_contain_text("Lyra · Attack")
        expect(page.locator("#commands")).to_contain_text("Halo · Attack")

        # A new suspension is allowed. An ordinary encounter can then end via flee.
        suspend_dialog(page).get_by_role("button", name=SUSPEND).click()
        expect(button(page, RESUME)).to_be_visible()
        next_record = json.loads(json.loads(record(page))["payload"])
        assert next_record["selection"]["phase"] == "review"
        assert next_record["game"]["playtime"]["totalMs"] >= snapshot["game"]["playtime"]["totalMs"]
        button(page, RESUME).click()
        expect(button(page, "Resolve round")).to_be_focused()
        page.keyboard.press("Escape")
        page.locator("#commands").get_by_role("button",name=re.compile("^Flee")).click()
        button(page, "Attempt escape").click()
        results = page.get_by_role("region", name="Battle results")
        expect(results).to_contain_text("Escaped")
        button(results, "Continue").click()
        assert record(page) is None
        escaped = page.evaluate("JSON.parse(localStorage.getItem('paw-quest.save.auto')).game")
        assert escaped["bestiary"][0]["seen"] == 1 and escaped["bestiary"][0]["defeated"] == 0
        assert escaped["checkpoint"] == snapshot["game"]["checkpoint"]
        title(page)
        expect(button(page, RESUME)).to_have_count(0)
        record(page, '{"format":"paw-quest-battle-continuation","version":900}')
        title(page)
        expect(page.locator("#panel")).to_contain_text("This suspended battle can’t be opened")
        expect(button(page, RESUME)).to_have_count(0)
        expect(button(page, "Continue")).to_be_visible()
        record(page, "broken JSON")
        title(page)
        expect(page.locator("#panel")).to_contain_text("This suspended battle can’t be opened")
        assert not errors, errors
        context.close()
    print("Desktop: keyboard, pointer, offline writes/resume, real browser restart, aborted handoff, stale tab, repeat suspension, flee, bad records, and independent saves")


def mobile(browser):
    page = browser.new_page(viewport=dict(width=568, height=320), is_mobile=True, has_touch=True,
                            device_scale_factor=2, reduced_motion="reduce")
    errors = monitor(page)
    seed(page, "woodland", dict(textSize="extra-large", palette="high-contrast"))
    title(page)
    button(page, "Continue").tap()
    page.locator('.pad [data-dir="right"]').tap()
    expect(button(page, "Attack")).to_be_focused()
    page.locator('[data-action="menu"]').tap()
    button(page, SUSPEND).tap()
    expect(button(page, SUSPEND)).to_be_enabled()
    expect(button(page, SUSPEND)).to_be_in_viewport(ratio=1)
    expect(button(page, "Keep Battling")).to_be_in_viewport(ratio=1)
    capture(page, "mobile-high-contrast-confirmation")
    page.locator("#cancel").tap()
    expect(button(page, "Attack")).to_be_focused()
    assert record(page) is None
    page.locator('[data-action="menu"]').tap()
    button(page, SUSPEND).tap()
    button(page, SUSPEND).tap()
    expect(button(page, RESUME)).to_be_focused()
    page.locator("#confirm").tap()
    expect(button(page, "Attack")).to_be_focused()
    assert record(page) is None
    button(page, "Attack").tap()
    page.locator('#fighters [data-target="enemy_0"]').first.tap()
    expect(page.locator("#commands h2")).to_have_text("Halo")
    assert not errors, errors
    page.close()
    print("Landscape touch: Extra Large, High Contrast, safe cancel, suspend, resume and battle input at 568 × 320")


def controller_and_boss(browser):
    page = browser.new_page(viewport=dict(width=667, height=375), reduced_motion="reduce")
    errors = monitor(page)
    seed(page, "captivity")
    page.add_init_script("""
      window.padButtons=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]}))}];
    """)
    title(page)
    button(page, "Continue").click()
    page.keyboard.press("Enter")
    production["drain_visible_dialogue"](page)
    page.locator("#dialogue-choices button").first.click()
    expect(button(page, "Attack")).to_be_focused()
    pad(page, 9)
    expect(page.get_by_role("dialog", name="Battle settings")).to_be_visible()
    pad(page, 13)
    expect(button(page, SUSPEND)).to_be_focused()
    pad(page, 0)
    expect(button(page, "Keep Battling")).to_be_focused()
    pad(page, 15)
    expect(button(page, SUSPEND)).to_be_focused()
    pad(page, 0)
    expect(button(page, RESUME)).to_be_focused()
    pad(page, 0)
    expect(button(page, "Attack")).to_be_focused()
    assert record(page) is None
    capture(page, "gaunt-restored-controller")
    for _ in range(3):
        if page.get_by_role("region", name="Battle results").is_visible():
            break
        production["round_actions"](page, [
            dict(actor="lyra", skill="attack", target="enemy_1"),
            dict(actor="halo", skill="holy_light", target="enemy_1"),
        ])
        expect(page.locator("#battle-settings")).to_be_disabled()
        page.wait_for_function("""() => document.querySelector('#commands h2') ||
          !document.querySelector('.battle-results').hidden""")
    result = page.get_by_role("region", name="Battle results")
    expect(result).to_contain_text("The party fell")
    button(result, "Continue").click()
    production["drain_visible_dialogue"](page)
    recovered = page.evaluate("JSON.parse(localStorage.getItem('paw-quest.save.auto')).game")
    assert recovered["mapId"] == "cave_recovery"
    assert recovered["recoverySeen"] == ["halo"]
    assert record(page) is None
    assert not errors, errors
    page.close()
    print("Controller and Gaunt: Menu, D-pad, A, captive battle, locked resolution, defeat and durable checkpoint")


def continuous_victory(browser):
    route = json.loads(subprocess.check_output(["node","tools/production-playtest-route.mjs","42002"], text=True))
    resumed = set()

    def checkpoint(page, step, boundary, fought):
        if boundary == "opening":
            reason = "first encounter" if fought == 0 else "Gaunt opening" if step["bossStory"] else None
        else:
            awakening = page.locator("#commands").get_by_role("button", name="Combo", exact=True).is_visible()
            log = page.evaluate("""() => window.audioRequests.some(url=>url.endsWith('/gaunt_wings_of_dread_frantic.mp3'))""")
            reason = "Awakening choice" if awakening else "Gaunt frantic phase" if log else "Gaunt first settled round"
        if not reason or reason in resumed:
            return
        resumed.add(reason)
        suspend_dialog(page).get_by_role("button", name=SUSPEND).click()
        expect(button(page, RESUME)).to_be_visible()
        button(page, RESUME).click()
        expect(page.locator(".production-battle")).to_be_visible()
        assert record(page) is None

    production["continuous"](browser, route, battle_checkpoint=checkpoint)
    assert resumed == {"first encounter","Gaunt opening","Gaunt first settled round","Gaunt frantic phase","Awakening choice"}, resumed
    print("Seed 42002: five suspension handoffs, scripted Gaunt victory, one rescue, and matching final party XP/resources")


if __name__ == "__main__":
    launch = {"args": ["--no-sandbox"]}
    if "CHROMIUM" in os.environ:
        launch["executable_path"] = os.environ["CHROMIUM"]
    with sync_playwright() as playwright:
        continuous = bool(os.environ.get("PAW_QUEST_SUSPEND_CONTINUOUS"))
        if not continuous:
            desktop(playwright.chromium, launch)
        browser = playwright.chromium.launch(**launch)
        if continuous:
            continuous_victory(browser)
        else:
            mobile(browser)
            controller_and_boss(browser)
        browser.close()
