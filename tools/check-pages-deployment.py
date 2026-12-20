"""Smoke-test a staged Pages artifact served under /paw-quest/ with Chromium."""
import json
import os
from pathlib import Path
import runpy
import traceback

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("PAW_QUEST_URL", "http://127.0.0.1:8080/paw-quest").rstrip("/")
SUPPORT = runpy.run_path(str(Path(__file__).with_name("check-woodland-phase1.py")))
button, drain, fixture, monitor, set_source, storage = (
    SUPPORT[name] for name in ("btn", "drain", "fixture", "monitor", "set_source", "storage")
)
ROOT = Path(__file__).resolve().parents[1]
PROMOTED = json.loads((ROOT / ".github/pages-releases.json").read_text()).get("productionInterface") == "v2"
CLASSIC = "paw-quest.chapter1.save."
OFFICIAL = "paw-quest.v2.public.save." if PROMOTED else CLASSIC
PREVIEW = "paw-quest.chapter1.dev.save."
ORIGINAL = "paw-quest.save."
SETTINGS = "paw-quest.v2.public.settings" if PROMOTED else "paw-quest.settings"


def title(page, path="/"):
    page.goto(BASE + path)
    expect(button(page, "New Game")).to_be_visible(timeout=25000)


def set_records(page, records):
    page.evaluate("(records) => { for(const [key, raw] of Object.entries(records)) localStorage.setItem(key, raw); }",
                  records)


def read_records(page, keys):
    return page.evaluate("keys => Object.fromEntries(keys.map(key=>[key,localStorage.getItem(key)]))", list(keys))


def save_to(page, slot):
    page.locator("#menu").click()
    button(page, "Save").click()
    page.locator(f'[data-save-slot="{slot}"]').click()
    button(page, "Save").click()


def routes_and_saves(browser):
    page = browser.new_page(viewport={"width": 1180, "height": 720})
    errors = []
    monitor(page, errors)
    title(page)
    assert page.url == BASE + "/"
    expect(page.get_by_role("heading", name="Paw Quest")).to_be_visible()
    expect(button(page, "Playtest tools")).to_have_count(0)
    manifest_url = page.locator('link[rel="manifest"]').evaluate("link => link.href")
    assert manifest_url == BASE + "/manifest.webmanifest"
    manifest_response = page.request.get(manifest_url)
    assert manifest_response.ok
    manifest = manifest_response.json()
    assert manifest["name"] == manifest["short_name"] == "Paw Quest"
    assert manifest["display"] == "browser"
    icon_urls = page.locator('link[rel="apple-touch-icon"], link[rel="icon"]').evaluate_all(
        "links => links.map(link => link.href)")
    for icon in manifest["icons"]:
        icon_urls.append(BASE + "/" + icon["src"])
    assert len(icon_urls) == 6
    for url in icon_urls:
        assert url.startswith(BASE + "/icons/"), url
        response = page.request.get(url)
        assert response.ok and response.body(), url
        assert response.body().startswith(b"\x89PNG\r\n\x1a\n" if url.endswith(".png") else b"\x00\x00\x01\x00"), url
    button(page, "New Game").click()
    expect(page.locator("#dialogue")).to_be_visible()
    assert len(drain(page)) > 1

    historical = (ROOT / "tests/fixtures/before-pr114-northern-crossroads.json").read_text()
    if PROMOTED:
        page.close()
        page = browser.new_page(viewport={"width": 1180, "height": 720})
        monitor(page, errors)
        title(page, "/classic/")
        expect(page.locator("[data-public-release]")).to_have_count(0)
    else:
        title(page)
    original = fixture(page, ORIGINAL + "auto", "original")
    records = {CLASSIC + str(slot): historical for slot in ("auto", 1, 2, 3)}
    records[ORIGINAL + "auto"] = original
    set_records(page, records)
    if PROMOTED:
        private = {"paw-quest.v2.save.2": historical}
        set_records(page, private)
        records.update(private)
    title(page, "/chapter1/index.html?campaign=book#title")
    assert page.url == BASE + "/?campaign=book#title"
    expect(button(page, "Continue")).to_be_visible()
    if PROMOTED:
        expect(page.locator("[data-public-release]")).to_have_count(1)
        records.update({OFFICIAL + str(slot): historical for slot in ("auto", 1, 2, 3)})
        assert read_records(page, records) == records
        page.evaluate("key=>localStorage.removeItem(key)", OFFICIAL + "3")
        page.reload()
        assert read_records(page, [OFFICIAL + "3"])[OFFICIAL + "3"] is None
        set_records(page, {OFFICIAL + "3": historical})
    page.reload()
    assert read_records(page, records) == records
    button(page, "Load").click()
    page.locator('[data-save-slot="1"]').click()
    with page.expect_download() as export:
        button(page, "Export").click()
    exported = export.value.path().read_text()
    assert json.loads(exported) == json.loads(historical)
    button(page, "Load").click()
    expect(page.locator("#location")).to_contain_text("Gathering Grounds")
    title(page)
    button(page, "Load").click()
    set_source(page, exported)
    expect(page.locator("#notice")).to_contain_text("Save imported")
    expect(page.locator("#location")).to_contain_text("Gathering Grounds")
    assert read_records(page, records) == records

    if PROMOTED:
        title(page, "/classic/")
        button(page, "Continue").click()
        expect(page.locator("#location")).to_contain_text("Gathering Grounds")
        save_to(page, 2)
        assert read_records(page, [OFFICIAL + "2"])[OFFICIAL + "2"] == historical
        # Classic saved independently; capture its new record for subsequent checks.
        records[CLASSIC + "2"] = read_records(page, [CLASSIC + "2"])[CLASSIC + "2"]
    title(page, "/willowbrook/")
    expect(button(page, "Continue")).to_be_visible()
    assert read_records(page, records) == records
    title(page, "/chapter1/?dev=1#tools")
    assert page.url == BASE + "/preview/?dev=1#tools"
    expect(button(page, "Continue")).to_have_count(0)
    button(page, "Playtest tools").click()
    button(page, "Go to Ranger Encampment").click()
    expect(page.locator("#location")).to_have_text("Ranger Encampment")
    save_to(page, 2)
    preview = storage(page, PREVIEW + "2")
    assert preview["development"] is True and preview["game"]["mapId"] == "ranger_encampment"
    page.reload()
    assert storage(page, PREVIEW + "2") == preview
    title(page)
    button(page, "Load").click()
    set_source(page, json.dumps(preview))
    expect(page.locator("#notice")).to_contain_text("belongs to Playtest tools")
    assert read_records(page, records) == records

    about = page.goto(BASE + "/about/")
    assert about.ok
    expect(page.get_by_role("heading", name="Behind the Game")).to_be_visible()
    journal = page.get_by_role("link", name="development journal", exact=True)
    assert journal.evaluate("link=>link.href") == BASE + "/development-journal.html"
    journal.click()
    assert page.url == BASE + "/development-journal.html"
    for route in ("/behind-the-game.html", "/project.html", "/battle-visual/", "/sandbox/",
                  "/exploration/", "/willowbrook-visual/"):
        assert page.goto(BASE + route).ok, route
    assert not errors, errors
    page.close()
    print("Routes, legacy refresh, three historic slots and autosave, JSON round trip, preview tools and save isolation")


