"""Run the outdoor Chapter 1 integration cases against npm run dev."""
import base64
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

folder = Path(__file__).parent
previous = runpy.run_path(str(folder / 'check-woodland-phase2.py'))
battle = runpy.run_path(str(folder / 'check-battle-suspension.py'))
launch, field_interact, drain, monitor, capture, btn, storage, fixture = (
    previous[name] for name in ('launch','field_interact','drain','monitor',
                                'capture','btn','storage','fixture'))
NORMAL, DEV, SETTINGS = (previous[name] for name in ('NORMAL','DEV','SETTINGS'))
suspend_dialog = battle['suspend_dialog']
commands = battle['production']['commands']
battle_key = 'paw-quest.chapter1.dev.save.battle-continuation'
desktop_view = dict(width=1280,height=720)
mobile_view = dict(width=844,height=390)

CLOCK = """
const read=performance.now.bind(performance), frame=requestAnimationFrame.bind(window);
let real=read(), game=real, rate=5;
const clock=()=>game+(read()-real)*rate;
window.pawClockRate=value=>{game=clock();real=read();rate=value;};
performance.now=clock;
window.requestAnimationFrame=callback=>frame(()=>callback(clock()));
"""

AUDIO = """
window.canopySources=[];
const start=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(when,offset,...args){
  if(this.loop&&this.loopEnd>100&&this.loopEnd<106)
    canopySources.push({loopEnd:this.loopEnd,offset,when});
  return start.call(this,when,offset,...args);
};
window.canopyRequests=[];
new PerformanceObserver(list=>canopyRequests.push(...list.getEntries().filter(e=>
  e.name.includes('forest_beneath_the_canopy')).map(e=>e.name.split('/').pop())))
  .observe({type:'resource',buffered:true});
"""


def go(page,map_id,start,goal):
    route=page.evaluate("""async ([mapId,start,goal])=>{
      const {phaseOneMaps}=await import('/src/data/woodland-phase1.js');
      const {findRoute}=await import('/src/engine/pathfinding.js');
      const map=phaseOneMaps[mapId];
      return findRoute(map,{x:start[0],y:start[1]},[goal],{blocked:(x,y)=>
        map.doors.some(door=>door.x===x&&door.y===y&&(x!==goal[0]||y!==goal[1]))});
    }""",[map_id,start,goal])
    assert route is not None,(map_id,start,goal)
    keys=previous['keys']
    for direction in route:
        page.keyboard.press(keys[direction])
        page.wait_for_timeout(105)


def enter(page, name, coordinate=None, *, level=None, defeat=False, dev=True):
    path = '/chapter1/?dev=1' if dev else '/chapter1/'
    key = DEV if dev else NORMAL
    launch(page,path)
    fixture(page,key,name,coordinate)
    if level or defeat:
        page.evaluate("""async ({key,level,defeat})=>{
          const {levelPlaytestParty}=await import('/src/ui/playtest-tools.js');
          const names=['balance','characters'];
          const data=Object.fromEntries(await Promise.all(names.map(async name=>[name,
            (await(await fetch('/src/data/'+name+'.json')).json()).records])));
          const save=JSON.parse(localStorage.getItem(key));
          save.game=levelPlaytestParty(save.game,level,data);
          if(defeat)save.game.party=save.game.party.map(hero=>({...hero,hp:1,mp:0}));
          localStorage.setItem(key,JSON.stringify(save));
        }""", dict(key=key,level=level or 1,defeat=defeat))
    launch(page,path)
    btn(page,'Continue').click()


def expect_music(page, filename):
    page.wait_for_function("name=>canopyRequests.includes(name)",arg=filename)
    page.wait_for_function("()=>canopySources.length>=1")


