"""Exercise the three-region extension in Chromium. Start npm run dev first."""
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

common = runpy.run_path(str(Path(__file__).with_name("check-woodland-phase1.py")))
BASE, NORMAL, DEV, ORIGINAL, SETTINGS = (common[key] for key in ("BASE","NORMAL","DEV","ORIGINAL","SETTINGS"))
btn, launch, fixture, storage, drain, set_source, capture, monitor, journal = (
    common[key] for key in ("btn","launch","fixture","storage","drain","set_source","capture","monitor","journal")
)
keys = dict(left="ArrowLeft",right="ArrowRight",up="ArrowUp",down="ArrowDown")


def go(page, map_id, start, goal):
    route=page.evaluate("""async ([mapId,start,goal])=>{
        const source=name=>new URL('../src/'+name,location.href).href;
        const {phaseOneMaps}=await import(source('data/woodland-phase1.js'));
        const {findRoute}=await import(source('engine/pathfinding.js'));
        const map=phaseOneMaps[mapId];
        return findRoute(map,{x:start[0],y:start[1]},[goal],{blocked:(x,y)=>
          [...map.doors,...map.boundaries].some(exit=>exit.x===x&&exit.y===y&&
          (x!==goal[0]||y!==goal[1]))});
      }""", [map_id,start,goal])
    assert route is not None,(map_id,start,goal)
    for direction in route:
        page.keyboard.press(keys[direction])
        page.wait_for_timeout(65)


def load_fixture(page, mode, profile, position=None):
    key=DEV if mode else NORMAL
    path='/chapter1/?dev=1' if mode else '/chapter1/'
    launch(page,path)
    fixture(page,key,profile,position)
    launch(page,path)
    btn(page,'Continue').click()


def field_interact(page, name, direction=None):
    if direction:
        page.keyboard.press(keys[direction])
        page.wait_for_timeout(65)
    expect(page.locator('#prompt')).to_have_text(name)
    page.keyboard.press('z')
    expect(page.locator('#dialogue')).to_be_visible()


