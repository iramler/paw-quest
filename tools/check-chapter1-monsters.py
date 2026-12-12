"""Exercise the integrated sprites and battle flows in Chromium against npm run dev."""
import io
import json
import os
from pathlib import Path
import runpy

from PIL import Image
from playwright.sync_api import expect, sync_playwright

HERE = Path(__file__).parent
phase3 = runpy.run_path(str(HERE / 'check-woodland-phase3.py'))
phase1 = runpy.run_path(str(HERE / 'check-woodland-phase1.py'))
suspension = runpy.run_path(str(HERE / 'check-battle-suspension.py'))
btn, launch, monitor, storage, drain = (
    phase1[key] for key in ('btn','launch','monitor','storage','drain'))
DEV = phase1['DEV']
battles = suspension['production']
CAPTURE = os.environ.get('PAW_QUEST_CAPTURE')
ART = {
    'Green Blob':'green_blob', 'Amber Blob':'amber_blob', 'Green Bramble':'green_bramble',
    'Autumn Bramble':'autumn_bramble', 'Cave Beetle':'cave_beetle', 'Iron Beetle':'iron_beetle',
    'Sporeling':'sporeling', 'Buzzbloom':'buzzbloom', 'Stumpcrusher':'stumpcrusher',
}

PROBE = """
window.monsterDraws=[];
window.battleLines=new Set();
window.approaches=new Set();
const sources=new WeakMap(), draw=CanvasRenderingContext2D.prototype.drawImage;
CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
  const source=image.src??sources.get(image);
  if(source?.includes('/assets/trail/chapter1/')){
    if(image.src)sources.set(this.canvas,source);
    if(this.canvas.id==='world'||this.canvas.closest('#stage')){
      monsterDraws.push({source,world:this.canvas.id==='world'});
      if(monsterDraws.length>1600)monsterDraws.shift();
    }
  }
  return draw.call(this,image,...args);
};
new MutationObserver(()=>{
  const line=document.getElementById('narration')?.textContent;
  if(line)battleLines.add(line);
  const intro=document.getElementById('world')?.dataset.encounterIntro;
  if(intro)approaches.add(intro);
}).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['data-encounter-intro']});
const settings={battleSpeed:3,encounterIntroduction:'dynamic',enemyAnnouncements:'quick',
  musicMuted:true,effectsMuted:true,movement:'walk'};
localStorage.setItem('paw-quest.settings',JSON.stringify(settings));
localStorage.setItem('paw-quest.chapter1.dev.settings',JSON.stringify(settings));
"""


def capture(page, name):
    if not CAPTURE:
        return
    with Image.open(io.BytesIO(page.screenshot(scale='css'))) as image:
        image.thumbnail((1080, 680))
        folder = Path(CAPTURE)
        folder.mkdir(parents=True,exist_ok=True)
        image.save(folder / (name + '.webp'), quality=85)


def titles(page, expected):
    visible = page.locator('#fighters .enemy-name:visible')
    expect(visible).to_have_count(len(expected))
    assert sorted(visible.all_text_contents()) == sorted(expected)


def wait_art(page, names, world=False):
    page.wait_for_function("""([names,world])=>names.every(name=>monsterDraws.some(draw=>
        draw.world===world&&draw.source.endsWith('/'+name+'.png')))""",
        arg=[[ART[name] for name in names],world], timeout=7000)


def target_bounds(page):
    data = page.locator('#fighters [data-target]:visible').evaluate_all("""targets=>targets.map(target=>{
      const r=target.getBoundingClientRect(), c=document.querySelector('#commands').getBoundingClientRect();
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,menu:c.left,width:innerWidth,height:innerHeight};
    })""")
    assert data
    for r in data:
        assert r['left']>=0 and r['top']>=0 and r['right']<=r['width']+1 and r['bottom']<=r['height']+1, r
        assert r['right']<=r['menu']+4,r


def preview(page, label, enemies):
    page.evaluate('monsterDraws=[]')
    btn(page,'Preview '+label).click()
    titles(page,enemies)
    wait_art(page,enemies)
    expect(btn(page,'Attack')).to_be_enabled()


def demonstrate(page, text):
    page.evaluate('battleLines.clear()')
    for _ in range(8):
        for _ in range(2):
            btn(page,'Defend').or_(btn(page,'Wait')).first.click()
        btn(page,'Resolve round').click()
        # Entangle can disable Attack. Wait for the settled phase independently.
        while True:
            page.wait_for_function("""()=>document.querySelector('.production-battle').dataset.phase==='command' ||
                document.querySelector('.enemy-announcement:not([hidden])')""",timeout=8000)
            announcement=page.locator('.enemy-announcement:not([hidden])')
            if not announcement.is_visible():
                break
            control=btn(announcement,'Continue')
            if control.is_visible():
                control.evaluate('(button)=>button.click()')
        if page.evaluate("text=>[...battleLines].some(line=>line.includes(text))",text):
            return
    raise AssertionError((text,page.evaluate('[...battleLines]')))