def main_route(browser, errors):
    page=browser.new_page(viewport=desktop_view)
    monitor(page,errors)
    page.add_init_script(CLOCK+AUDIO+f"localStorage.setItem('paw-quest.settings',JSON.stringify({SETTINGS}));")
    enter(page,'deep-first',['gathering_grounds',26,36,'down'],dev=False)
    expect_music(page,'forest_beneath_the_canopy.mp3')
    page.wait_for_timeout(850)
    page.keyboard.press('ArrowDown')
    expect(page.locator('#location')).to_have_text('Deep Woodland')
    expect_music(page,'forest_beneath_the_canopy_corruption_light.mp3')
    page.wait_for_function("()=>canopySources.length>=2")
    assert page.evaluate("canopySources[1].offset") > 0
    go(page,'deep_woodland',[4,1],[11,9])
    page.keyboard.press('ArrowDown')
    expect(page.locator('#line')).to_contain_text('Halo suddenly stops')
    capture(page,'deep-woodland-unease')
    assert any("we'll face it together" in line for line in drain(page))
    stable=storage(page,NORMAL)['game']
    assert 'deep-woodland-first' in stable['woodland']['flags']
    # A manual slot reload starts at the same settled pose and keeps the flag.
    page.locator('#menu').click()
    btn(page,'Save').click()
    btn(page,'Save to Slot 1').click()
    launch(page,'/chapter1/')
    btn(page,'Load').click()
    btn(page,'Load Slot 1').click()
    go(page,'deep_woodland',[stable['x'],stable['y']],[15,32])
    field_interact(page,'Berry bush','down')
    assert drain(page)[0] == 'The party shares the berries. No HP is recovered.'
    assert 'B12' in storage(page,NORMAL)['game']['woodland']['harvested']
    go(page,'deep_woodland',[15,32],[49,19])
    expect(page.locator('#location')).to_have_text('Rocky Foothills')
    expect_music(page,'forest_beneath_the_canopy_corruption_medium.mp3')
    page.wait_for_function("()=>canopySources.length>=2")
    assert page.evaluate("canopySources.at(-1).offset") > 0
    go(page,'rocky_foothills',[1,19],[11,19])
    field_interact(page,'Billy','up')
    assert any('traveling merchant' in line for line in drain(page))
    capture(page,'billy-foothills')
    go(page,'rocky_foothills',[11,19],[36,28])
    page.keyboard.press('ArrowRight')
    expect(page.locator('#location')).to_contain_text('Gaunt’s Cave')
    assert storage(page,NORMAL)['game']['encounter']['zone']=='gaunts_cave'
    page.keyboard.press('ArrowDown')
    expect(page.locator('#location')).to_have_text('Rocky Foothills')
    assert storage(page,NORMAL)['game']['elevation']==2

    enter(page,'cave-return')
    page.keyboard.press('ArrowDown')
    expect(page.locator('#location')).to_have_text('Rocky Foothills')
    expect_music(page,'forest_beneath_the_canopy.mp3')
    assert 'forest_beneath_the_canopy_corruption_medium.mp3' not in page.evaluate('canopyRequests')
    # The real cave-to-woodland zone change resets the counter. Isolate
    # the return narrative by extending the test fixture's threshold again.
    page.evaluate("""key=>{
      const save=JSON.parse(localStorage.getItem(key));
      save.game.encounter.threshold=900;
      localStorage.setItem(key,JSON.stringify(save));
    }""",DEV)
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').click()
    go(page,'rocky_foothills',[36,28],[34,29])
    field_interact(page,'Scenic overlook','down')
    assert any('quite an adventure' in line for line in drain(page))
    capture(page,'cleansed-overlook')
    go(page,'rocky_foothills',[34,29],[0,19])
    expect(page.locator('#location')).to_have_text('Deep Woodland')
    go(page,'deep_woodland',[48,19],[11,11])
    page.keyboard.press('ArrowUp')
    expect(page.locator('#line')).to_contain_text('Halo pauses')
    assert any('Elder Whiskerpaw' in line for line in drain(page))
    returned=storage(page,DEV)['game']
    go(page,'deep_woodland',[returned['x'],returned['y']],[4,0])
    expect(page.locator('#location')).to_have_text('Gathering Grounds')
    print('Desktop: T9–T11, Deep Woodland event and berry, Billy, cave return, overlook, saved poses and phase-aligned audio',flush=True)
    page.close()


def nest_commands(page, *, interrupt=False):
    btn(page,'Attack').click()
    targets=page.locator('#fighters [data-target^="enemy_"]')
    if interrupt:
        expect(targets).to_have_count(5)
        for target in targets.all():
            expect(target).to_be_visible()
        targets.nth(4).focus()
        capture(page,'nest-five-targets')
        suspend_dialog(page).get_by_role('button',name='Suspend & Quit').click()
        expect(btn(page,'Resume Adventure')).to_be_visible()
        record=page.evaluate("""async key=>{
          const {createBattleContinuationStore}=await import('/src/ui/battle-continuation-store.js');
          return createBattleContinuationStore(()=>indexedDB,key).read();
        }""",battle_key)
        assert len(json.loads(json.loads(record)['payload'])['battle']['foes'])==5
        btn(page,'Resume Adventure').click()
        expect(targets).to_have_count(5)
    targets.first.click()


