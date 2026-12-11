"""Exercise both Chapter 1 entry points and woodland interactions in Chromium."""
from pathlib import Path
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("PAW_QUEST_URL", "http://127.0.0.1:8080")
CAPTURE = os.environ.get("PAW_QUEST_CAPTURE")
DEV = "paw-quest.chapter1.dev.save.auto"
NORMAL = "paw-quest.chapter1.save.auto"
ORIGINAL = "paw-quest.save.auto"
SETTINGS = """{musicMuted:true,effectsMuted:true,encounterIntroduction:'classic',battleSpeed:3}"""

def capture(page, name):
    if CAPTURE:
        folder = Path(CAPTURE)
        folder.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=folder / (name + ".png"))

def monitor(page, errors):
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(f"{response.status} {response.url}")
            if response.status >= 400 and "favicon.ico" not in response.url else None)

def btn(page, text):
    return page.get_by_role("button",name=text,exact=True)

def launch(page, path):
    page.goto(BASE+path)
    expect(btn(page,"New Game")).to_be_visible(timeout=25000)

def fixture(page, key, profile, location=None):
    return page.evaluate("""async ({key,profile,location})=>{
      const source=path=>new URL('../src/'+path,window.location.href).href;
      const {dataForEdition}=await import(source('data/game-editions.js'));
      const {woodlandEdition}=await import(source('data/woodland-phase1.js'));
      const {serializeSave}=await import(source('engine/willowbrook.js'));
      const {playtestParty}=await import(source('ui/playtest-tools.js'));
      const {woodlandPlaytestFixture,placeWoodlandPlaytest}=await import(source('ui/woodland-playtest.js'));
      const keys=['characters','balance','skills','enemies','encounters','combos'];
      const data=Object.fromEntries(await Promise.all(keys.map(async name=>[name,
        (await (await fetch(source('data/'+name+'.json'))).json()).records])));
      let game=profile==='original'?playtestParty(data):
        woodlandPlaytestFixture(dataForEdition(data,woodlandEdition),profile);
      if(location)game=placeWoodlandPlaytest(game,location[0],location.slice(1));
      game.encounter={...game.encounter,seed:42,threshold:900};
      const raw=serializeSave(game);
      localStorage.setItem(key,raw);
      return raw;
    }""",dict(key=key,profile=profile,location=location))

def drain(page, touch=False):
    pages=[]
    for _ in range(70):
        if not page.locator("#dialogue").is_visible():
            return pages
        pages.append(page.locator("#line").inner_text())
        control=page.locator("#next")
        if touch:
            control.tap()
        else:
            control.click()
    raise AssertionError("dialogue did not close")

def storage(page,key):
    return page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",key)

def set_source(page,raw):
    page.locator('input[type=file]').set_input_files(
      {'name':'game.json','mimeType':'application/json','buffer':raw.encode()})

def inspection_saves(page):
    landmarks = [
        (1, "ancient-oak", [19,7,'up'], "The enormous oak towers over the surrounding trees."),
        (2, "sun-rock", [33,19,'down'], "The warm rock looks particularly inviting."),
    ]
    for slot, flag, coordinate, repeat in landmarks:
        launch(page,"/chapter1/")
        fixture(page,NORMAL,'entrance',['woodland_entrance',*coordinate])
        launch(page,"/chapter1/")
        btn(page,"Continue").click()
        page.keyboard.press('z')
        assert len(drain(page))>1
        assert storage(page,NORMAL)['game']['woodland']['flags']==[flag]

        launch(page,"/chapter1/")
        btn(page,"Continue").click()
        page.keyboard.press('z')
        assert drain(page)==[repeat]

        page.locator('#menu').click()
        btn(page,'Save').click()
        btn(page,f'Save to Slot {slot}').click()
        assert storage(page,f'paw-quest.chapter1.save.{slot}')['game']['woodland']['flags']==[flag]
        with page.expect_download() as event:
            btn(page,f'Export Slot {slot}').click()
        exported=event.value.path().read_text()

        launch(page,"/chapter1/")
        btn(page,"Load").click()
        btn(page,f'Load Slot {slot}').click()
        page.keyboard.press('z')
        assert drain(page)==[repeat]
        page.locator('#menu').click()
        btn(page,"Load").click()
        set_source(page,exported)
        expect(page.locator('#notice')).to_contain_text("Save imported")
        page.keyboard.press('z')
        assert drain(page)==[repeat]

    print("Desktop: oak and rock inspection history survives autosave, manual reload, and JSON export/import",flush=True)

