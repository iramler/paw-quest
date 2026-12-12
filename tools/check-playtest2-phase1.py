"""Verify Playthrough 2 Phase 1 in Chromium. Start npm run dev first."""
import io
import os
from pathlib import Path
import runpy
import sys
import time

from PIL import Image
from playwright.sync_api import expect, sync_playwright

support = runpy.run_path(str(Path(__file__).with_name('check-woodland-phase1.py')))
BASE, DEV = support['BASE'], support['DEV']
btn, launch, fixture, monitor, drain, storage = (
    support[name] for name in ('btn', 'launch', 'fixture', 'monitor', 'drain', 'storage'))
DEV_PATH = '/chapter1/?dev=1'
DEV_SETTINGS = 'paw-quest.chapter1.dev.settings'
DESKTOP = dict(width=1280,height=720)
MOBILE = dict(width=844,height=390)
SETTINGS = """localStorage.setItem('paw-quest.chapter1.dev.settings',
  localStorage.getItem('paw-quest.chapter1.dev.settings')||JSON.stringify({
    battleSpeed:3,enemyAnnouncements:'manual',encounterIntroduction:'classic',reducedMotion:true,
    musicMuted:true,effectsMuted:true
  }));"""
PAD = """
const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
const pad={mapping:'standard',connected:true,index:0,axes:[0,0],buttons};
Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
window.pawPad=async index=>{
  buttons[index].pressed=true;buttons[index].value=1;
  for(let frame=0;frame<3;frame++)await new Promise(requestAnimationFrame);
  buttons[index].pressed=false;buttons[index].value=0;
  for(let frame=0;frame<2;frame++)await new Promise(requestAnimationFrame);
};
"""
AUDIO = """
window.fieldLoops=[];
window.battleMedia=[];
window.toneStarts=[];
window.gainRoutes=new WeakMap();
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(target,...args){
  if(target instanceof GainNode)gainRoutes.set(this,target);
  return connect.call(this,target,...args);
};
const start=AudioBufferSourceNode.prototype.start, stop=AudioBufferSourceNode.prototype.stop;
AudioBufferSourceNode.prototype.start=function(...args){
  if(this.loop&&this.loopEnd>103&&this.loopEnd<106){
    fieldLoops.push({source:this,gain:gainRoutes.get(this),stopped:false});
  }
  return start.apply(this,args);
};
AudioBufferSourceNode.prototype.stop=function(...args){
  const entry=fieldLoops.find(item=>item.source===this);
  if(entry)entry.stopped=true;
  return stop.apply(this,args);
};
const media=AudioContext.prototype.createMediaElementSource;
AudioContext.prototype.createMediaElementSource=function(element){
  const node=media.call(this,element);
  if(element.src.includes('battle_forest_blended')||!element.src)
    battleMedia.push({element,node});
  return node;
};
const tone=OscillatorNode.prototype.start;
OscillatorNode.prototype.start=function(when=0){
  toneStarts.push({when,freq:this.frequency.value});
  return tone.call(this,when);
};
"""
CRITICAL = r"""
window.criticalDraws=[];
const print=CanvasRenderingContext2D.prototype.fillText;
CanvasRenderingContext2D.prototype.fillText=function(label,x,y,...rest){
  if(this.canvas.closest('#stage')&&(label==='CRITICAL!'||/^\d+$/.test(label))){
    criticalDraws.push({label,x,y,width:this.canvas.clientWidth,height:this.canvas.clientHeight,
      narration:document.querySelector('#narration')?.textContent});
    if(criticalDraws.length>3000)criticalDraws.shift();
  }
  return print.call(this,label,x,y,...rest);
};
"""


def capture(page, name):
    folder = os.environ.get('PAW_QUEST_CAPTURE')
    if folder:
        path = Path(folder)
        path.mkdir(parents=True, exist_ok=True)
        with Image.open(io.BytesIO(page.screenshot(scale='css'))) as image:
            image.thumbnail((1080,680))
            image.save(path/(name+'.webp'),quality=86)