def fight(page,winner):
    result=page.get_by_role('region',name='Battle results')
    for _ in range(60):
        page.wait_for_function("""()=>document.querySelector('.battle-results:not([hidden])')||
          [...document.querySelectorAll('#commands button')].some(b=>b.getClientRects().length&&
            ['Attack','Resolve round'].includes(b.textContent.trim()))""",timeout=14000)
        if result.is_visible():break
        resolve=btn(page,'Resolve round')
        if resolve.is_visible():
            resolve.click()
        else:
            nest_commands(page)
    expect(result).to_be_visible(timeout=18000)
    if not winner:
        expect(result).to_contain_text('The party fell')
    skip=result.get_by_role('button',name='Skip to summary')
    if skip.is_visible():skip.click()
    result.get_by_role('button',name='Continue',exact=True).click()


def approach_nest(page, decline=False):
    page.keyboard.press('z')
    expect(page.locator('#line')).to_contain_text('several beetles')
    battle['production']['drain_visible_dialogue'](page)
    if decline:
        btn(page,'Step back').click()
        assert not page.locator('.production-battle').is_visible()
        page.keyboard.press('z')
        expect(btn(page,'Approach the nest')).to_be_visible()
    btn(page,'Approach the nest').click()
    expect(btn(page,'Attack')).to_be_visible()
    expect(commands(page).get_by_role('button',name='Flee')).to_be_enabled()


def desktop_nest(browser,errors):
    page=browser.new_page(viewport=desktop_view,reduced_motion='reduce')
    monitor(page,errors)
    page.add_init_script(CLOCK+f"localStorage.setItem('paw-quest.settings',JSON.stringify({SETTINGS}));")
    enter(page,'beetle-nest',level=12)
    capture(page,'beetle-nest-ledge')
    approach_nest(page,decline=True)
    nest_commands(page,interrupt=True)
    fight(page,True)
    won=storage(page,DEV)['game']
    assert 'beetle_nest' in won['scriptedDefeats'] and 'mightstone' not in won['treasures']
    for _ in range(3):
        page.keyboard.press('ArrowDown')
        page.wait_for_timeout(105)
    field_interact(page,'Mightstone','down')
    assert any('Attack increased by 2' in line for line in drain(page))
    again=storage(page,DEV)['game']
    assert again['party'][0]['bonuses']['atk']==2
    launch(page,'/chapter1/?dev=1')
    btn(page,'Continue').click()
    page.keyboard.press('z')
    assert 'quartz crystals glimmer' in drain(page)[0]
    assert storage(page,DEV)['game']['party'][0]['bonuses']['atk']==2
    enter(page,'beetle-nest',level=1,defeat=True)
    approach_nest(page)
    fight(page,False)
    drain(page)
    assert 'beetle_nest' not in storage(page,DEV)['game']['scriptedDefeats']
    print('Desktop nest: deliberate choice, distinct targets, IndexedDB suspension, victory, Mightstone reload and ordinary defeat recovery',flush=True)
    page.close()


