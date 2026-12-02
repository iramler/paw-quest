"""Optional Chromium smoke tests. With npm run dev running, install Python
Playwright and Chromium separately, then run this file from the repo root.
Set CHROMIUM to use an existing executable. Pass --capture to refresh images.
"""
import os
from pathlib import Path
import sys
from io import BytesIO

from playwright.sync_api import expect, sync_playwright

URL = "http://127.0.0.1:8080/battle-visual/"
SCREENS = Path("battle-visual/screenshots")


def preset(page, value):
    page.locator("#settings").click()
    page.locator("#preset").select_option(value)
    page.get_by_role("button", name="Start / restart encounter").click()


def appearance(page, mode, style):
    page.locator("#settings").click()
    page.locator("#mode").select_option(mode)
    page.locator("#style").select_option(style)
    page.get_by_role("button", name="Done").click()
    page.evaluate("""async () => {
      const url = getComputedStyle(document.querySelector('#battlefield')).backgroundImage.slice(5,-2);
      const image = new Image();
      image.src = url;
      await image.decode();
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    }""")


def center_and_formation(page, party, enemies):
    expect(page.locator(".hero-panel")).to_have_count(party)
    expect(page.locator(".enemy-name")).to_have_count(enemies)
    arena = page.locator("#battlefield").bounding_box()
    command = page.locator("#commands").bounding_box()
    assert abs(arena["width"]/2 - (command["x"]+command["width"]/2)) < 2
    assert abs(arena["height"]/2 - (command["y"]+command["height"]/2)) < 2
    stage = page.locator("#stage").bounding_box()
    for name in page.locator(".enemy-name, .enemy-meter").all():
        frame = name.bounding_box()
        assert frame["x"] >= stage["x"] and frame["x"]+frame["width"] <= stage["width"]*.35+stage["x"]
        assert frame["y"]+frame["height"] < arena["height"]


def capture(page, name):
    if "--capture" in sys.argv:
        from PIL import Image
        data = page.screenshot(animations="disabled")
        Image.open(BytesIO(data)).convert("RGB").save(SCREENS/(name+".webp"), quality=85)


def gamepad(page, button):
    page.evaluate("(i) => window.padButtons[i] = true", button)
    page.wait_for_timeout(85)
    page.evaluate("(i) => window.padButtons[i] = false", button)
    page.wait_for_timeout(85)


