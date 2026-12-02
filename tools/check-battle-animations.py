"""Chromium animation checks. Run alongside npm run dev.
Set CHROMIUM for an existing browser. --capture uses Pillow to save evidence.
"""
from io import BytesIO
import os
from pathlib import Path
import sys

from playwright.sync_api import expect, sync_playwright

BASE = "http://127.0.0.1:8080/battle-visual/"
CAPTURES = Path("battle-visual/screenshots/animation")


def snapshot(page, name):
    if "--capture" in sys.argv:
        from PIL import Image
        CAPTURES.mkdir(parents=True, exist_ok=True)
        Image.open(BytesIO(page.screenshot(animations="disabled"))).convert("RGB").save(
            CAPTURES/(name+".webp"), quality=83)


def configure(page, who, skill, party=2, group="mixed", recipients="injured"):
    if not page.locator("#animation").is_visible():
        page.locator("#demo-setup").click()
    page.locator("#demo-who").select_option(who)
    page.locator("#demo-skill").select_option(skill)
    page.locator("#demo-count").select_option(str(party))
    page.locator("#demo-group").select_option(group)
    page.locator("#demo-condition").select_option(recipients)


def sample(page, delay):
    page.locator("#demo-replay").click()
    page.clock.run_for(delay)
    page.locator("#demo-pause").click()


def play(page):
    page.get_by_role("button", name="Play animation", exact=True).click()
    expect(page.locator("#demo-controls")).to_be_visible()


def standard_pad(page, button):
    page.evaluate("(i)=>window.demoPad[i]=true", button)
    page.clock.run_for(70)
    page.evaluate("(i)=>window.demoPad[i]=false", button)
    page.clock.run_for(70)


def desktop(browser):
    page = browser.new_page(viewport={"width":1180, "height":664})
    page.add_init_script("""(() => {
      window.demoPad=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',
        buttons:Array.from({length:16},(_,i)=>({pressed:!!window.demoPad[i]})),axes:[0,0]}];
      if(!sessionStorage.getItem('set')){
        localStorage.setItem('paw-quest.save.auto','keep original');
        sessionStorage.setItem('set','1');
      }
    })()""")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.clock.install()
    page.goto(BASE+"?preview=animation")
    expect(page.locator("#animation")).to_be_visible()
    configure(page,"lyra","power_slash",2,"mixed")
    page.locator("#demo-finish").check()
    play(page)
    sample(page,970)
    expect(page.locator("[data-fighter=enemy_0]")).to_be_hidden()
    snapshot(page,"power-slash-impact")
    page.clock.run_for(900)
    expect(page.locator("#narration")).to_contain_text("Paused")
    page.locator("#demo-pause").focus()
    standard_pad(page,0)
    page.locator("[data-speed='3']").click()
    page.clock.run_for(800)
    expect(page.locator("#narration")).to_contain_text("Complete")
    page.locator("[data-speed='1']").click()

    configure(page,"duo","radiant_blade",5,"full")
    page.locator("#demo-finish").uncheck()
    play(page)
    sample(page,700)
    snapshot(page,"radiant-outer")
    configure(page,"duo","radiant_blade",5,"full")
    page.locator("#demo-halo").select_option("inner")
    play(page)
    sample(page,700)
    snapshot(page,"radiant-inner")
    sample(page,3190)
    snapshot(page,"radiant-restoration")

    configure(page,"halo","miracle",5,"full","ko")
    play(page)
    sample(page,2100)
    expect(page.locator(".hero-panel[data-ko]")).to_have_count(1)
    snapshot(page,"miracle-before-revival")
    page.clock.run_for(500)
    expect(page.locator(".hero-panel[data-ko]")).to_have_count(1)
    page.locator("#demo-pause").focus()
    page.keyboard.press("z")
    page.clock.run_for(290)
    expect(page.locator(".hero-panel[data-ko]")).to_have_count(0)
    page.locator("#demo-pause").click()
    snapshot(page,"miracle-after-revival")
    page.locator("#demo-loop").click()
    expect(page.locator("#demo-loop")).to_have_attribute("aria-pressed","true")
    page.locator("#demo-exit").click()
    expect(page.locator("#commands h2")).to_have_text("Lyra")
    assert page.evaluate("localStorage.getItem('paw-quest.save.auto')")=="keep original"
    assert not errors,errors
    print("Desktop choreographies, KO transitions, speed, pause, simulated gamepad, keyboard and preview isolation passed.")


def touch(browser):
    page=browser.new_page(viewport={"width":568,"height":320},is_mobile=True,has_touch=True,device_scale_factor=2)
    page.clock.install()
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto(BASE)
    # Enter with a real queued action so Exit can verify queue preservation.
    page.get_by_role("button",name="Attack",exact=True).tap()
    page.locator("[data-target=enemy_0]").tap()
    page.locator("#settings").tap()
    page.locator("#open-demo").tap()
    configure(page,"lyra","blade_storm",5,"full")
    page.locator("#demo-play").tap()
    page.clock.run_for(3590)
    page.locator("#demo-pause").tap()
    snapshot(page,"blade-storm-mobile")
    expect(page.locator(".hero-panel")).to_have_count(5)
    expect(page.locator(".enemy-name")).to_have_count(6)
    page.locator("#demo-exit").tap()
    expect(page.locator("#commands h2")).to_have_text("Halo")
    page.get_by_role("button",name="Defend",exact=True).tap()
    expect(page.get_by_role("button",name="Lyra · Attack",exact=False)).to_be_visible()
    assert not errors,errors
    print("Landscape touch preview, six-enemy layout and return to the original queue passed.")


def references(browser):
    page=browser.new_page()
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.goto(BASE+"animation-references/")
    names=["lyra_complete_moveset_v4","halo_offensive_mockup","restorative_mockup","radiant_blade_mockup"]
    for name in names:
        href=name+".html"
        assert page.locator(f'a[href="./{href}"]').count()==1
        response=page.goto(BASE+"animation-references/"+href)
        assert response.status==200
        expect(page.locator("canvas")).to_be_visible()
        page.wait_for_function("""() => {
          const c = document.querySelector('canvas');
          return c.getContext('2d').getImageData(20,50,1,1).data[3] === 255;
        }""")
        page.go_back()
    assert not errors,errors
    print("Reference index and the four original prototypes loaded and rendered.")


def missing_optional_art(browser):
    page=browser.new_page()
    errors=[]
    page.on("pageerror",lambda error: errors.append(str(error)))
    page.route("**/power_slash_*.png",lambda route:route.abort())
    page.clock.install()
    page.goto(BASE+"?preview=animation")
    configure(page,"lyra","power_slash")
    play(page)
    page.clock.run_for(2150)
    expect(page.locator("#narration")).to_contain_text("Complete")
    assert not errors,errors
    print("Missing optional Power Slash sprites used the existing sheet fallback.")


with sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    desktop(browser)
    touch(browser)
    references(browser)
    missing_optional_art(browser)
