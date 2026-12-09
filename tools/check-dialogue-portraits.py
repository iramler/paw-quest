"""Check rendered Chapter 1 dialogue and save representative production screenshots."""
import json
import os
import re
import subprocess
from pathlib import Path
from runpy import run_path

from playwright.sync_api import expect, sync_playwright

shared = run_path(str(Path(__file__).with_name("check-production-battles.py")))
begin, continuous, pad, capture = (shared[name] for name in ("begin", "continuous", "pad", "capture"))
pad_script = """window.padButtons=[];
navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
 buttons:Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]}))}];"""


def inspect(page, section, text, actor, expression=None, *, narration=False):
    box = page.locator(section)
    expect(box.locator("p").first).to_have_text(text)
    expect(box.locator("p em").first).to_have_count(int(narration))
    slot = box.locator(".dialogue-portrait")
    if actor is None:
        expect(slot).to_be_hidden()
    else:
        expect(slot).to_have_attribute("data-character", actor)
        expect(slot.locator("img")).to_have_attribute("src", re.compile(f"/{actor}/{expression}[.]png$"))
        assert slot.locator("img").evaluate("(img) => img.complete && img.naturalWidth > 0")
        assert slot.bounding_box()["x"] < box.locator(".dialogue-copy").bounding_box()["x"]
    assert box.evaluate("""box => {
      const {left, right, bottom, top}=box.getBoundingClientRect();
      const screen=box.closest('#screen').getBoundingClientRect();
      return left>=screen.left && right<=screen.right && bottom<=screen.bottom && top>=screen.top
        && box.scrollWidth<=box.clientWidth+1
        && [...box.querySelectorAll('button:not([hidden])')].every(button=>{
          if(!button.getClientRects().length || button.closest('#dialogue-choices'))return true;
          const b=button.getBoundingClientRect();
          return b.x>=left && b.right<=right && b.y>=top && b.bottom<=bottom;
        });
    }""")
    return box


def field_screenshot(page, name, match, actor=None, expression=None, *, narration=False):
    text = page.locator("#line").inner_text()
    assert match in text, text
    inspect(page, "#dialogue", text, actor, expression, narration=narration)
    capture(page, name)


def elder_reminder_save():
    output = subprocess.check_output(["node", "--input-type=module", "-e", """
      import {serializeSave} from './src/engine/willowbrook.js';
      import {data,departedParty} from './tools/simulate-trail.mjs';
      const state=departedParty(42000,'normal');
      Object.assign(state,{mapId:'elder',x:6,y:3,facing:'up'});
      console.log(serializeSave(state));
    """], text=True)
    return json.loads(output)