def focus(page):
    return page.locator(':focus')


def pad(page, action):
    index = dict(confirm=0,cancel=1,start=9,up=12,down=13,left=14,right=15)[action]
    page.evaluate('index=>pawPad(index)',index)


def move_pad_to(page, target, direction='down'):
    for _ in range(50):
        if target.evaluate('control=>control===document.activeElement'):
            return
        pad(page,direction)
    raise AssertionError((target,focus(page).inner_text()))


def enter(page, profile, location=None, **patch):
    launch(page,DEV_PATH)
    fixture(page,DEV,profile,location)
    if patch:
        page.evaluate("""([key,patch])=>{
          const saved=JSON.parse(localStorage.getItem(key));
          Object.assign(saved.game,patch);
          localStorage.setItem(key,JSON.stringify(saved));
        }""",[DEV,patch])
    launch(page,DEV_PATH)
    btn(page,'Continue').click()


def command(page, name):
    return page.locator('#commands').get_by_role('button',name=name,exact=True)


def flee(page):
    page.locator('#commands [data-command=flee]').click()
    command(page,'Attempt escape').click()
    result=page.locator('.battle-results')
    expect(result).to_contain_text('Escaped',timeout=12000)
    btn(result,'Continue').click()
    expect(result).to_be_hidden()


def controller(browser,errors):
    page=browser.new_page(viewport=DESKTOP)
    monitor(page,errors)
    page.add_init_script(SETTINGS+PAD)
    launch(page,DEV_PATH)
    expect(page.get_by_role('img',name='Bottom face button')).to_have_count(1)
    expect(page.get_by_role('img',name='Right face button')).to_have_count(1)
    move_pad_to(page,btn(page,'Accessibility'))
    pad(page,'confirm')
    size=page.get_by_label('Text size',exact=True)
    expect(size).to_be_focused()
    pad(page,'confirm')
    expect(size).to_have_value('large')
    pad(page,'confirm')
    expect(size).to_have_value('extra-large')
    pad(page,'down')
    color=page.get_by_label('Color and contrast',exact=True)
    expect(color).to_be_focused()
    pad(page,'left')
    expect(color).to_have_value('high-contrast')
    pad(page,'confirm')
    expect(color).to_have_value('standard')
    capture(page,'controller-accessibility')
    pad(page,'cancel')
    expect(btn(page,'New Game')).to_be_visible()

    enter(page,'guard',difficulty='easy')
    pad(page,'start')
    move_pad_to(page,btn(page,'Settings'),'right')
    pad(page,'confirm')
    move_pad_to(page,page.get_by_role('radio',name='2×',exact=True))
    pad(page,'confirm')
    expect(page.get_by_role('radio',name='2×',exact=True)).to_be_checked()
    music=page.locator('#panel input[type=range]').first
    move_pad_to(page,music)
    before=int(music.input_value())
    pad(page,'confirm')
    assert int(music.input_value())==before+5
    pad(page,'left')
    assert int(music.input_value())==before
    pad(page,'cancel')
    pad(page,'cancel')
    pad(page,'confirm')
    expect(command(page,'Attack')).to_be_focused()
    pad(page,'up')
    expect(command(page,'Auto Attack')).to_be_focused()
    capture(page,'controller-command-wrap')
    pad(page,'down')
    expect(command(page,'Attack')).to_be_focused()
    pad(page,'left')
    expect(page.locator('#toolbar #log')).to_be_focused()
    pad(page,'left')
    expect(page.locator('#toolbar #battle-fullscreen')).to_be_focused()
    pad(page,'down')
    pad(page,'right')
    expect(page.locator('#toolbar #inspect')).to_be_focused()
    pad(page,'right')
    expect(page.locator('#toolbar #battle-settings')).to_be_focused()
    pad(page,'confirm')
    dialog=page.get_by_role('dialog')
    speed=dialog.get_by_label('Battle speed',exact=True)
    move_pad_to(page,speed)
    pad(page,'confirm')
    expect(speed).to_have_value('3')
    size=dialog.get_by_label('Text size',exact=True)
    move_pad_to(page,size)
    pad(page,'confirm')
    expect(size).to_have_value('standard')
    palette=dialog.get_by_label('Color and contrast',exact=True)
    move_pad_to(page,palette)
    pad(page,'confirm')
    expect(palette).to_have_value('blue-amber')
    mute=dialog.get_by_role('checkbox',name='Mute music')
    move_pad_to(page,mute)
    pad(page,'confirm')
    expect(mute).not_to_be_checked()
    pad(page,'confirm')
    pad(page,'cancel')
    pad(page,'down')
    pad(page,'down')
    expect(command(page,'Abilities')).to_be_focused()
    pad(page,'confirm')
    expect(page.locator('#commands [data-special]:focus')).to_be_visible()
    pad(page,'confirm')
    expect(page.locator('#commands .confirm-button')).to_be_focused()
    pad(page,'cancel')
    expect(page.locator('#commands [data-special]:focus')).to_be_visible()
    pad(page,'cancel')
    expect(command(page,'Attack')).to_be_focused()
    pad(page,'confirm')
    expect(page.locator('#fighters [data-target]:focus')).to_be_visible()
    pad(page,'cancel')
    flee(page)
    assert storage(page,DEV)['game']['scriptedDefeats']==[]
    expect(page.locator('#prompt')).to_have_text('Stumpcrusher')
    page.keyboard.press('z')
    expect(command(page,'Attack')).to_be_visible()
    page.close()
    print('Controller-only title and both settings menus, position prompts, command wrap, targets and Stumpcrusher retry passed',flush=True)