def inspect_beetles(page):
    btn(page,'Inspect combatants').click()
    dialog=page.get_by_role('dialog')
    btn(dialog,'Cave Beetle').click()
    expect(dialog).to_contain_text('Crystal clusters grow naturally')
    btn(dialog,'Iron Beetle').click()
    expect(dialog).to_contain_text('Heavy armor and natural crystal growths')
    btn(dialog,'Done').click()


def desktop(browser,errors):
    page=browser.new_page(viewport=dict(width=1280,height=720))
    monitor(page,errors)
    page.add_init_script(phase3['CLOCK']+PROBE)
    launch(page,'/chapter1/?dev=1')
    btn(page,'Playtest tools').click()
    page.get_by_role('spinbutton',name='Party level').fill('12')
    for name in ART:
        preview(page,name,[name])
        if name=='Buzzbloom':
            demonstrate(page,'Buzzbloom · Attack')
            capture(page,'buzzbloom-battle')
        btn(page,'End preview').click()
    assert page.evaluate('approaches.size')>0
    for label,names,file in [
        ('Blob pair',['Green Blob','Amber Blob'],'blob-pair'),
        ('Bramble pair',['Green Bramble','Autumn Bramble'],'bramble-pair'),
        ('Beetle pair',['Cave Beetle','Iron Beetle'],'beetle-pair'),
        ('Sporeling and Buzzbloom',['Sporeling','Buzzbloom'],'mixed-airborne'),
        ('Wide formation',['Stumpcrusher','Green Blob','Amber Blob','Green Bramble'],'wide-formation'),
    ]:
        preview(page,label,names)
        if label=='Beetle pair':
            inspect_beetles(page)
        btn(page,'Attack').click()
        target_bounds(page)
        capture(page,file)
        if label=='Bramble pair':
            page.keyboard.press('Escape')
            demonstrate(page,'Tangled Vines')
        btn(page,'End preview').click()
    print('Desktop previews: all nine sprites, approach motion, mixed groups, inspection, Buzzbloom attacks and Tangled Vines.',flush=True)

    phase3['enter'](page,'guard',level=12)
    expect(page.locator('#prompt')).to_have_text('Stumpcrusher')
    wait_art(page,['Stumpcrusher'],world=True)
    page.keyboard.press('ArrowUp')
    page.wait_for_timeout(90)
    capture(page,'stumpcrusher-overworld')
    page.keyboard.press('ArrowDown')
    expect(page.locator('#prompt')).to_have_text('Stumpcrusher')
    page.wait_for_timeout(100)
    page.keyboard.press('Enter')
    titles(page,['Stumpcrusher'])
    expect(battles['commands'](page).get_by_role('button',name='Flee')).to_have_attribute('aria-disabled','true')
    wait_art(page,['Stumpcrusher'])
    capture(page,'stumpcrusher-battle')
    demonstrate(page,'Reckless Charge')
    btn(page,'Attack').click()
    target=page.locator('#fighters [data-target="enemy_0"]')
    expect(target).to_be_focused()
    suspension['suspend_dialog'](page).get_by_role('button',name='Suspend & Quit').click()
    expect(btn(page,'Resume Adventure')).to_be_visible()
    page.evaluate("""async key=>{
      const {createBattleContinuationStore}=await import('/src/ui/battle-continuation-store.js');
      const {encodeBattleContinuation}=await import('/src/engine/battle-continuation.js');
      const store=createBattleContinuationStore(()=>indexedDB,key);
      const raw=await store.read(), snapshot=JSON.parse(JSON.parse(raw).payload);
      snapshot.battle.foes[0].name='Shadow-Touched Boar';
      snapshot.battle.log=snapshot.battle.log.map(line=>line.replaceAll('Stumpcrusher','Shadow-Touched Boar'));
      await store.save(encodeBattleContinuation(snapshot),raw);
    }""",phase3['battle_key'])
    launch(page,'/chapter1/?dev=1')
    btn(page,'Resume Adventure').click()
    titles(page,['Stumpcrusher'])
    expect(target).to_be_focused()
    assert page.evaluate("""async key=>{
      const {createBattleContinuationStore}=await import('/src/ui/battle-continuation-store.js');
      return (await createBattleContinuationStore(()=>indexedDB,key).read())===undefined;
    }""",phase3['battle_key'])
    target.click()
    phase3['fight'](page,True)
    won=storage(page,DEV)['game']
    assert 'guard_boar' in won['scriptedDefeats']
    assert next(x for x in won['bestiary'] if x['id']=='shadow_touched_boar')['defeated']==1
    for key in ('ArrowDown','ArrowDown','ArrowDown','ArrowLeft','ArrowDown'):
        page.keyboard.press(key)
        page.wait_for_timeout(100)
    phase3['field_interact'](page,'Glowing stone','left')
    assert any('maximum MP increased by 2' in line for line in drain(page))
    won=storage(page,DEV)['game']
    assert won['party'][1]['bonuses']['mp']==2 and 'spiritstone' in won['treasures']

    legacy=storage(page,DEV)
    legacy['game']['bestiary']=[
      dict(id='green_slime',seen=5,defeated=3),
      dict(id='shadow_touched_boar',seen=21,defeated=20,observed=['reckless_charge']),
      dict(id='iron_beetle',seen=2,defeated=1),
    ]
    page.locator('#menu').click()
    btn(page,'Load').click()
    phase1['set_source'](page,json.dumps(legacy))
    expect(page.locator('#notice')).to_contain_text('Save imported')
    page.locator('#menu').click()
    btn(page,'Bestiary').click()
    expect(page.locator('#panel')).to_contain_text('Green Blob · Seen 5 · Defeated 3')
    expect(page.locator('#panel')).to_contain_text('Stumpcrusher · Seen 21 · Defeated 20')
    expect(page.locator('#panel')).to_contain_text('Observed abilities · Reckless Charge')
    expect(page.locator('#panel canvas.bestiary-sprite')).to_have_count(3)
    capture(page,'legacy-bestiary')
    print('Brookside: visible Stumpcrusher, charge, legacy suspension, restored target focus, victory, Spiritstone and portable history.',flush=True)
    page.close()


