"""Run focused production-browser tests with the local development server."""
import os
from playwright.sync_api import expect, sync_playwright
from pathlib import Path
from runpy import run_path

shared = run_path(str(Path(__file__).with_name("check-production-battles.py")))
begin, capture, fixture, pad, quick_click, round_actions, action, commands = (
    shared[key] for key in ("begin", "capture", "fixture", "pad", "quick_click", "round_actions", "action", "commands")
)
ART = """(() => {
    window.wibble = {};
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function(image, ...args) {
        if (args.length === 8 && image.src?.includes('/assets/angel/')) {
            if (image.src.endsWith('/battle.png')){
              const place=this.canvas.id==='world'?'cave':'fight';
              window.wibble[place]=args[1]/128;
              if (place==='fight' && window.wibble.history?.at(-1)!==window.wibble.fight)
                window.wibble.history?.push(window.wibble.fight);
            }
            else if (this.canvas.id==='world') window.wibble.cave='follower';
        }
        if (this.canvas.id==='world' && args.length===8 && image.src?.includes('/lyra/overworld/'))
            window.lyraXY = [args[4], args[5]];
        return draw.call(this,image,...args);
    };
})()"""
PAD = """window.padButtons=[];
navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
 buttons:Array.from({length:16},(_,i)=>({pressed:!!window.padButtons[i]}))}];"""


def watch(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(response.url)
            if response.status >= 400 and "/assets/" in response.url else None)
    return errors


def layout(page):
    page.wait_for_function("""() => {
       const [left,screen,right]=['.touch-left','#screen','.touch-right']
           .map(query=>document.querySelector(query).getBoundingClientRect());
       return left.width>0 && left.right<=screen.left+.5 && screen.right<=right.left+.5;
    }""")
    viewport = page.locator("#screen").bounding_box()
    left = page.locator(".touch-left").bounding_box()
    right = page.locator(".touch-right").bounding_box()
    assert left["x"] + left["width"] <= viewport["x"] + .5
    assert viewport["x"] + viewport["width"] <= right["x"] + .5
    assert abs(viewport["width"] / viewport["height"] - 16 / 9) < .02
    assert page.evaluate("document.documentElement.scrollWidth===innerWidth")
    return viewport["width"]


def finger(page, selector, id):
    box = page.locator(selector).bounding_box()
    return dict(x=box["x"] + box["width"] / 2, y=box["y"] + box["height"] / 2, id=id)


