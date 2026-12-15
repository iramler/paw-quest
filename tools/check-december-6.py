"""Focused production regressions. Run with a local server and Playwright Chromium."""
import json
import os
import runpy
import subprocess
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

shared = runpy.run_path(str(Path(__file__).with_name("check-production-battles.py")))
BASE, capture, pad = shared["BASE"], shared["capture"], shared["pad"]
battle = "#battlefield"
key = "paw-quest.save.auto"


def fixtures():
    return json.loads(subprocess.check_output(["node", "--input-type=module", "-e", """
      import {departedParty,data} from './tools/simulate-trail.mjs';
      import {deriveStats,cumulativeXp} from './src/engine/calculations.js';
      import {walkVillage,serializeSave} from './src/engine/willowbrook.js';
      import {recordTravel,beginEncounter} from './src/engine/woodland.js';
      import {resolvePartyRound} from './src/engine/party-battle.js';
      const party=departedParty(42000,'normal');
      const roster=party.party.map(hero=>{
        const stats=deriveStats(data.characters[hero.id],6,data.balance,hero.bonuses);
        return {...hero,level:6,xp:cumulativeXp(6,data.balance),stats,hp:stats.hp,mp:stats.mp};
      });
      const at=(mapId,x,y,facing='right',zone='gaunts_cave')=>({...party,mapId,x,y,facing,party:roster,
        followers:[{id:'halo',x,y}],encounter:{zone,steps:0,threshold:1,seed:42000}});
      let shell;
      for(let seed=1;seed<1000;seed++){
        const prior=at('cave_deep',1,9);prior.encounter.seed=seed;
        const travel=recordTravel(prior,walkVillage(prior,'right'),data);
        if(!travel.encounter.enemies.includes('iron_beetle'))continue;
        const started=beginEncounter(travel.state,travel.encounter,data), events=[];
        resolvePartyRound(started.battle,roster.map(hero=>({actor:hero.id,skill:'defend'})),data,started.rng,events);
        if(events.some(event=>event.skill==='harden_shell')){shell=prior;break;}
      }
      if(!shell)throw Error('No Shell fixture');
      const spring=at('cave_recovery',7,8,'up');
      spring.party=roster.map(hero=>({...hero,hp:hero.hp-15,mp:hero.mp-4}));
      const saves=Object.fromEntries(Object.entries({
        shell, spring, foothills:at('foothills',27,9,'right','woodland'),
        arrival:at('cave_recovery',14,6),
        angel:at('gaunt_room',15,8),
        oldChest:{...at('cave_central',20,4),treasures:['cave_treasure'],radiantUnlocked:true,finale:'resident',
          party:roster.map(hero=>hero.id==='lyra'?{...hero,bonuses:{...hero.bonuses,atk:2}}:hero)},
      }).map(([id,state])=>[id,JSON.parse(serializeSave(state))]));
      const {route}=await import('./tools/simulate-trail.mjs');
      const {parseSave}=await import('./src/engine/willowbrook.js');
      const old=parseSave(JSON.stringify(saves.oldChest),data);
      saves.toNorth=route(old,[17,0]);
      saves.toChest=route({mapId:'cave_treasure_room',x:7,y:14},[7,4]);
      console.log(JSON.stringify(saves));
    """], text=True))


def open_save(page, data, mode=None, text="standard"):
    page.add_init_script(f"""
      localStorage.setItem({json.dumps(key)},JSON.stringify({json.dumps(data)}));
      localStorage.setItem('paw-quest.settings',JSON.stringify({json.dumps(dict(
          battleSpeed=3, textSize=text, encounterIntroduction="classic",
          **({"enemyAnnouncements": mode} if mode else {})
      ))}));
      window.audioRequests=[];
      new PerformanceObserver(list=>window.audioRequests.push(...list.getEntries().map(e=>e.name)))
        .observe({{type:'resource',buffered:true}});
      window.fieldSources=0;
      const originalStart=AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start=function(...args){{
        window.fieldSources++;
        return originalStart.apply(this,args);
      }};
      window.padButtons=[];
      navigator.getGamepads=()=>[{{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({{length:16}},(_,i)=>({{pressed:!!window.padButtons[i]}}))}}];
    """)
    page.goto(BASE+"/willowbrook/")
    page.get_by_role("button",name="Continue",exact=True).click()


def messages(page):
    while page.locator("#dialogue").is_visible() and not page.locator("#dialogue-choices").is_visible():
        page.locator("#next").click()