def dialogue_and_touch(browser,errors):
    page=browser.new_page(viewport=DESKTOP)
    monitor(page,errors)
    page.add_init_script(SETTINGS)
    enter(page,'entrance',['village',21,9,'right'],conversations=['thimble:looking'])
    page.keyboard.press('z')
    expect(page.locator('#line')).to_have_text('Thimble straightens her hat.')
    expect(btn(page,'Close')).to_be_visible()
    btn(page,'Close').click()
    expect(page.locator('#dialogue')).to_be_hidden()
    enter(page,'entrance',['village',25,12,'up'])
    page.keyboard.press('z')
    while page.locator('#next').is_visible():
        page.locator('#next').click()
    for _ in range(2):
        btn(page,'No').click()
        while page.locator('#next').is_visible():
            page.locator('#next').click()
        expect(page.locator('#line')).to_have_text("But couldn't there be two dragons?")
    btn(page,'Yes').click()
    assert 'ROOOAAAR!' in drain(page)
    assert 'foxes:helped' in storage(page,DEV)['game']['conversations']
    page.close()

    touch=browser.new_page(viewport=MOBILE,has_touch=True,is_mobile=True,device_scale_factor=2)
    monitor(touch,errors)
    touch.add_init_script(SETTINGS+"""
const settings=JSON.parse(localStorage.getItem('paw-quest.chapter1.dev.settings'));
settings.textSize='extra-large';
localStorage.setItem('paw-quest.chapter1.dev.settings',JSON.stringify(settings));
""")
    enter(touch,'entrance',['woodland_entrance',25,17,'up'])
    touch.locator('#confirm').tap()
    line=touch.locator('#line')
    expect(line).to_be_visible()
    assert line.inner_text().splitlines()==[
        'East — Ranger Encampment','West — Willowbrook Village','South — Brookside Trail']
    assert line.evaluate("line=>getComputedStyle(line).whiteSpace")=='pre-line'
    capture(touch,'woodland-sign-xl-touch')
    touch.locator('#cancel').tap()
    expect(line).not_to_be_visible()
    enter(touch,'entrance',['village',21,9,'right'],conversations=['thimble:ready'])
    touch.locator('#confirm').tap()
    expect(touch.locator('#dialogue-dismiss')).to_be_visible()
    assert touch.locator('#dialogue-dismiss').evaluate("button=>getComputedStyle(button).whiteSpace")=='nowrap'
    capture(touch,'thimble-close-xl-touch')
    touch.locator('#dialogue-dismiss').tap()
    expect(touch.locator('#dialogue')).to_be_hidden()
    touch.close()
    print('Keyboard, mouse and landscape virtual touch passed for repeated dialogue, Close and formatted signs',flush=True)


