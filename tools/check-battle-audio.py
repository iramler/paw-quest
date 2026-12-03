"""Chromium smoke checks for the battle audio UI and actual media nodes.

Run npm run dev first. Set CHROMIUM to use an existing browser executable.
"""
import os
from playwright.sync_api import expect, sync_playwright

ROOT = os.environ.get("PAW_URL", "http://127.0.0.1:8080/")
URL = ROOT + "battle-visual/"
OBSERVE = """(() => {
  const telemetry=window.audioSmoke={music:[],buffers:[],tones:0,buttons:[]};
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(when,offset,...args){
    telemetry.buffers.push({loop:this.loop,start:this.loopStart,end:this.loopEnd,offset:offset??0,rate:this.playbackRate.value});
    return start.call(this,when,offset??0,...args);
  };
  const tone=OscillatorNode.prototype.start;
  OscillatorNode.prototype.start=function(...args){telemetry.tones++;return tone.apply(this,args);};
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
    telemetry.music.push({url:this.src,rate:this.playbackRate,loop:this.loop});
    return play.call(this);
  };
  navigator.getGamepads=()=>[{connected:true,index:0,mapping:'standard',
    axes:[0,0],buttons:Array.from({length:16},(_,i)=>({pressed:!!telemetry.buttons[i]}))}];
})()"""


def gamepad(page, button):
    page.evaluate("(i)=>audioSmoke.buttons[i]=true", button)
    page.wait_for_timeout(70)
    page.evaluate("(i)=>audioSmoke.buttons[i]=false", button)
    page.wait_for_timeout(70)


def choose(page, value):
    page.locator("#audio-sample").select_option(value)
    page.locator("#audio-play").click()


def desktop(browser):
    context=browser.new_context(viewport={"width":1180,"height":664})
    page=context.new_page()
    errors=[]
    requests=[]
    page.add_init_script(OBSERVE)
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.on("request",lambda request:requests.append(request.url))
    page.goto(URL+"?preview=audio")
    expect(page.locator("#audio-settings")).to_be_visible()
    assert not any("/reference/battle/" in r or "/audio/battle/" in r or "workshop.html" in r for r in requests)
    expect(page.locator("#music-level")).to_have_text("50%")
    expect(page.locator("#effects-level")).to_have_text("70%")
    page.locator("#audio-musicVolume").focus()
    gamepad(page,15)
    expect(page.locator("#music-level")).to_have_text("55%")
    page.keyboard.press("ArrowRight")
    expect(page.locator("#music-level")).to_have_text("60%")
    page.reload()
    expect(page.locator("#music-level")).to_have_text("60%")

    # Exploration reads the exact value written in battle via the same origin.
    exploration=context.new_page()
    exploration.goto(ROOT+"willowbrook/")
    exploration.get_by_role("button",name="New Game",exact=True).click()
    for _ in range(6):
        if not exploration.get_by_role("button",name="Continue dialogue").is_visible():
            break
        exploration.get_by_role("button",name="Continue dialogue").click()
    exploration.keyboard.press("Tab")
    exploration.get_by_role("button",name="Settings",exact=True).click(timeout=5000)
    expect(exploration.get_by_label("Music volume",exact=True)).to_have_value("60")
    exploration.close()

    page.locator("#audio-musicMuted").check()
    assert page.locator("#audio-effectsMuted").is_checked() is False
    choose(page,"event:critical")
    page.wait_for_function("audioSmoke.tones>0")
    assert not any("/audio/battle/" in r for r in requests)
    page.locator("#audio-musicMuted").uncheck()
    expect(page.locator("#music-level")).to_have_text("60%")
    page.locator("#audio-effectsMuted").check()
    choose(page,"victory-level")
    page.wait_for_function("audioSmoke.buffers.some(x=>x.loop&&x.start>1.9&&x.end>17&&x.rate===1)")
    page.wait_for_function("audioSmoke.music.some(x=>x.url.endsWith('/rising_paws.mp3')&&!x.loop&&x.rate===1)",timeout=10000)
    page.wait_for_function("audioSmoke.buffers.some(x=>x.loop&&x.offset>0&&x.rate===1)",timeout=12000)
    assert sum(m["url"].endswith("/rising_paws.mp3") for m in page.evaluate("audioSmoke.music"))==1
    page.locator("#audio-stop").click()
    choose(page,"defeat-exploration")
    page.wait_for_function("audioSmoke.music.some(x=>x.url.endsWith('/a_moment_to_rest.mp3')&&!x.loop&&x.rate===1)")
    page.wait_for_function("audioSmoke.music.filter(x=>x.url.endsWith('/forest_beneath_the_canopy.mp3')).length>=2",timeout=14000)
    page.locator("#audio-defaults").click()
    expect(page.locator("#music-level")).to_have_text("50%")
    expect(page.locator("#effects-level")).to_have_text("70%")
    assert not page.locator("#audio-effectsMuted").is_checked()
    assert not errors,errors
    print("Desktop settings, exploration sharing, controller/key increments, channel independence, loop/resume and defeat return passed.")