def mobile(browser):
    for width, height in [(667, 375), (568, 320)]:
        page = browser.new_page(viewport={"width":width,"height":height}, is_mobile=True,
                                has_touch=True, device_scale_factor=2, reduced_motion="reduce")
        page.add_init_script(pad_script)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.on("response", lambda response: errors.append(response.url)
                if response.status >= 400 and "/assets/dialogue/" in response.url else None)
        begin(page, 42000, accelerated=False, fixture=elder_reminder_save())
        page.locator("#confirm").tap()
        expect(page.get_by_role("button",name="Remind me about adventuring.")).to_be_focused()
        if width==667:
            field_screenshot(page, "landscape-choices", "Would you like an adventuring reminder?",
                             "elder", "neutral")
        page.evaluate("""() => {
          const key='paw-quest.settings';
          localStorage.setItem(key, JSON.stringify({...JSON.parse(localStorage.getItem(key)),
            textSize:'extra-large',palette:'high-contrast'}));
          dispatchEvent(new StorageEvent('storage',{key}));
        }""")
        expect(page.locator("html")).to_have_attribute("data-text-size", "extra-large")
        expect(page.get_by_role("button",name="Remind me about adventuring.")).to_be_focused()
        if width==568:
            field_screenshot(page, "small-landscape-choices", "Would you like an adventuring reminder?",
                             "elder", "neutral")
            page.locator('.touch-left [data-dir="down"]').tap()
            expect(page.get_by_role("button",name="Just saying hello!")).to_be_focused()
            page.locator('.touch-left [data-dir="up"]').tap()
            expect(page.get_by_role("button",name="Remind me about adventuring.")).to_be_focused()
        pad(page, 0)
        expect(page.locator("#line")).to_contain_text("Are you sure")
        page.locator("#restore-touch").tap()
        page.locator("#dialogue-choices").get_by_role("button", name="Yes", exact=True).tap()
        inspect(page, "#dialogue",
            "You can train by battling monsters in the woods. Knocking them out earns experience. "
            "Once you've gained enough experience, you'll reach a new level.", "elder", "neutral")
        if width==568:
            capture(page, "small-landscape-long-line")
            copy = page.locator("#dialogue .dialogue-copy")
            assert copy.evaluate("(copy) => copy.scrollHeight > copy.clientHeight")
            next_button = page.locator("#next").bounding_box()
            page.locator('.touch-left [data-dir="down"]').tap()
            assert copy.evaluate("(copy) => copy.scrollTop > 0")
            assert page.locator("#next").bounding_box() == next_button
        page.locator("#next").tap()
        expect(page.locator("#line")).to_have_text("And I'll get stronger?")
        expect(page.locator("#portrait img")).to_have_attribute("src", re.compile(r"/lyra/confused\.png$"))
        page.get_by_role("button", name="Close", exact=True).tap()
        expect(page.locator("#dialogue")).to_be_hidden()
        assert not errors, errors
        print(f"{width} × {height} landscape: Extra Large text, contrast, touch, controller, and choice focus")
        page.close()


def desktop(browser):
    # A normal rendered New Game route with scoped checkpoints for the art.
    checkpoints = {
      "Lyra wakes, climbs out of bed and stretches.":("portrait-free-narration",None,None,True),
      "Ah, Lyra! Just the young adventurer I was hoping to see.":("whiskerpaw","elder","warm_proud",False),
      "Oh, Lyra! Perhaps you can help me.":("portrait-free-minor-npc",None,None,False),
      "Wibble!":("halo","halo","happy",False),
      "I'll make you proud, Buck!":("lyra-and-buck","lyra","determined",False),
      "You already have, Lyra.":("buck","buck","proud_approving",False),
      "It hurts! Please… a little more light.":("corrupted-gaunt","gaunt_corrupted","pained",False),
      "What happened? Everything feels like a terrible dream.":("purified-gaunt","gaunt_purified","confused",False),
      "I'm sorry I frightened you. You're free to go.":("gaunt-apology","gaunt_purified","remorseful",False),
      "Angel gives a little wibble and nestles beside Halo.":("rescued-angel","angel","happy",True),
      "Lyra! You're home!":("mom","mother","delighted",False),
      "And welcome home to you too, Hilo!":("dad","father","playful",False),
      "Halo, Dad.":("lyra-with-parents","lyra","annoyed",False),
    }

    def observe(page, section, text):
        if text not in checkpoints:
            return
        if text=="Wibble!" and page.locator("#speaker").inner_text()!="Halo":
            return
        name,actor,expression,narration = checkpoints.pop(text)
        inspect(page, section, text, actor, expression, narration=narration)
        capture(page,name)

    route = json.loads(subprocess.check_output(["node","tools/production-playtest-route.mjs","42002"], text=True))
    continuous(browser, route, observe)
    assert not checkpoints, checkpoints


if __name__ == "__main__":
    opts = {"args":["--no-sandbox","--disable-dev-shm-usage"]}
    if "CHROMIUM" in os.environ:
        opts["executable_path"] = os.environ["CHROMIUM"]
    with sync_playwright() as runner:
        browser = runner.chromium.launch(**opts)
        mobile(browser)
        desktop(browser)
        browser.close()