def telegraphs(browser,errors):
    for index,size in enumerate(['standard','large','extra-large']):
        viewport=[DESKTOP,MOBILE,dict(width=568,height=320)][index]
        page=browser.new_page(viewport=viewport,has_touch=index>0,is_mobile=index>0)
        monitor(page,errors)
        page.add_init_script(SETTINGS+f"""
const settings=JSON.parse(localStorage.getItem('{DEV_SETTINGS}'));
settings.textSize='{size}';
localStorage.setItem('{DEV_SETTINGS}',JSON.stringify(settings));
"""+CRITICAL)
        enter(page,'guard',difficulty='easy',
              encounter=dict(zone='woodland',threshold=900,steps=0,seed=47))
        page.keyboard.press('z')
        seen_charge=False
        for _ in range(6):
            for _ in range(2):
                command(page,'Defend').click()
            command(page,'Resolve round').click()
            page.wait_for_function("""()=>document.querySelector('.production-battle').dataset.phase==='command'||
                document.querySelector('.enemy-announcement:not([hidden])')""")
            announcement=page.locator('.enemy-announcement:not([hidden])')
            if announcement.is_visible():
                lines=announcement.locator('.enemy-announcement-copy > *')
                expect(lines).to_have_text(['Stumpcrusher','Reckless Charge','Preparing special attack!'])
                assert lines.nth(1).evaluate("line=>getComputedStyle(line).fontWeight") in ('700','750','800','900')
                assert lines.evaluate_all("""lines=>lines.every((line,i)=>{
                  const bounds=line.getBoundingClientRect();
                  return bounds.left>=0&&bounds.right<=innerWidth&&bounds.bottom<=innerHeight&&
                    (!i||lines[i-1].getBoundingClientRect().bottom<=bounds.top+1);
                })""")
                assert btn(announcement,'Continue').evaluate("""button=>{
                  const bounds=button.getBoundingClientRect();
                  const battle=button.closest('.production-battle').getBoundingClientRect();
                  return bounds.bottom<=battle.bottom&&bounds.top>=battle.top&&button.contains(
                    document.elementFromPoint(bounds.left+bounds.width/2,bounds.top+bounds.height/2));
                }""")
                capture(page,'telegraph-'+size)
                btn(announcement,'Continue').click()
                seen_charge=True
                break
        assert seen_charge
        expect(command(page,'Attack')).to_be_visible()
        if index==0:
            captured_critical=False
            for _ in range(8):
                if page.locator('.battle-results').is_visible():
                    break
                for _ in range(2):
                    command(page,'Attack').click()
                    page.locator('#fighters [data-target]').first.click()
                command(page,'Resolve round').click()
                while True:
                    page.wait_for_function("""capture=>document.querySelector('.production-battle').dataset.phase!=='playback'||
                        document.querySelector('.enemy-announcement:not([hidden])')||
                        capture&&document.querySelector('#narration').textContent.includes('Critical hit')""",
                        arg=not captured_critical)
                    if not captured_critical and 'Critical hit' in page.locator('#narration').inner_text():
                        capture(page,'critical-hit')
                        captured_critical=True
                        continue
                    if not page.locator('.enemy-announcement:not([hidden])').is_visible():
                        break
                    btn(page.locator('.enemy-announcement'),'Continue').click()
            crits=page.evaluate("""()=>criticalDraws.filter(draw=>draw.label==='CRITICAL!'&&
                 draw.x>0&&draw.x<draw.width&&draw.y>0&&draw.y<draw.height)
                 .map(draw=>draw.narration)""")
            assert any('Critical hit · Halo' in line for line in crits), crits
            assert any('Critical hit · Stumpcrusher' in line for line in crits), crits
        page.close()
    print('Exact three-line attack telegraphs and bold attack at all sizes; live critical canvas feedback passed',flush=True)