def walk(page, key, steps=1):
    for _ in range(steps):
        page.keyboard.press(key)
        page.wait_for_timeout(230)

def journal(page, objective):
    page.locator('#menu').click()
    btn(page,'Journal').click()
    expect(page.locator('#panel')).to_contain_text(objective)
    page.keyboard.press('Escape')
    page.keyboard.press('Escape')
    expect(page.locator('#panel')).to_be_hidden()

def ranger_camp(page):
    launch(page,'/chapter1/')
    fixture(page,NORMAL,'entrance',['woodland_entrance',46,12,'right'])
    launch(page,'/chapter1/')
    btn(page,'Continue').click()
    journal(page,'Ask the rangers at their encampment')
    walk(page,'ArrowRight')
    expect(page.locator('#location')).to_have_text('Ranger Encampment')
    arrival=storage(page,NORMAL)['game']
    assert arrival['woodland']['flags']==[]
    walk(page,'ArrowRight',6)
    walk(page,'ArrowUp')
    expect(page.locator('#prompt')).to_have_text('Robert')
    page.keyboard.press('z')
    expect(page.locator('#speaker')).to_have_text('Robert')
    expect(page.locator('#portrait')).to_be_hidden()
    assert storage(page,NORMAL)['game']['woodland']['flags']==[]
    assert any("Gaunt" in line for line in drain(page))
    consulted=storage(page,NORMAL)['game']
    assert consulted['woodland']['flags']==['rangers']
    for key in ('encounter','checkpoint','party','springs'):
        assert consulted[key]==arrival[key]
    journal(page,'Find Gaunt’s cave and ask him about the missing Flying Wibble.')

    page.locator('#menu').click()
    btn(page,'Save').click()
    btn(page,'Save to Slot 3').click()
    with page.expect_download() as event:
        btn(page,'Export Slot 3').click()
    exported=event.value.path().read_text()

    launch(page,'/chapter1/')
    btn(page,'Continue').click()
    page.keyboard.press('z')
    assert len(drain(page))==2
    walk(page,'ArrowLeft',7)
    expect(page.locator('#location')).to_have_text('Woodland Entrance')
    outside=storage(page,NORMAL)['game']
    assert outside['encounter']==arrival['encounter']
    assert outside['woodland']['flags']==['rangers']

    launch(page,'/chapter1/')
    btn(page,'Load').click()
    btn(page,'Load Slot 3').click()
    expect(page.locator('#location')).to_have_text('Ranger Encampment')
    page.locator('#menu').click()
    btn(page,'Load').click()
    set_source(page,exported)
    expect(page.locator('#notice')).to_contain_text('Save imported')
    journal(page,'Find Gaunt’s cave and ask him about the missing Flying Wibble.')

    launch(page,'/chapter1/?dev=1')
    btn(page,'Playtest tools').click()
    btn(page,'Camp after purification').click()
    expect(page.locator('#prompt')).to_have_text('Robert')
    page.keyboard.press('z')
    assert any('keeping Angel in his cave' in line for line in drain(page))
    capture(page,'ranger-encampment')
    print("Desktop: T2 both ways, Robert’s real consultation and journal, safe encounter state, three save paths and post-purification report",flush=True)