def expand_desktop(browser,errors):
    page=browser.new_page(viewport=dict(width=1280,height=720))
    monitor(page,errors)
    page.add_init_script("""
      const read=performance.now.bind(performance), raf=requestAnimationFrame.bind(window);
      let started=read(), offset=started, rate=5;
      const time=()=>offset+(read()-started)*rate;
      window.pawClockRate=value=>{offset=time();started=read();rate=value;};
      performance.now=time;
      window.requestAnimationFrame=callback=>raf(()=>callback(time()));
    """+f"localStorage.setItem('paw-quest.settings',JSON.stringify({SETTINGS}));")

    launch(page,'/willowbrook/')
    original=fixture(page,ORIGINAL,'original')
    btn_after=btn(page,'New Game')
    expect(btn_after).to_be_visible()
    load_fixture(page,False,'entrance',['village',45,14,'right'])
    page.keyboard.press('ArrowRight')
    expect(page.locator('#location')).to_have_text('Woodland Entrance')
    expect(page.locator('#save-indicator')).to_be_visible()
    # The probe already used the real T1 transition. Set a long threshold in
    # this one test save so route and dialogue assertions can travel undisturbed.
    page.evaluate("""key=>{
      const save=JSON.parse(localStorage.getItem(key));
      save.game.encounter.threshold=900;
      localStorage.setItem(key,JSON.stringify(save));
    }""",NORMAL)
    launch(page,'/chapter1/')
    btn(page,'Continue').click()
    go(page,'woodland_entrance',[1,17],[47,12])
    expect(page.locator('#location')).to_have_text('Ranger Encampment')
    go(page,'ranger_encampment',[1,12],[7,12])
    field_interact(page,'Robert','up')
    assert any('Gaunt' in line for line in drain(page))
    journal(page,'Find Gaunt’s cave and ask him about the missing Flying Wibble.')
    go(page,'ranger_encampment',[7,12],[13,23])
    expect(page.locator('#location')).to_have_text('Gathering Grounds')
    go(page,'gathering_grounds',[13,1],[34,13])
    field_interact(page,'Abandoned gathering station','up')
    assert any('where some of the gatherers were working' in line for line in drain(page))
    capture(page,'gathering-grounds')

    go(page,'gathering_grounds',[34,13],[39,13])
    expect(page.locator('#location')).to_have_text('Beaver Workshop')
    go(page,'beaver_workshop',[1,13],[11,12])
    field_interact(page,'Beaver','up')
    assert any('We built those' in line for line in drain(page))
    go(page,'beaver_workshop',[11,12],[13,12])
    field_interact(page,'Other Beaver','up')
    assert any("I'm getting a metal one."==line for line in drain(page))
    go(page,'beaver_workshop',[13,12],[14,13])
    field_interact(page,'Unfinished bridge','right')
    assert 'partially constructed bridge' in drain(page)[0]
    capture(page,'beaver-workshop')
    # Step onto the finished deck, attempt the exposed frame, then leave.
    for _ in range(2):
        page.keyboard.press('ArrowRight')
        page.wait_for_timeout(65)
    go(page,'beaver_workshop',[15,13],[0,13])
    expect(page.locator('#location')).to_have_text('Gathering Grounds')
    go(page,'gathering_grounds',[38,13],[11,37])
    expect(page.locator('#location')).to_have_text('Hidden Hollow')
    expect(page.locator('#dialogue')).to_be_hidden()
    pristine=storage(page,NORMAL)['game']
    go(page,'hidden_hollow',[11,1],[12,7])
    page.evaluate('pawClockRate(1)')
    page.keyboard.press('ArrowDown')
    expect(page.locator('#menu')).to_be_hidden()
    page.keyboard.press('ArrowLeft')
    page.keyboard.press('Escape')
    page.wait_for_timeout(370)
    capture(page,'hidden-hollow-scripted-walk')
    assert 'hollow-friendship' not in storage(page,NORMAL)['game']['woodland']['flags']
    expect(page.locator('#line')).to_have_text('Lyra looks around the sheltered clearing.')
    page.evaluate('pawClockRate(5)')
    assert any('a pretty good team' in line for line in drain(page))
    completed=storage(page,NORMAL)['game']
    assert (completed['x'],completed['y'])==(15,10)
    assert [(f['x'],f['y']) for f in completed['followers']]==[(14,10)]
    for field in ('encounter','party','checkpoint','springs'):
        assert completed[field]==pristine[field],field
    assert 'hollow-friendship' in completed['woodland']['flags']

    page.locator('#menu').click()
    btn(page,'Save').click()
    btn(page,'Save to Slot 1').click()
    with page.expect_download() as downloaded:
        btn(page,'Export Slot 1').click()
    exported=downloaded.value.path().read_text()
    launch(page,'/chapter1/')
    btn(page,'Load').click()
    set_source(page,exported)
    expect(page.locator('#notice')).to_contain_text('Save imported')
    go(page,'hidden_hollow',[15,10],[10,12])
    field_interact(page,'Recovery spring','down')
    assert drain(page)==["The spring's refreshing waters restore some of the party's HP and MP.",
                        'Recovery checkpoint updated.']
    healed=storage(page,NORMAL)['game']
    assert healed['checkpoint']==dict(mapId='hidden_hollow',x=10,y=12)
    assert healed['springs']=={'hollow_spring':True}
    capture(page,'hidden-hollow')
    go(page,'hidden_hollow',[10,12],[11,0])
    expect(page.locator('#location')).to_have_text('Gathering Grounds')
    go(page,'gathering_grounds',[11,36],[11,37])
    expect(page.locator('#location')).to_have_text('Hidden Hollow')
    go(page,'hidden_hollow',[11,1],[10,12])
    expect(page.locator('#dialogue')).to_be_hidden()
    field_interact(page,'Recovery spring','down')
    assert drain(page)==["The spring's restorative properties have been temporarily depleted."]
    go(page,'hidden_hollow',[10,12],[11,0])
    go(page,'gathering_grounds',[11,36],[26,36])
    page.keyboard.press('ArrowDown')
    expect(page.locator('#line')).to_contain_text('Deep Woodland')
    drain(page)
    page.keyboard.press('ArrowUp')
    expect(page.locator('#prompt')).to_be_hidden()

    launch(page,'/willowbrook/')
    expect(btn(page,'Continue')).to_be_visible()
    assert storage(page,ORIGINAL)==json.loads(original)
    btn(page,'Load').click()
    set_source(page,exported)
    expect(page.locator('#notice')).to_contain_text('different Paw Quest version')
    print('Desktop: T1, Robert, three new maps, locked scripted walk, JSON, spring reuse and Deep Woodland boundary',flush=True)
    page.close()