def nest_and_old_edition(browser,errors):
    page=browser.new_page(viewport=DESKTOP)
    monitor(page,errors)
    page.add_init_script(SETTINGS)
    enter(page,'beetle-nest',difficulty='easy')
    for _ in range(2):
        page.keyboard.press('z')
        while page.locator('#next').is_visible():
            page.locator('#next').click()
        btn(page,'Approach the nest').click()
        expect(page.locator('#fighters .enemy-name:visible')).to_have_count(5)
        flee(page)
        save=storage(page,DEV)['game']
        assert save['scriptedDefeats']==[] and 'mightstone' not in save['treasures']
    reloaded=storage(page,DEV)['game']
    launch(page,DEV_PATH)
    btn(page,'Continue').click()
    assert storage(page,DEV)['game']['woodland']==reloaded['woodland']
    page.keyboard.press('z')
    expect(btn(page,'Approach the nest')).to_be_visible()
    page.close()
    old=browser.new_page(viewport=DESKTOP)
    monitor(old,errors)
    launch(old,'/willowbrook/')
    fixture(old,support['ORIGINAL'],'original')
    old.evaluate("""key=>{
      const saved=JSON.parse(localStorage.getItem(key));
      saved.game.bestiary=[{id:'green_slime',seen:1,defeated:1}];
      localStorage.setItem(key,JSON.stringify(saved));
    }""",support['ORIGINAL'])
    launch(old,'/willowbrook/')
    btn(old,'Continue').click()
    expect(old.locator('#world')).to_be_visible()
    old.locator('#menu').click()
    btn(old,'Bestiary').click()
    expect(old.locator('#panel')).to_contain_text('Green Slime · Seen 1 · Defeated 1')
    old.close()
    print('Beetle Nest flee, re-engagement and autosave restore; original Willowbrook boot and bestiary passed',flush=True)



def status_and_boss(browser,errors):
    page=browser.new_page(viewport=DESKTOP)
    monitor(page,errors)
    page.add_init_script(SETTINGS+PAD)
    enter(page,'entrance')
    page.locator('#menu').click()
    btn(page,'Playtest tools').click()
    btn(page,'Preview Green Bramble').click()
    for _ in range(6):
        if page.locator('#commands [data-command=wait]').is_visible():
            break
        for _ in range(2):
            command(page,'Defend').or_(command(page,'Wait')).first.click()
        command(page,'Resolve round').click()
        while True:
            page.wait_for_function("""()=>document.querySelector('.production-battle').dataset.phase!=='playback'||
                document.querySelector('.enemy-announcement:not([hidden])')""")
            announcement=page.locator('.enemy-announcement:not([hidden])')
            if not announcement.is_visible():
                break
            btn(announcement,'Continue').click()
    wait=page.locator('#commands [data-command=wait]')
    expect(wait).to_be_visible()
    move_pad_to(page,wait)
    pad(page,'down')
    expect(page.locator('#commands [data-command=flee]')).to_be_focused()
    pad(page,'down')
    expect(command(page,'Auto Attack')).to_be_focused()
    pad(page,'down')
    attack=page.locator('#commands [data-command=attack]')
    expect(attack).to_be_focused()
    expect(attack).to_have_attribute('aria-disabled','true')
    pad(page,'confirm')
    expect(attack).to_be_focused()
    btn(page,'End preview').click()
    enter(page,'cave-gaunt',difficulty='easy')
    page.keyboard.press('ArrowUp')
    expect(page.locator('#line')).to_contain_text('Halo spots a Flying Wibble')
    drain(page)
    expect(page.locator('#commands [data-command=flee]')).to_have_attribute('aria-disabled','true')
    assert page.locator('#commands [data-command=auto]').count()==0
    page.close()
    print('Controller traverses the replaced Wait command and rejects disabled Attack; Gaunt escape remains locked',flush=True)