def desktop(browser):
    page = browser.new_page(viewport={"width": 1180, "height": 664}, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script("""(() => {
      localStorage.setItem('paw-quest.save.auto','keep my autosave');
      localStorage.setItem('paw-quest.settings','keep my settings');
      window.padButtons = [];
      navigator.getGamepads = () => [{ index:0, connected:true, mapping:'standard',
        buttons: Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]})), axes:[0,0] }];
    })()""")
    page.goto(URL)
    expect(page.get_by_role("button", name="Attack", exact=True)).to_be_focused()
    expect(page.locator("#game")).to_have_attribute("data-mode", "d")
    expect(page.locator("#game")).to_have_attribute("data-style", "d")
    for encounter, party, enemies in [("woodland", 2, 3), ("gaunt", 2, 2), ("stress", 5, 6)]:
        preset(page, encounter)
        center_and_formation(page, party, enemies)
        for style in ("c", "d"):
            appearance(page, style, style)
            capture(page, encounter+"-"+style)
        if encounter == "gaunt":
            expect(page.get_by_role("button", name="Flee Scripted encounter")).to_be_disabled()
            expect(page.get_by_text("Protect Angel", exact=False)).to_have_count(0)
            boxes = [page.locator("[data-fighter=enemy_"+str(i)+"] .enemy-name").bounding_box() for i in range(2)]
            assert boxes[0]["x"]+boxes[0]["width"] < boxes[1]["x"]
    preset(page, "woodland")
    page.get_by_role("button", name="Attack", exact=True).click()
    expect(page.locator("[data-target=enemy_0]")).to_be_focused()
    gamepad(page, 15)
    expect(page.locator("[data-target=enemy_1]")).to_be_focused()
    gamepad(page, 1)
    expect(page.get_by_role("button", name="Attack", exact=True)).to_be_focused()
    assert page.evaluate("getComputedStyle(document.activeElement).outlineStyle") != "none"
    gamepad(page, 0)
    gamepad(page, 0)
    expect(page.locator("#commands h2")).to_have_text("Halo")
    page.keyboard.press("z")
    page.keyboard.press("z")
    expect(page.locator("#commands h2")).to_have_text("Confirm round")
    survivors = page.locator("[data-fighter=enemy_1]").bounding_box()
    appearance(page, "c", "d")
    expect(page.locator("#commands h2")).to_have_text("Confirm round")
    expect(page.locator("#game")).to_have_attribute("data-mode", "c")
    expect(page.locator("#game")).to_have_attribute("data-style", "d")
    appearance(page, "d", "c")
    expect(page.locator("#game")).to_have_attribute("data-mode", "d")
    expect(page.locator("#game")).to_have_attribute("data-style", "c")
    page.get_by_role("button", name="Resolve round").click()
    expect(page.locator("[data-fighter=enemy_0]")).to_be_visible()
    page.locator("#log").click()
    expect(page.get_by_text("Completed rounds will appear here.")).to_be_visible()
    page.wait_for_timeout(750)
    assert page.locator("[data-fighter=enemy_0]").is_visible()
    page.keyboard.press("Escape")
    page.locator("[data-speed='3']").click()
    expect(page.locator("[data-fighter=enemy_0]")).to_be_hidden()
    assert page.locator("[data-fighter=enemy_1]").bounding_box() == survivors
    expect(page.locator("#narration")).to_contain_text("Round 2")
    page.locator("#log").click()
    expect(page.get_by_role("heading", name="Round 1")).to_be_visible()
    page.keyboard.press("Escape")
    gamepad(page, 9)
    expect(page.locator("#comparison")).to_be_visible()
    page.locator("#preset").focus()
    gamepad(page, 14)
    expect(page.locator("#preset")).to_have_value("custom")
    page.locator("#count").select_option("1")
    page.get_by_role("button", name="Start / restart encounter").click()
    center_and_formation(page, 1, 1)
    for key, value in [("paw-quest.save.auto","keep my autosave"),("paw-quest.settings","keep my settings")]:
        assert page.evaluate("(key) => localStorage.getItem(key)", key) == value
    page.reload()
    expect(page.locator("[data-speed='3']")).to_have_attribute("aria-pressed", "true")
    assert not errors, errors
    print("Desktop Chromium: presets, six style captures, mixed style state, formations, keyboard, simulated gamepad, pause, impacts, and save isolation passed.")


def mobile(browser):
    page=browser.new_page(viewport={"width":568,"height":320}, is_mobile=True, has_touch=True,
                          device_scale_factor=2, reduced_motion="reduce")
    page.goto(URL)
    preset(page, "stress")
    center_and_formation(page, 5, 6)
    capture(page, "stress-d-mobile")
    page.locator("#fullscreen").tap()
    expect(page.locator("#fullscreen")).to_have_attribute("aria-pressed", "true")
    page.locator("#fullscreen").tap()
    expect(page.locator("#fullscreen")).to_have_attribute("aria-pressed", "false")
    page.get_by_role("button", name="Attack", exact=True).tap()
    page.locator("[data-target=enemy_0]").tap()
    expect(page.locator("#commands h2")).to_have_text("Halo")
    page.get_by_role("button", name="Special", exact=True).tap()
    page.get_by_role("button", name="Heal 3 MP", exact=False).tap()
    page.locator(".hero-panel[data-target=lyra]").tap()
    for _ in range(3):
        page.get_by_role("button", name="Defend", exact=True).tap()
    page.get_by_role("button", name="Resolve round").tap()
    page.locator("[data-speed='3']").tap()
    expect(page.locator("#narration")).to_contain_text("Round 2")
    assert page.evaluate("document.documentElement.scrollWidth") == 568
    print("Touch-emulated Chromium at 568 × 320: five-member HUD, six positions, targeting, fullscreen and round confirmation passed.")


with sync_playwright() as playwright:
    browser=playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    desktop(browser)
    mobile(browser)