def mobile(browser):
    page=browser.new_page(viewport={"width":568,"height":320},is_mobile=True,has_touch=True,device_scale_factor=2)
    errors=[]
    page.add_init_script(OBSERVE)
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto(URL+"?preview=animation")
    page.locator("#demo-who").select_option("duo")
    page.locator("#demo-count").select_option("5")
    page.locator("#demo-group").select_option("full")
    page.locator("#demo-play").tap()
    page.locator("#settings").tap()
    page.locator("#open-audio").tap()
    expect(page.locator("#audio-settings")).to_be_visible()
    page.wait_for_timeout(4500)
    page.locator("#audio-settings [data-close]").tap()
    expect(page.locator("#narration")).not_to_contain_text("Complete")
    page.locator("[data-speed='3']").tap()
    expect(page.locator("#narration")).to_contain_text("Complete",timeout=6000)
    assert page.evaluate("audioSmoke.buffers.length")>5
    assert all(m["rate"]==1 for m in page.evaluate("audioSmoke.music"))
    expect(page.locator(".hero-panel")).to_have_count(5)
    assert not errors,errors
    print("Landscape touchscreen, paused animation audio, max formation and live speed passed.")


def played_results(browser):
    page=browser.new_page(viewport={"width":1180,"height":664})
    page.add_init_script(OBSERVE)
    page.goto(URL)
    page.locator("[data-speed='3']").click()
    for _ in range(3):
        for _ in range(2):
            wait=page.get_by_role("button",name="Wait",exact=True)
            if wait.is_visible():
                wait.click()
            else:
                page.get_by_role("button",name="Attack",exact=True).click()
                page.locator("[data-target^=enemy_]").first.click()
        page.get_by_role("button",name="Resolve round").click()
        expect(page.get_by_role("button",name="Attack",exact=True).or_(
            page.get_by_role("button",name="Restart encounter",exact=True))).to_be_visible(timeout=10000)
    expect(page.locator("#commands h2")).to_have_text("Victory")
    page.wait_for_function("audioSmoke.buffers.some(x=>x.loop&&x.start>1.9&&x.rate===1)")
    page.locator("#settings").click()
    page.locator("#preset").select_option("gaunt")
    page.get_by_role("button",name="Start / restart encounter").click()
    for _ in range(2):
        page.get_by_role("button",name="Attack",exact=True).click()
        page.locator("[data-target=enemy_1]").click()
    page.get_by_role("button",name="Resolve round").click()
    expect(page.locator("#commands h2")).to_have_text("The party fell",timeout=10000)
    page.wait_for_function("audioSmoke.music.some(x=>x.url.endsWith('/a_moment_to_rest.mp3'))")
    page.get_by_role("button",name="Return to checkpoint music").click()
    page.wait_for_function("audioSmoke.music.some(x=>x.url.endsWith('/cave_secrets_of_the_deep.mp3'))")
    print("Played encounters trigger Victory and Defeat, with return to cave checkpoint music.")


def unavailable(browser):
    page=browser.new_page()
    page.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined;")
    page.route("**/*.mp3",lambda route:route.abort())
    page.goto(URL)
    page.get_by_role("button",name="Attack",exact=True).click()
    page.locator("[data-target=enemy_0]").click()
    page.get_by_role("button",name="Defend",exact=True).click()
    page.get_by_role("button",name="Resolve round").click()
    page.locator("[data-speed='3']").click()
    expect(page.locator("#narration")).to_contain_text("Round 2",timeout=8000)
    assert page.request.get(URL+"audio-references/").ok
    assert page.request.get(ROOT+"assets/audio/battle/paws_of_triumph.mp3").ok
    print("Unavailable Web Audio and missing audio requests do not block a round; reference and asset paths resolve.")


with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
    desktop(browser)
    mobile(browser)
    played_results(browser)
    unavailable(browser)