def navigation_and_battle(browser):
    page = browser.new_page(viewport={"width": 1180, "height": 720})
    errors = []
    monitor(page, errors)
    page.add_init_script("""window.effects = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function(...args) {
        window.effects++;
        return start.apply(this, args);
      };
      performance.setResourceTimingBufferSize(1000);""")
    title(page)
    key = OFFICIAL + "auto"
    set_records(page, {SETTINGS: json.dumps({"encounterIntroduction": "classic", "enemyAnnouncements": "quick"})})
    fixture(page, key, "entrance", ["woodland_entrance", 46, 13, "right"])
    page.reload()
    button(page, "Continue").click()
    page.keyboard.press("ArrowRight")
    expect(page.locator("#location")).to_have_text("Ranger Encampment")
    assert storage(page, key)["game"]["mapId"] == "ranger_encampment"

    title(page)
    fixture(page, key, "cave-gaunt", ["gaunts_cave", 18, 11, "up"])
    page.reload()
    button(page, "Continue").click()
    page.keyboard.press("ArrowUp")
    try:
        # The scripted approach plus 6.2s cutaway advances on rendered frames.
        # Allow for the larger responsive backing canvas on a loaded CI runner.
        expect(page.locator("#line")).to_have_text("A faint wibble echoes across the chamber.", timeout=45000 if PROMOTED else 15000)
    except Exception:
        print("Gaunt diagnostic:", errors, page.evaluate("""()=>({
          location:document.querySelector('#location').textContent,
          menu:document.querySelector('#menu').hidden,
          dialogue:document.querySelector('#dialogue').hidden,
          visibility:document.visibilityState,view:document.querySelector('#world').fieldView
        })"""))
        raise
    expect(page.locator("#location")).to_have_text("Gaunt’s Cave · Gaunt’s Chamber")

    title(page)
    historical = json.loads((ROOT / "tests/fixtures/before-pr114-northern-crossroads.json").read_text())
    historical["game"].update(x=14, y=9, facing="right")
    historical["game"]["encounter"].update(steps=0, threshold=1, seed=42000)
    set_records(page, {key: json.dumps(historical)})
    page.reload()
    button(page, "Continue").click()
    page.keyboard.press("ArrowRight")
    expect(button(page, "Attack")).to_be_focused()
    page.wait_for_function("""() => performance.getEntriesByType('resource')
      .some(entry=>entry.name.endsWith('/battle_forest_arranged.mp3'))""")
    page.wait_for_function("()=>window.effects>0")
    page.keyboard.press("Enter")
    expect(page.locator('#fighters [data-target="enemy_0"]').first).to_be_focused()
    page.locator("#battle-settings").click()
    button(page, "Suspend & Quit").click()
    page.get_by_role("dialog", name="Suspend & Quit?").get_by_role("button", name="Suspend & Quit").click()
    expect(button(page, "Resume Adventure")).to_be_visible()
    if PROMOTED:
        title(page, "/classic/")
        expect(button(page, "Resume Adventure")).to_have_count(0)
    title(page, "/preview/?dev=0")
    expect(button(page, "Playtest tools")).to_be_visible()
    expect(button(page, "Resume Adventure")).to_have_count(0)
    title(page, "/willowbrook/")
    expect(button(page, "Resume Adventure")).to_have_count(0)
    title(page, "/chapter1/")
    button(page, "Resume Adventure").click()
    expect(page.locator('#fighters [data-target="enemy_0"]').first).to_be_focused()
    assert not errors, errors
    page.close()
    print("Keyboard navigation, autosave, Gaunt cinematic trigger, combat music and cue, IndexedDB suspension across routes")