def audio(browser,errors):
    page=browser.new_page(viewport=DESKTOP)
    monitor(page,errors)
    page.add_init_script(AUDIO+"""
localStorage.setItem('paw-quest.chapter1.dev.settings',JSON.stringify({
    battleSpeed:3,enemyAnnouncements:'quick',encounterIntroduction:'classic',
    reducedMotion:true,musicVolume:50,effectsVolume:70
}));
""")
    enter(page,'entrance',['woodland_entrance',25,17,'right'],difficulty='easy',
          encounter=dict(zone='woodland',threshold=1,steps=0,seed=42,trailQuarter=2))
    page.wait_for_function("fieldLoops.some(item=>item.gain?.gain.value>.45&& !item.stopped)")
    page.keyboard.press('ArrowRight')
    expect(command(page,'Attack')).to_be_visible()
    page.wait_for_function("""()=>fieldLoops.every(item=>item.stopped&&item.gain.gain.value===0)&&
        battleMedia.some(({element})=>element.currentSrc.includes('battle_forest_blended')&&!element.paused)""")
    print('Real Web Audio woodland loop released on ordinary battle entry; measuring a 110-second battle',flush=True)
    started=time.monotonic()
    positions=[]
    for _ in range(22):
        page.wait_for_timeout(5000)
        assert page.evaluate("fieldLoops.every(item=>item.stopped&&item.gain.gain.value===0)")
        positions.append(page.evaluate("""battleMedia.find(({element})=>
            element.currentSrc.includes('battle_forest_blended')&&!element.paused).element.currentTime"""))
    assert time.monotonic()-started>=110 and any(b<a for a,b in zip(positions,positions[1:])),positions
    flee(page)
    page.wait_for_function("fieldLoops.some(item=>!item.stopped&&item.gain.gain.value>.45)")
    for direction in ['Right']*9+['Left']*9+['Right']*9:
        if command(page,'Attack').is_visible():
            break
        page.keyboard.press('Arrow'+direction)
        page.wait_for_timeout(240)
    expect(command(page,'Attack')).to_be_visible()
    page.wait_for_function("fieldLoops.every(item=>item.stopped&&item.gain.gain.value===0)")
    flee(page)
    page.wait_for_function("fieldLoops.some(item=>!item.stopped&&item.gain.gain.value>.45)")
    enter(page,'escort')
    page.wait_for_function("""()=>battleMedia.some(({element,node})=>
      element.currentSrc.includes('willowbrook_a_place_called_home')&&gainRoutes.get(node)?.gain.value>.45)""")
    page.keyboard.press('z')
    for _ in range(50):
        if 'Halo has joined your party!' in page.locator('#line').inner_text():
            break
        page.locator('#next').click()
    expect(page.locator('#line')).to_have_text('Halo has joined your party!')
    assert page.evaluate("toneStarts.filter(note=>note.freq>1000).length")>=1
    assert page.evaluate("""()=>battleMedia.some(({element,node})=>
      element.currentSrc.includes('willowbrook_a_place_called_home')&&
      Math.abs(gainRoutes.get(node).gain.value-.36)<.001)""")
    capture(page,'halo-recruitment')
    page.wait_for_function("""()=>battleMedia.some(({element,node})=>
      element.currentSrc.includes('willowbrook_a_place_called_home')&&gainRoutes.get(node)?.gain.value>.45)""")
    page.close()
    print('110 seconds across real looping production music; consecutive battles, returns and Halo fanfare scheduling passed',flush=True)


if __name__=='__main__':
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        errors=[]
        if '--audio-only' in sys.argv:
            audio(browser,errors)
        elif '--combat-extras' in sys.argv:
            status_and_boss(browser,errors)
        elif '--visual-only' in sys.argv:
            telegraphs(browser,errors)
        else:
            controller(browser,errors)
            dialogue_and_touch(browser,errors)
            telegraphs(browser,errors)
            nest_and_old_edition(browser,errors)
            status_and_boss(browser,errors)
        browser.close()
        assert not errors,errors