def controls(browser,errors):
    page=browser.new_page(viewport=dict(width=844,height=390),is_mobile=True,has_touch=True,reduced_motion='reduce')
    monitor(page,errors)
    page.add_init_script(phase3['CLOCK']+PROBE+"""
      window.padButtons=[];
      navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
        buttons:Array.from({length:17},(_,i)=>({pressed:!!window.padButtons[i]}))}];
    """)
    phase3['enter'](page,'beetle-nest',level=12)
    wait_art(page,['Iron Beetle','Cave Beetle'],world=True)
    capture(page,'beetle-nest-overworld')
    phase3['approach_nest'](page)
    titles(page,['Iron Beetle','Cave Beetle A','Cave Beetle B','Cave Beetle C','Cave Beetle D'])
    wait_art(page,['Iron Beetle','Cave Beetle'])
    btn(page,'Attack').tap()
    target_bounds(page)
    targets=page.locator('#fighters [data-target^="enemy_"]')
    expect(targets).to_have_count(5)
    capture(page,'landscape-nest')
    first=page.evaluate('document.activeElement.dataset.target')
    for direction in (13,15,12,14):
        battles['pad'](page,direction)
        if page.evaluate('document.activeElement.dataset.target')!=first:
            break
    assert page.evaluate('document.activeElement.dataset.target')!=first
    battles['pad'](page,0)
    expect(battles['commands'](page).locator('h2')).to_have_text('Halo')
    btn(page,'Attack').tap()
    targets.nth(4).tap()
    phase3['fight'](page,True)
    assert 'beetle_nest' in storage(page,DEV)['game']['scriptedDefeats']
    for _ in range(3):
        page.keyboard.press('ArrowDown')
        page.wait_for_timeout(105)
    phase3['field_interact'](page,'Mightstone','down')
    assert any('Attack increased by 2' in line for line in drain(page))
    assert storage(page,DEV)['game']['party'][0]['bonuses']['atk']==2
    print('Landscape Nest: five targets, fifth touch target, standard controller navigation, victory and Mightstone.',flush=True)
    page.close()


def original(browser,errors):
    page=browser.new_page(viewport=dict(width=1280,height=720),reduced_motion='reduce')
    monitor(page,errors)
    page.add_init_script(phase3['CLOCK']+PROBE)
    launch(page,'/willowbrook/?dev=1')
    btn(page,'Playtest tools').click()
    btn(page,'Preview Green Slime').click()
    titles(page,['Green Slime'])
    assert page.evaluate('monsterDraws.length')==0
    btn(page,'End preview').click()
    btn(page,'Preview Shadow-Touched Boar').click()
    titles(page,['Shadow-Touched Boar'])
    assert page.evaluate('monsterDraws.length')==0
    print('Original Willowbrook resolves the legacy Slime and Boar assets and names.',flush=True)
    page.close()


if __name__=='__main__':
    options=dict(headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    if os.environ.get('CHROMIUM'):
        options['executable_path']=os.environ['CHROMIUM']
    cases={'desktop':desktop,'controls':controls,'original':original}
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(**options)
        errors=[]
        for case in os.environ.get('PAW_QUEST_CASES','desktop,controls,original').split(','):
            cases[case](browser,errors)
        assert not errors,errors