def desktop(browser, errors):
    page=browser.new_page(viewport={"width":1280,"height":720})
    monitor(page, errors)
    page.add_init_script(f"localStorage.setItem('paw-quest.settings',JSON.stringify({SETTINGS}));")
    launch(page,"/willowbrook/")
    legacy=fixture(page,ORIGINAL,'original')
    launch(page,"/chapter1/")
    expect(btn(page,"Continue")).to_have_count(0)
    btn(page,"Load").click()
    set_source(page,legacy)
    expect(page.locator('#notice')).to_contain_text("different Paw Quest version")
    fresh=fixture(page,NORMAL,'entrance')
    set_source(page,fresh)
    expect(page.locator('#notice')).to_contain_text("Save imported")
    expect(page.locator('#location')).to_have_text("Woodland Entrance")
    launch(page,"/willowbrook/")
    expect(btn(page,"Continue")).to_be_visible()
    btn(page,"Load").click()
    set_source(page,fresh)
    expect(page.locator('#notice')).to_contain_text("different Paw Quest version")

    inspection_saves(page)
    ranger_camp(page)

    launch(page,"/chapter1/?dev=1")
    btn(page,"Playtest tools").click()
    btn(page,"Before consulting the rangers").click()
    expect(page.locator('#location')).to_have_text('Woodland Entrance')
    page.wait_for_timeout(250)
    capture(page, "entrance-preview")
    page.keyboard.press('ArrowLeft')
    expect(page.locator('#location')).to_have_text('Willowbrook Village')
    page.wait_for_timeout(240)
    page.keyboard.press('ArrowRight')
    expect(page.locator('#location')).to_have_text('Woodland Entrance')
    print("Desktop: independent launch, compatible JSON import, cross-version rejection, keyboard travel and autosave",flush=True)

    fixture(page,DEV,'entrance',['brookside_trail',25,27,'left'])
    launch(page,"/chapter1/?dev=1")
    btn(page,"Continue").click()
    expect(page.locator('#prompt')).to_have_text('Reflection scene')
    page.keyboard.press('z')
    expect(page.locator('#line')).to_contain_text('notices a reflection')
    page.wait_for_timeout(515)
    page.locator('#next').click()
    page.locator('#next').click()
    page.wait_for_timeout(515)
    page.locator('#next').click()
    capture(page, "reflection-preview")
    assert any("keep looking together" in text for text in drain(page))
    assert 'reflection' in storage(page,DEV)['game']['woodland']['flags']

    fixture(page,DEV,'entrance',['brookside_trail',17,21,'down'])
    launch(page,"/chapter1/?dev=1")
    btn(page,"Continue").click()
    expect(page.locator('#prompt')).to_have_text('Fallen tree')
    page.keyboard.press('z')
    for _ in range(2):
        page.locator('#next').click()
    expect(page.locator('#line')).to_contain_text('flies over')
    page.wait_for_timeout(270)
    capture(page, "fallen-tree-preview")
    drain(page)
    page.keyboard.press('ArrowDown')
    page.wait_for_timeout(240)
    expect(page.locator('#prompt')).to_have_text('Fallen tree')
    page.keyboard.press('ArrowUp')
    expect(page.locator('#prompt')).to_be_hidden()
    print("Desktop: reflected sprites and both staged movement scenes; movement restored and trunk collision retained",flush=True)

    launch(page,"/chapter1/?dev=1")
    btn(page,"Playtest tools").click()
    btn(page,"Before fighting the optional miniboss").click()
    expect(page.locator('#prompt')).to_have_text('Shadow-Touched Boar')
    page.keyboard.press('z')
    expect(btn(page,'Attack')).to_be_visible()
    page.locator('#battle-settings').click()
    btn(page,'Suspend & Quit').click()
    page.get_by_role('dialog',name='Suspend & Quit?').get_by_role('button',name='Suspend & Quit',exact=True).click()
    expect(btn(page,'Resume Adventure')).to_be_visible()
    launch(page,'/willowbrook/')
    expect(btn(page,'Resume Adventure')).to_have_count(0)
    launch(page,'/chapter1/')
    expect(btn(page,'Resume Adventure')).to_have_count(0)
    launch(page,'/chapter1/?dev=1')
    btn(page,'Resume Adventure').click()
    expect(btn(page,'Attack')).to_be_visible()
    launch(page,'/chapter1/?dev=1')
    expect(btn(page,'Resume Adventure')).to_have_count(0)
    print("Desktop: redesigned boar suspension persisted in real IndexedDB, namespace isolation, single-use resume",flush=True)

    btn(page,'Playtest tools').click()
    btn(page,'After defeating the optional miniboss').click()
    expect(page.locator('#prompt')).to_have_text('Glowing stone')
    page.keyboard.press('z')
    pages=drain(page)
    assert any('maximum MP increased by 2' in text for text in pages),pages
    reward=storage(page,DEV)
    assert reward['game']['party'][1]['bonuses']['mp']==2
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').click()
    expect(page.locator('#prompt')).to_be_hidden()
    page.locator('#menu').click()
    btn(page,'Save').click()
    btn(page,'Save to Slot 1').click()
    assert 'spiritstone' in storage(page,'paw-quest.chapter1.dev.save.1')['game']['treasures']
    print("Desktop: Spiritstone award, autosave, reload, and a separate manual save slot",flush=True)
    page.close()