def mobile(browser):
    page = browser.new_page(viewport={"width": 667, "height": 375}, is_mobile=True, has_touch=True)
    errors = []
    monitor(page, errors)
    page.add_init_script("""window.padButtons=[];window.pointerEvidence=[];
      for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture','resize']){
        addEventListener(type,e=>{const c=document.querySelector('#world');
          window.pointerEvidence.push({type,pointer:e.pointerType,x:e.clientX,y:e.clientY,
            target:e.target?.id,time:e.timeStamp,view:c?.fieldView,route:c?.dataset.navigation});},true);
      }
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:17},(_,i)=>({pressed:!!window.padButtons[i]}))}];""")
    title(page)
    fixture(page, OFFICIAL + "auto", "entrance", ["woodland_entrance", 46, 13, "right"])
    page.reload()
    button(page, "Continue").tap()
    if PROMOTED:
        expect(page.locator(".touch-left")).to_have_count(0)
        expect(page.locator("#menu")).to_be_visible()
        expect(page.locator("#panel")).to_be_hidden()
        page.set_viewport_size({"width": 390, "height": 844})
        page.wait_for_function("""() => {
          const c=document.querySelector('#world'), v=c.fieldView;
          return v && c.fieldMap==='woodland_entrance' && v.x<=47.5 && v.x+v.width>47.5
            && document.documentElement.dataset.orientation==='portrait'
            && Math.abs(c.width/c.height-c.clientWidth/c.clientHeight)<.02
            && Math.abs(v.width/v.height-c.width/c.height)<.02;
        }""")
        page.evaluate("()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))")
        x,y=page.locator("#world").evaluate("""c=>{
          const r=c.getBoundingClientRect(),v=c.fieldView;
          return [r.left+(47.5-v.x)/v.width*r.width,r.top+(13.5-v.y)/v.height*r.height];
        }""")
        geometry=page.locator("#world").evaluate("""c=>({left:c.getBoundingClientRect().left,
          right:c.getBoundingClientRect().right,width:innerWidth,screen:document.documentElement.clientWidth,
          scrollWidth:document.documentElement.scrollWidth})""")
        assert geometry["left"]>=-1 and geometry["right"]<=geometry["width"]+1, geometry
        hit=page.evaluate("([x,y])=>document.elementFromPoint(x,y)?.id", [x,y])
        assert hit=="world", (hit,x,y)
        page.touchscreen.tap(x,y)
        try:
            expect(page.locator("#location")).to_have_text("Ranger Encampment",timeout=15000)
        except Exception:
            print("Touch diagnostic:", errors, page.evaluate("()=>window.pointerEvidence.slice(-12)"))
            raise
        page.set_viewport_size({"width": 667, "height": 375})
        expect(page.locator("#menu")).to_be_visible()
    else:
        expect(page.locator(".touch-left")).to_be_visible()
        assert page.evaluate("""() => {
      const [left, world, right] = ['.touch-left', '#screen', '.touch-right']
        .map(selector=>document.querySelector(selector).getBoundingClientRect());
      return left.right<=world.left+.5 && world.right<=right.left+.5 && document.documentElement.scrollWidth===innerWidth;
    }""")
        page.locator('[data-dir="right"]').tap()
        expect(page.locator("#location")).to_have_text("Ranger Encampment")
    page.evaluate("padButtons[14]=true")
    expect(page.locator("#location")).to_have_text("Woodland Entrance")
    page.evaluate("padButtons[14]=false")
    assert not errors, errors
    page.close()
    print("Emulated landscape touch layout and movement, simulated controller movement")


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM"), args=["--no-sandbox"])
        failures = []
        for check in (routes_and_saves, navigation_and_battle, mobile):
            try:
                check(browser)
            except Exception:
                traceback.print_exc()
                failures.append(check.__name__)
        browser.close()
        if failures:
            raise SystemExit("Failed browser checks: " + ", ".join(failures))