def touch_checks(browser):
    page = browser.new_page(viewport={"width": 568, "height": 320}, is_mobile=True, has_touch=True)
    errors = watch(page)
    page.add_init_script(ART)
    page.add_init_script(PAD + "addEventListener('pointerdown', e=>window.touchPointer=e.pointerId, true);")
    save = fixture("woodland")
    save["game"]["encounter"]["threshold"] = 80
    begin(page, 42000, accelerated=False, fixture=save)
    width = layout(page)
    capture(page, "touch-exploration-narrow")
    assert page.evaluate("""() => ['contextmenu','selectstart','dragstart'].every(type=>{
       const event=()=>new Event(type,{bubbles:true,cancelable:true});
       return !document.querySelector('#confirm').dispatchEvent(event()) &&
              document.querySelector('main > header a').dispatchEvent(event());
    })""")
    assert page.evaluate("""() => ['#confirm','.touch-left','#world'].every(selector=>{
        const style=getComputedStyle(document.querySelector(selector));
        return style.userSelect==='none'&&style.touchAction==='none';
    })""")
    page.evaluate("""window.clicks=0;
      document.querySelector('[data-action=menu]').addEventListener('click',()=>clicks++);""")
    page.locator("#touch-movement").tap()
    expect(page.locator("#touch-movement")).to_have_attribute("aria-pressed", "true")
    client = page.context.new_cdp_session(page)
    # One finger holds Right while the other presses A. A blank-facing path must not interrupt Right.
    right = finger(page, '[data-dir="right"]', 1)
    a = finger(page, "#confirm", 2)
    start = page.evaluate("window.lyraXY")
    client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[right]))
    client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[right, a]))
    page.wait_for_timeout(440)
    assert page.locator("[data-held]").count() == 2
    assert page.evaluate("window.lyraXY[0]") > start[0] + 30
    client.send("Input.dispatchTouchEvent", dict(type="touchCancel", touchPoints=[]))
    expect(page.locator("[data-held]")).to_have_count(0)
    page.wait_for_timeout(200)
    stopped = page.evaluate("window.lyraXY")
    page.wait_for_timeout(340)
    assert page.evaluate("window.lyraXY") == stopped
    assert page.evaluate("getSelection().toString()==='' && window.scrollY===0")
    # Release, capture loss and focus loss also retire the exact pointer.
    for ending in ("touchEnd", "capture", "blur"):
        right = finger(page, '[data-dir="right"]', 1)
        client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[right]))
        expect(page.locator('[data-dir="right"]')).to_have_attribute("data-held", "")
        if ending == "capture":
            page.evaluate("""() => {
              const button=document.querySelector('[data-held]');
              if(!button.hasPointerCapture(touchPointer))throw Error('No active capture');
              button.releasePointerCapture(touchPointer);
            }""")
            client.send("Input.dispatchTouchEvent", dict(type="touchMove", touchPoints=[{**right, "x":right["x"] + 2}]))
            # Chromium dispatches the queued lost-capture event at the next pointer event.
        if ending == "blur":
            page.evaluate("dispatchEvent(new Event('blur'))")
            expect(page.locator("[data-held]")).to_have_count(0)
        client.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
        expect(page.locator("[data-held]")).to_have_count(0)
    for _ in range(2):
        page.locator("[data-action=menu]").tap()
        expect(page.get_by_role("button", name="Party", exact=True)).to_be_focused()
        page.locator("#confirm").tap()
        expect(page.get_by_role("heading",name="Party",exact=True)).to_be_visible()
        page.locator("#cancel").tap()
        expect(page.locator("#panel")).to_have_attribute("data-mode", "menu")
        page.locator("#cancel").tap()
        expect(page.locator("#panel")).to_be_hidden()
    assert page.evaluate("clicks<=2")
    pad(page, 14)
    expect(page.locator(".touch-left")).to_be_hidden()
    assert page.locator("#screen").bounding_box()["width"] > width
    page.locator("#restore-touch").tap()
    layout(page)
    page.locator("#fullscreen").tap()
    expect(page.locator("#fullscreen")).to_have_attribute("aria-pressed", "true")
    layout(page)
    page.locator("#fullscreen").tap()
    expect(page.locator("#fullscreen")).to_have_attribute("aria-pressed", "false")
    page.set_viewport_size({"width": 932, "height": 430})
    assert layout(page)>width
    capture(page, "touch-exploration-wide")
    page.set_viewport_size({"width": 430, "height": 932})
    expect(page.locator(".rotate")).to_be_visible()
    expect(page.locator("#screen")).to_be_hidden()
    page.set_viewport_size({"width": 568, "height": 320})
    layout(page)
    page.evaluate("""() => { const saved=JSON.parse(localStorage.getItem('paw-quest.save.auto'));
       saved.game.encounter.threshold=1;
       localStorage.setItem('paw-quest.save.auto',JSON.stringify(saved)); }""")
    page.reload()
    page.get_by_role("button",name="Continue",exact=True).tap()
    right = finger(page, '[data-dir="right"]', 1)
    a = finger(page, "#confirm", 2)
    # Holding A across the scene change must not advance into targeting.
    client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[a]))
    client.send("Input.dispatchTouchEvent", dict(type="touchStart", touchPoints=[a,right]))
    expect(commands(page).get_by_role("button",name="Attack",exact=True)).to_be_focused()
    client.send("Input.dispatchTouchEvent", dict(type="touchEnd", touchPoints=[]))
    expect(commands(page).get_by_role("button",name="Attack",exact=True)).to_be_focused()
    layout(page)
    capture(page, "touch-combat")
    page.locator("#confirm").tap()
    expect(page.locator('#fighters [data-target="enemy_0"]')).to_be_focused()
    page.locator("#cancel").tap()
    expect(commands(page).get_by_role("button",name="Attack",exact=True)).to_be_focused()
    page.locator("[data-action=menu]").tap()
    settings=page.get_by_role("dialog",name="Battle settings")
    expect(settings).to_be_visible()
    page.locator('[data-dir="down"]').tap()
    assert settings.evaluate("(dialog)=>dialog.contains(document.activeElement)")
    page.locator("#cancel").tap()
    expect(settings).to_be_hidden()
    assert not errors, errors
    page.close()
    print("Touch layout, gestures, simultaneous pointers, cleanup, menu, battle target, controller restore and fullscreen passed.")


def choose_moves(lyra, halo):
    def choice(actor, skill):
        return dict(actor=actor, skill=skill, **({"target": "enemy_0"} if skill not in ("defend", "healing_wave") else {}))
    return [choice("lyra",lyra),choice("halo",halo)]