def boss_paths(browser, saves):
    for source in ("arrival","angel"):
        page=browser.new_page(viewport={"width":1080,"height":660})
        errors=[]
        page.on("pageerror",lambda issue:errors.append(str(issue)))
        open_save(page,saves[source])
        if source=="arrival":
            page.keyboard.press("ArrowRight")
            expect(page.locator("#location")).to_have_text("Gaunt’s Chamber")
            page.wait_for_function("window.audioRequests.some(url=>url.endsWith('cave_secrets_of_the_deep_medium.mp3'))")
            page.keyboard.press("ArrowLeft")
            expect(page.locator("#location")).to_contain_text("Quiet Spring")
            page.wait_for_function("window.audioRequests.some(url=>url.endsWith('cave_secrets_of_the_deep.mp3'))")
            page.wait_for_timeout(250)
            page.keyboard.press("ArrowRight")
            expect(page.locator("#location")).to_have_text("Gaunt’s Chamber")
            page.keyboard.down("ArrowRight")
            page.wait_for_timeout(2750)
            page.keyboard.up("ArrowRight")
            expect(page.locator("#prompt")).to_have_text("Confront Gaunt")
            capture(page,"gaunt-gate")
        else:
            expect(page.locator("#prompt")).to_have_text("Reach the captive Wibble")
        page.keyboard.press("Enter")
        messages(page)
        page.get_by_role("button",name="Step forward",exact=True).click()
        expect(page.locator("#fighters .enemy-name")).to_have_text(["Gaunt","Captive slime"])
        assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game.gauntAttempted",key)
        assert not errors,errors
        page.close()
    page=browser.new_page(viewport={"width":1080,"height":660})
    open_save(page,saves["foothills"])
    expect(page.locator("#prompt")).to_have_text("Gaunt’s Cave")
    capture(page,"foothills-cliff")
    page.keyboard.press("Enter")
    expect(page.locator("#location")).to_contain_text("Entrance")
    page.close()


def moved_treasure(browser, saves):
    page=browser.new_page(viewport={"width":1060,"height":650})
    open_save(page,saves["oldChest"])
    for directions in [saves["toNorth"],saves["toChest"]]:
        for direction in directions:
            page.keyboard.press(shared["DIRECTIONS"][direction])
            page.wait_for_timeout(240)
    expect(page.locator("#location")).to_contain_text("Quartz Hollow")
    page.keyboard.press("ArrowRight")
    page.wait_for_timeout(275)
    expect(page.locator("#prompt")).to_have_text("Treasure chest")
    capture(page,"quartz-hollow")
    page.keyboard.press("Enter")
    expect(page.locator("#line")).to_contain_text("The chest is empty.")
    page.close()


def announces(browser, data):
    for mode in ("manual","extended","quick"):
        page=browser.new_page(viewport={"width":568,"height":320},is_mobile=True,has_touch=True)
        open_save(page,data,mode if mode!="manual" else None,text="extra-large" if mode=="manual" else "large")
        page.locator('.pad [data-dir="right"]').tap()
        for _ in range(2):
            page.locator("#commands").get_by_role("button",name="Defend",exact=True).tap()
        card=page.locator(".enemy-announcement")
        card.evaluate("""element=>{
          window.notices=[];
          new MutationObserver(()=>window.notices.push({
            showing:!element.hidden,text:element.textContent,time:performance.now()
          })).observe(element,{attributes:true,attributeFilter:['hidden']});
        }""")
        page.get_by_role("button",name="Resolve round",exact=True).focus()
        page.keyboard.down("Enter")
        if mode=="manual":
            expect(card).to_be_visible()
            expect(card).to_contain_text("Hardened Shell")
            page.keyboard.down("Enter")
            page.wait_for_timeout(300)
            expect(card).to_be_visible()
            capture(page,"manual-announcement")
            page.keyboard.up("Enter")
            pad(page,0)
            expect(card).to_be_hidden()
        else:
            page.keyboard.up("Enter")
            page.wait_for_function("window.notices.some(change=>change.showing)&&window.notices.some(change=>!change.showing)")
            start,end=page.evaluate("window.notices.slice(0,2)")
            assert "Hardened Shell" in start["text"]
            elapsed=end["time"]-start["time"]
            assert elapsed>1650 if mode=="extended" else 100<elapsed<1200
        page.locator("#battle-settings").tap()
        expect(page.get_by_label("Battle Ability Announcements",exact=True)).to_have_value(mode)
        page.get_by_label("Battle Ability Announcements",exact=True).select_option("manual")
        assert page.evaluate("JSON.parse(localStorage.getItem('paw-quest.settings')).enemyAnnouncements")=="manual"
        page.close()


def spring(browser, data):
    page=browser.new_page(viewport={"width":1040,"height":630})
    open_save(page,data)
    page.wait_for_function("window.audioRequests.some(url=>url.endsWith('cave_secrets_of_the_deep.mp3'))")
    page.keyboard.press("Enter")
    expect(page.locator("#dialogue")).to_be_visible()
    prior=page.evaluate("window.fieldSources")
    page.locator("#next").click()
    expect(page.locator("#line")).to_contain_text("restored 15 HP and 4 MP")
    page.wait_for_function("(prior)=>window.fieldSources>prior",arg=prior)
    plays=page.evaluate("window.fieldSources")
    messages(page)
    page.keyboard.press("Enter")
    messages(page)
    assert page.evaluate("window.fieldSources")==plays
    assert page.evaluate("(key)=>JSON.parse(localStorage.getItem(key)).game.springs.cave_spring",key)
    page.close()


if __name__=="__main__":
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox"])
        saves=fixtures()
        boss_paths(browser,saves)
        moved_treasure(browser,saves)
        announces(browser,saves["shell"])
        spring(browser,saves["spring"])
        browser.close()
    print("Level-6 chamber path, Angel fallback, moved treasure save, live music selection, announcement modes and one-shot spring audio passed")