def touch_reunion(browser,errors):
    page=browser.new_page(viewport=dict(width=844,height=390),device_scale_factor=2,is_mobile=True,has_touch=True)
    monitor(page,errors)
    page.emulate_media(reduced_motion="reduce")
    load_fixture(page,True,'hollow-known')
    pad=page.locator(".touch-left [data-dir='down']")
    expect(pad).to_be_visible()
    pad.tap()
    expect(page.locator('#dialogue')).to_be_visible()
    expect(page.locator('#line')).to_contain_text('Halo excitedly floats ahead')
    assert any('We stopped here' in line for line in drain(page,touch=True))
    saved=storage(page,DEV)['game']
    assert (saved['x'],saved['y'])==(14,11)
    assert [(f['x'],f['y']) for f in saved['followers']]==[(15,10),(15,11)]
    assert 'hollow-reunion' in saved['woodland']['flags']
    menu=page.locator(".touch-right [data-action='menu']")
    expect(menu).to_be_enabled()
    menu.tap()
    expect(btn(page,'Journal')).to_be_visible()
    print('Landscape touch: reduced-motion reunion, stable party coordinates and restored movement',flush=True)
    page.close()


def controller_discovery(browser,errors):
    page=browser.new_page(viewport=dict(width=1180,height=720))
    monitor(page,errors)
    page.add_init_script("""const pressed=new Set();
      window.testPad=(id,down)=>down?pressed.add(id):pressed.delete(id);
      navigator.getGamepads=()=>[{id:'Test Standard Gamepad',connected:true,index:0,mapping:'standard',
        buttons:Array.from({length:17},(_,id)=>({pressed:pressed.has(id),value:Number(pressed.has(id))})),axes:[0,0,0,0]}];
    """)
    load_fixture(page,True,'hollow-new')
    def press(index):
        page.evaluate('i=>testPad(i,true)',index)
        page.wait_for_timeout(85)
        page.evaluate('i=>testPad(i,false)',index)
        page.wait_for_timeout(100)
    press(13)
    expect(page.locator('#line')).to_have_text('Lyra looks around the sheltered clearing.',timeout=12000)
    press(0)
    expect(page.locator('#line')).to_have_text('Oh, what a lovely little spot!')
    lines=[]
    for _ in range(40):
        if not page.locator('#dialogue').is_visible():
            break
        lines.append(page.locator('#line').inner_text())
        press(0)
    assert any('having fun together' in line for line in lines)
    assert 'hollow-friendship' not in storage(page,DEV)['game']['woodland']['flags']
    expect(page.locator('#menu')).to_be_visible()
    print('Simulated standard controller: D-pad triggers first discovery after rescue and A advances dialogue',flush=True)
    page.close()


if __name__=='__main__':
    options={"headless":True,"args":["--no-sandbox","--disable-dev-shm-usage"]}
    if "CHROMIUM" in os.environ:
        options["executable_path"]=os.environ["CHROMIUM"]
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(**options)
        errors=[]
        expand_desktop(browser,errors)
        touch_reunion(browser,errors)
        controller_discovery(browser,errors)
        assert not errors,errors