def boss_checks(browser):
    page = browser.new_page(viewport={"width": 844,"height": 390}, is_mobile=True, has_touch=True)
    errors = watch(page)
    page.add_init_script(ART)
    begin(page, 42000, speed=3, accelerated=False, fixture=fixture("captivity"))
    page.wait_for_function("wibble.cave===4")
    capture(page,"angel-captive-exploration")
    page.locator("#confirm").tap()
    expect(page.locator("#dialogue")).to_be_visible()
    layout(page)
    capture(page,"touch-dialogue")
    while not page.locator("#dialogue-choices").is_visible():
        page.locator("#confirm").tap()
    page.locator("#confirm").tap()
    expect(commands(page).get_by_role("button",name="Attack",exact=True)).to_be_visible()
    page.wait_for_function("wibble.fight===4")
    capture(page,"angel-captive-hurt")
    page.evaluate("wibble.history=[]")
    plan = [("power_slash","attack"),("power_slash","attack"),("power_slash","healing_wave"),
            ("power_slash","attack"),("power_slash","attack"),("defend","attack"),
            ("attack","attack"),("power_slash","healing_wave"),("power_slash","healing_wave")]
    script = page.locator(".scripted-battle-dialogue")
    for i, (lyra, halo) in enumerate(plan):
        round_actions(page, choose_moves(lyra, halo))
        if i==2:
            expect(script).to_be_visible()
        while True:
            page.wait_for_function("document.querySelector('#commands h2') || !document.querySelector('.scripted-battle-dialogue').hidden")
            if not script.is_visible():
                break
            page.locator("#confirm").tap()
            if i==2 and not script.is_visible():
                page.wait_for_function("wibble.fight===2")
                capture(page,"angel-forced-cast")
        if i==2:
            assert page.evaluate("wibble.history.includes(2)&&wibble.fight===4")
        if i==5:
            assert page.evaluate("wibble.history.includes(2)&&wibble.fight===5")
            capture(page,"angel-exhausted-conscious")
    action(page,"Combo")
    action(page,"Radiant Blade")
    result=page.get_by_role("region",name="Battle results")
    while not result.is_visible():
        page.wait_for_function("!document.querySelector('.scripted-battle-dialogue').hidden || !document.querySelector('.battle-results').hidden")
        if script.is_visible():
            page.locator("#confirm").tap()
    skip=result.get_by_role("button",name="Skip to summary")
    skip.or_(result.get_by_role("button",name="Continue",exact=True)).first.wait_for(state="visible")
    if skip.is_visible():
        quick_click(skip)
    quick_click(result.get_by_role("button",name="Continue",exact=True))
    shared["drain_visible_dialogue"](page)
    page.wait_for_function("wibble.cave==='follower'")
    capture(page,"angel-rescued-follower")
    saved=page.evaluate("JSON.parse(localStorage.getItem('paw-quest.save.auto'))")
    assert saved["game"]["party"][2]["id"]=="angel" and saved["game"]["party"][2]["mp"]==0
    assert not errors, errors
    page.close()
    stage=saved
    lower=fixture("woodland")["game"]
    stage["game"].update({key:lower[key] for key in ("mapId","x","y","facing","encounter")})
    stage["game"]["followers"]=[{"id":actor["id"],"x":2,"y":13}
                               for actor in stage["game"]["followers"]]
    for refill in (False, True):
        stage["game"]["party"][2]["mp"]=9 if refill else 0
        stage["game"]["party"][0]["hp"]=18
        page=browser.new_page(viewport={"width": 844,"height": 390},is_mobile=True,has_touch=True)
        errors=watch(page)
        page.add_init_script(ART)
        begin(page,42000,fixture=stage,accelerated=False)
        page.locator('[data-dir="right"]').tap()
        expect(commands(page).get_by_role("button",name="Attack",exact=True)).to_be_visible()
        page.wait_for_function("wibble.fight===0")
        expect(page.locator("#party")).to_have_attribute("data-count","3")
        capture(page,"angel-playable-idle" if not refill else "angel-party-combat")
        if refill:
            round_actions(page,[dict(actor="lyra",skill="defend"),dict(actor="halo",skill="defend"),
                                dict(actor="angel",skill="halo_heal",target="lyra")])
            page.wait_for_function("wibble.fight===2")
            capture(page,"angel-playable-heal")
        assert not errors, errors
        page.close()
    print("Captivity, exhaustion, rescue, zero-MP playable idle and playable Heal passed.")


if __name__=="__main__":
    with sync_playwright() as playwright:
        opts={"args":["--no-sandbox"]}
        if "CHROMIUM" in os.environ:
            opts["executable_path"]=os.environ["CHROMIUM"]
        with playwright.chromium.launch(**opts) as browser:
            touch_checks(browser)
            boss_checks(browser)