def slopes_and_controls(browser,errors):
    page=browser.new_page(viewport=mobile_view,is_mobile=True,has_touch=True,reduced_motion='reduce')
    monitor(page,errors)
    for fixture_id,level in [('foothills-slope',1),('foothills-southern',1),('foothills-upper',2)]:
        enter(page,fixture_id)
        right=page.locator(".touch-left [data-dir='right']")
        left=page.locator(".touch-left [data-dir='left']")
        right.tap()
        page.wait_for_timeout(260)
        menu=page.locator(".touch-right [data-action='menu']")
        menu.tap()
        btn(page,'Save').tap()
        btn(page,'Save to Slot 1').tap()
        if btn(page,'Replace Save').is_visible():btn(page,'Replace Save').tap()
        saved=storage(page,DEV.replace('.auto','.1'))['game']
        assert saved['elevation']==level,(fixture_id,saved['x'],saved['y'],saved['elevation'])
        launch(page,'/chapter1/?dev=1')
        btn(page,'Load').tap()
        btn(page,'Load Slot 1').tap()
        left.tap()
        page.wait_for_timeout(260)
        menu.tap()
        btn(page,'Save').tap()
        btn(page,'Save to Slot 1').tap()
        btn(page,'Replace Save').tap()
        back=storage(page,DEV.replace('.auto','.1'))['game']
        assert back['elevation']==level-1,(fixture_id,back['x'],back['y'],back['elevation'])
        capture(page,fixture_id)
    enter(page,'foothills-slope',['rocky_foothills',14,9,'right'])
    page.locator(".touch-left [data-dir='right']").tap()
    page.wait_for_timeout(260)
    page.locator(".touch-right [data-action='menu']").tap()
    btn(page,'Save').tap()
    btn(page,'Save to Slot 1').tap()
    btn(page,'Replace Save').tap()
    blocked=storage(page,DEV.replace('.auto','.1'))['game']
    assert (blocked['x'],blocked['y'],blocked['elevation'])==(14,9,0)
    enter(page,'beetle-nest',level=12)
    page.locator(".touch-right [data-action='confirm']").tap()
    while page.locator('#dialogue').is_visible() and not page.locator('#dialogue-choices').is_visible():
        page.locator('#next').tap()
    btn(page,'Approach the nest').tap()
    btn(page,'Attack').tap()
    touch_targets=page.locator('#fighters [data-target^="enemy_"]')
    expect(touch_targets).to_have_count(5)
    touch_targets.nth(4).tap()
    expect(commands(page).locator('h2')).to_have_text('Halo')
    capture(page,'nest-landscape-touch')
    page.close()

    page=browser.new_page(viewport=desktop_view)
    monitor(page,errors)
    page.add_init_script("""const pressed=new Set();
      window.pawPad=(id,down)=>down?pressed.add(id):pressed.delete(id);
      navigator.getGamepads=()=>[{id:'Standard Test Pad',connected:true,index:0,mapping:'standard',
        buttons:Array.from({length:17},(_,id)=>({pressed:pressed.has(id),value:Number(pressed.has(id))})),axes:[0,0,0,0]}];
    """)
    def press(index):
        page.evaluate('index=>pawPad(index,true)',index)
        page.wait_for_timeout(88)
        page.evaluate('index=>pawPad(index,false)',index)
        page.wait_for_timeout(180)
    enter(page,'overlook-first')
    press(0)
    expect(page.locator('#line')).to_contain_text('over the woodland below')
    press(0)
    expect(page.locator('#line')).to_contain_text('come a long way')
    capture(page,'scenic-overlook')
    enter(page,'beetle-nest',level=12)
    press(0)
    expect(page.locator('#line')).to_contain_text('several beetles')
    battle['production']['drain_visible_dialogue'](page)
    btn(page,'Approach the nest').click()
    expect(btn(page,'Attack')).to_be_focused()
    press(0)
    page.wait_for_function("()=>document.activeElement.dataset.target?.startsWith('enemy_')")
    first=page.evaluate('document.activeElement.dataset.target')
    press(13)
    assert page.evaluate('document.activeElement.dataset.target')!=first
    press(0)
    expect(commands(page).locator('h2')).to_have_text('Halo')
    print('Landscape touch: all slopes both ways, cliff collision, elevation reload, and fifth target. Standard controller: overlook dialogue and multi-enemy target navigation.',flush=True)
    page.close()


def map_overviews(browser,errors):
    captures=os.environ.get('PAW_QUEST_CAPTURE')
    if not captures:
        return
    folder=Path(captures)
    folder.mkdir(parents=True,exist_ok=True)
    page=browser.new_page(viewport=desktop_view)
    monitor(page,errors)
    launch(page,'/chapter1/')
    for map_id in ('deep_woodland','rocky_foothills'):
        result=page.evaluate("""async id=>{
          const {phaseOneMaps}=await import('/src/data/woodland-phase1.js');
          const {createPainter}=await import('/src/ui/willowbrook-art.js');
          const map=phaseOneMaps[id], canvas=document.createElement('canvas');
          canvas.width=map.tiles[0].length*22;
          canvas.height=map.tiles.length*22;
          const paint=await createPainter(canvas,{modeD:true,smooth:true,outdoors:true});
          const state={mapId:id,woodland:{harvested:[]},treasures:[],springs:{}};
          const cast=map.npcs.filter(p=>p.kind==='npc');
          paint(map,state,0,0,cast,0,null,0,true,false,true);
          return canvas.toDataURL('image/png').split(',')[1];
        }""",map_id)
        (folder/(map_id.replace('_','-')+'-atlas.png')).write_bytes(base64.b64decode(result))
    print('Exported whole-map renders from the production Canvas painter.',flush=True)
    page.close()


if __name__=='__main__':
    options=dict(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    if os.environ.get('CHROMIUM'):options['executable_path']=os.environ['CHROMIUM']
    modes=dict(route=main_route,nest=desktop_nest,controls=slopes_and_controls,atlas=map_overviews)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(**options)
        errors=[]
        for mode in os.environ.get('PAW_QUEST_CASES','route,nest,controls,atlas').split(','):
            modes[mode](browser,errors)
        assert not errors,errors