def mobile(browser,errors):
    page=browser.new_page(viewport={"width":844,"height":390},device_scale_factor=2,is_mobile=True,has_touch=True)
    monitor(page, errors)
    page.add_init_script(f"localStorage.setItem('paw-quest.settings',JSON.stringify({SETTINGS}));")
    launch(page,'/chapter1/?dev=1')
    fixture(page,DEV,'entrance',['woodland_entrance',17,7,'left'])
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').tap()
    expect(page.locator('#confirm')).to_be_visible()
    expect(page.locator('#prompt')).to_have_text('Berry bush')
    page.locator('#confirm').tap()
    expect(page.locator('#line')).to_contain_text('berries')
    drain(page,touch=True)
    assert storage(page,DEV)['game']['woodland']['harvested']==['B01']
    page.locator(".touch-left [data-dir='right']").tap()
    expect(page.locator('#prompt')).to_be_hidden()
    page.locator(".touch-right [data-action='menu']").tap()
    btn(page,'Save').tap()
    btn(page,'Save to Slot 1').tap()
    assert storage(page,'paw-quest.chapter1.dev.save.1')['game']['woodland']['harvested']==['B01']
    fixture(page,DEV,'entrance',['brookside_trail',17,21,'down'])
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').tap()
    page.locator('#confirm').tap()
    assert any('flies over' in text for text in drain(page,touch=True))
    page.locator(".touch-left [data-dir='up']").tap()
    expect(page.locator('#prompt')).to_be_hidden()
    fixture(page,DEV,'camp-before',['ranger_encampment',14,12,'right'])
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').tap()
    expect(page.locator('#prompt')).to_have_text('Campfire')
    page.locator('#confirm').tap()
    assert drain(page,touch=True)==['A small campfire provides warmth and a comfortable place for the gatherers to rest.']
    fixture(page,DEV,'camp-before',['ranger_encampment',13,22,'down'])
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').tap()
    prompt=page.locator('#prompt')
    expect(prompt).to_be_visible()
    expect(prompt).to_have_text('Gathering Grounds')
    page.locator(".touch-left [data-dir='down']").tap()
    expect(page.locator('#dialogue')).to_be_visible()
    assert any('Gathering Grounds' in line for line in drain(page,touch=True))
    expect(prompt).to_be_visible()
    page.locator(".touch-left [data-dir='up']").tap()
    expect(prompt).to_be_hidden()
    page.locator(".touch-right [data-action='menu']").tap()
    btn(page,'Save').tap()
    btn(page,'Save to Slot 2').tap()
    saved=storage(page,'paw-quest.chapter1.dev.save.2')['game']
    assert (saved['x'],saved['y'])==(13,21)
    print("Mobile landscape touch: move, interact, harvest and save; stage the fallen-tree scene, inspect the campfire, and retreat from T5",flush=True)
    page.close()

def controller(browser,errors):
    page=browser.new_page(viewport={"width":1180,"height":720})
    monitor(page, errors)
    page.add_init_script("""const keys=new Set();
      window.testPad=(id,down)=>{if(down)keys.add(id);else keys.delete(id);};
      navigator.getGamepads=()=>[{id:'Test Standard Gamepad',connected:true,index:0,mapping:'standard',
        buttons:Array.from({length:17},(_,id)=>({pressed:keys.has(id),value:Number(keys.has(id))})),axes:[0,0,0,0]}];
    """)
    launch(page,'/chapter1/?dev=1')
    fixture(page,DEV,'entrance',['woodland_entrance',17,7,'left'])
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').click()
    expect(page.locator('#prompt')).to_have_text('Berry bush')
    def press(i):
        page.evaluate('i=>testPad(i,true)',i)
        page.wait_for_timeout(85)
        page.evaluate('i=>testPad(i,false)',i)
        page.wait_for_timeout(80)
    press(0)
    expect(page.locator('#line')).to_contain_text('berries')
    press(0)
    expect(page.locator('#dialogue')).to_be_hidden()
    press(15)
    expect(page.locator('#prompt')).to_be_hidden()
    press(3)
    expect(btn(page,'Save')).to_be_visible()
    fixture(page,DEV,'henry-before')
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').click()
    expect(page.locator('#prompt')).to_have_text('Henry')
    press(0)
    press(0)
    expect(page.locator('#line')).to_have_text('Excuse me. Are you Henry?')
    press(0)
    expect(page.locator('#speaker')).to_have_text('Henry')
    expect(page.locator('#portrait')).to_be_hidden()
    assert any('speak with him' in line for line in drain(page))
    assert storage(page,DEV)['game']['woodland']['flags']==['henry-first']
    print("Simulated standard controller: A interaction and advance, D-pad movement, Y menu, and Henry’s optional conversation",flush=True)
    page.close()

if __name__ == "__main__":
    options = {"headless": True, "args": ["--no-sandbox", "--disable-dev-shm-usage"]}
    if "CHROMIUM" in os.environ:
        options["executable_path"] = os.environ["CHROMIUM"]
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(**options)
        errors = []
        desktop(browser, errors)
        mobile(browser, errors)
        controller(browser, errors)
        assert not errors, errors
        browser.close()
