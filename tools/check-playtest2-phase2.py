"""Verify Phase 2 in Chromium. Run npm run dev before running this script."""
import argparse
import json
import os
from pathlib import Path
import runpy

from playwright.sync_api import expect, sync_playwright

phase1=runpy.run_path(str(Path(__file__).with_name('check-playtest2-phase1.py')))
btn, capture, command, drain, enter, launch, monitor, pad, storage=(
    phase1[name] for name in ('btn','capture','command','drain','enter','launch','monitor','pad','storage'))
DEV, DEV_PATH, DEV_SETTINGS, PAD=(
    phase1[name] for name in ('DEV','DEV_PATH','DEV_SETTINGS','PAD'))

CAPTURE_CLOCK="""
const read=performance.now.bind(performance), raf=requestAnimationFrame.bind(window);
let frozen=null, offset=0;
const now=()=>frozen??read()+offset;
performance.now=now;
window.requestAnimationFrame=callback=>raf(()=>callback(now()));
window.pawCaptureClock={
  freeze(){frozen=now();},
  advance(ms){frozen+=ms;},
  resume(){offset=frozen-read();frozen=null;},
};
"""

def settings(page, **overrides):
    prefs=dict(textSize='standard',palette='standard',reducedMotion=False,musicMuted=True,
               effectsMuted=True,battleSpeed=3,encounterIntroduction='classic')
    page.add_init_script(f'localStorage.setItem({json.dumps(DEV_SETTINGS)},{json.dumps(json.dumps(prefs | overrides))})')

def menu(page, name, touch=False):
    control=page.locator('[data-action=menu]' if touch else '#menu')
    control.tap() if touch else control.click()
    choice=btn(page,name)
    choice.tap() if touch else choice.click()

def select_party(page,name,touch=False):
    choice=page.locator('.party-cards button').filter(has_text=name)
    choice.tap() if touch else choice.click()

def portrait(page, expression):
    area=page.locator('.party-artwork')
    expect(area.locator('img')).to_be_visible()
    expect(area.locator('.portrait-picker span')).to_have_text(expression)
    area.locator('img').evaluate('image=>image.decode()')

def next_to(page, message):
    for _ in range(80):
        if message in page.locator('#line').inner_text():
            return
        page.locator('#next').click()
    raise AssertionError(message)

def activate(page):
    page.wait_for_timeout(230)
    page.keyboard.press('z')

def interfaces(browser, errors):
    page=browser.new_page(viewport=dict(width=1280,height=720))
    monitor(page,errors)
    settings(page,reducedMotion=True)
    page.add_init_script(PAD)
    enter(page,'rangers')
    menu(page,'Party')
    assert '/overworld/' in page.locator('.party-cards img').first.get_attribute('src')
    select_party(page,'Lyra')
    portrait(page,'Neutral')
    capture(page,'character-neutral')
    expect(btn(page,'Previous expression')).to_be_focused()
    pad(page,'right')
    expect(btn(page,'Next expression')).to_be_focused()
    pad(page,'confirm')
    portrait(page,'Annoyed')
    capture(page,'character-expression')
    page.keyboard.press('ArrowLeft')
    expect(btn(page,'Previous expression')).to_be_focused()
    page.keyboard.press('Enter')
    portrait(page,'Neutral')
    btn(page,'Next expression').click()
    btn(page,'Next character').click()
    portrait(page,'Neutral')
    expect(btn(page,'Next character')).to_be_focused()
    pad(page,'left')
    expect(btn(page,'Previous character')).to_be_focused()
    pad(page,'confirm')
    portrait(page,'Neutral')
    page.keyboard.press('Escape')
    expect(page.locator('.party-cards button').filter(has_text='Lyra')).to_be_focused()
    btn(page,'Back').click()
    btn(page,'Journal').click()
    detail=page.locator('.journal-detail')
    expect(detail).to_contain_text('Active')
    expect(detail).to_contain_text('Gaunt’s cave')
    capture(page,'journal-active')
    pad(page,'right')
    pad(page,'confirm')
    expect(detail).to_contain_text('Completed')
    expect(detail).to_contain_text('returned to Elder Whiskerpaw')
    capture(page,'journal-completed')
    page.close()

    page=browser.new_page(viewport=dict(width=568,height=320),has_touch=True,is_mobile=True)
    monitor(page,errors)
    settings(page,textSize='extra-large',palette='high-contrast',reducedMotion=True)
    enter(page,'rangers')
    menu(page,'Party',touch=True)
    select_party(page,'Halo',touch=True)
    portrait(page,'Neutral')
    expect(page.locator('html')).to_have_attribute('data-text-size','extra-large')
    speed=page.get_by_text('Speed',exact=True)
    assert speed.evaluate('node=>node.offsetHeight<=parseFloat(getComputedStyle(node).lineHeight)+1')
    assert page.locator('#panel').evaluate('node=>node.scrollWidth===node.clientWidth')
    capture(page,'character-extra-large-touch')
    def direction(name):
        page.locator('.touch-left [data-dir='+name+']').tap()
    direction('right')
    direction('right')
    stats=page.get_by_role('region',name='Statistics and progression')
    expect(stats).to_be_focused()
    direction('down')
    assert stats.evaluate('node=>node.scrollTop')>0
    btn(page,'Previous expression').tap()
    portrait(page,'Worried')
    btn(page,'Back').tap()
    btn(page,'Back').tap()
    btn(page,'Journal').tap()
    btn(page,'Help Halo').tap()
    expect(page.locator('.journal-detail')).to_contain_text('Completed')
    page.close()

def village(browser, errors):
    page=browser.new_page(viewport=dict(width=1280,height=720))
    monitor(page,errors)
    settings(page)
    enter(page,'opening',['village',24,23,'down'],quest='tipped')
    capture(page,'halo-bush')
    activate(page)
    next_to(page,'cautiously emerges')
    capture(page,'halo-emergence')
    drain(page)
    assert storage(page,DEV)['game']['quest']=='escort'
    launch(page,DEV_PATH)
    btn(page,'Continue').click()
    assert storage(page,DEV)['game']['followers'][0]['id']=='halo'

    enter(page,'escort',['elder',6,3,'up'])
    activate(page)
    next_to(page,'basics of adventuring')
    expect(btn(page,'Yes, please!')).to_be_visible()
    capture(page,'whiskerpaw-chair-before')
    btn(page,'Yes, please!').click()
    page.wait_for_timeout(300)
    expect(page.locator('#notice')).not_to_contain_text("Couldn't save")
    capture(page,'whiskerpaw-chair-walking')
    expect(page.locator('#line')).to_contain_text('settles comfortably')
    capture(page,'whiskerpaw-chair-arrival')
    drain(page)
    saved=storage(page,DEV)['game']
    assert saved['quest']=='ready' and saved['opening']['tutorial']=='completed'
    assert saved['npcPositions']['elder']['elder']['x']>=8
    launch(page,DEV_PATH)
    btn(page,'Continue').click()
    expect(page.locator('#dialogue')).to_be_hidden()

    depleted=[hero | {'hp':hero['hp']-5,'mp':hero['mp']-2} for hero in saved['party']]
    for ending in ('stop','win'):
        enter(page,'entrance',['village',45,14,'right'],party=depleted,
              opening=saved['opening'] | {'buckCleared':False})
        old=storage(page,DEV)['game']
        activate(page)
        next_to(page,'practice round')
        btn(page,'Practice with Buck').click()
        drain(page)
        expect(command(page,'End Practice')).to_be_visible()
        expect(page.locator('.production-battle')).to_contain_text('Practice with Buck')
        if ending=='stop':
            capture(page,'buck-practice')
            command(page,'Defend').click()
            expect(page.locator('#commands h2')).to_have_text('Halo')
            command(page,'End Practice').click()
            expect(page.locator('#line')).to_contain_text('Knowing when to stop')
        else:
            command(page,'Abilities').click()
            page.locator('[data-special=sweeping_slash]').click()
            command(page,'Confirm Sweeping Slash').click()
            command(page,'Defend').click()
            command(page,'Resolve round').click()
            expect(command(page,'Attack')).to_be_visible()
            for _ in range(8):
                for _ in range(2):
                    if not command(page,'Attack').is_visible():
                        break
                    command(page,'Attack').click()
                    page.locator('[data-target=enemy_0]').click()
                command(page,'Resolve round').click()
                page.wait_for_function("""()=>['command','result'].includes(
                    document.querySelector('.production-battle').dataset.phase)""")
                if page.locator('.battle-results').is_visible():
                    break
            result=page.locator('.battle-results')
            expect(result).to_contain_text('Practice complete')
            assert 'XP' not in result.inner_text()
            btn(result,'Continue').click()
            expect(page.locator('#line')).to_contain_text('Nicely done')
        drain(page)
        now=storage(page,DEV)['game']
        assert now['opening']['buckCleared']
        for property in ('party','bestiary','checkpoint','encounter','scriptedDefeats'):
            assert now[property]==old[property],property
        page.keyboard.press('ArrowRight')
        expect(page.locator('#location')).to_have_text('Woodland Entrance')
    enter(page,'escort',['elder',6,3,'up'])
    activate(page)
    next_to(page,'basics of adventuring')
    btn(page,"I think I'm ready!").click()
    drain(page)
    skipped=storage(page,DEV)['game']
    assert skipped['quest']=='ready' and skipped['opening']['tutorial']=='declined'
    assert 'elder' not in skipped.get('npcPositions',{})
    page.close()

def further_along(browser,errors):
    page=browser.new_page(viewport=dict(width=1280,height=720))
    monitor(page,errors)
    settings(page)
    page.add_init_script(CAPTURE_CLOCK)
    enter(page,'entrance',['brookside_trail',17,21,'down'])
    capture(page,'fallen-tree-before')
    activate(page)
    next_to(page,'blocking the whole trail')
    page.evaluate('pawCaptureClock.freeze()')
    page.locator('#next').click()
    for interval,frame in [(240,'ascent'),(700,'spin'),(640,'landing')]:
        page.evaluate('ms=>pawCaptureClock.advance(ms)',interval)
        page.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
        capture(page,'fallen-tree-flight-'+frame)
    page.evaluate('pawCaptureClock.resume()')
    drain(page)
    assert 'fallen-tree' in storage(page,DEV)['game']['woodland']['flags']
    capture(page,'fallen-tree-cleared')
    launch(page,DEV_PATH)
    btn(page,'Continue').click()
    page.keyboard.press('ArrowDown')
    expect(page.locator('#dialogue')).to_be_hidden()
    page.close()

    page=browser.new_page(viewport=dict(width=1100,height=620))
    monitor(page,errors)
    settings(page,reducedMotion=True)
    enter(page,'guard')
    page.evaluate("""key=>{
        const saved=JSON.parse(localStorage.getItem(key));
        for(const hero of saved.game.party)hero.xp=1499;
        localStorage.setItem(key,JSON.stringify(saved));
      }""",DEV)
    launch(page,DEV_PATH)
    btn(page,'Continue').click()
    activate(page)
    for _ in range(12):
        command(page,'Auto Attack').click()
        page.wait_for_function("""()=>['command','result'].includes(
          document.querySelector('.production-battle').dataset.phase)""")
        if page.locator('.battle-results').is_visible():
            break
    result=page.locator('.battle-results')
    for _ in range(6):
        if result.locator('.level-portrait-dialogue').count():
            break
        btn(result,'Next').click()
    expect(result.locator('.level-portrait-dialogue')).to_be_visible()
    assert '/happy.png' in result.locator('.level-portrait-dialogue').get_attribute('src')
    capture(page,'happy-level-up')
    page.close()

def transitions(browser,errors):
    routes=[
        ('village',45,14,'right','Woodland Entrance'),
        ('woodland_entrance',46,30,'right','Gathering Grounds'),
        ('brookside_trail',46,20,'right','Gathering Grounds'),
        ('ranger_encampment',13,22,'down','Gathering Grounds'),
        ('gathering_grounds',26,36,'down','Deep Woodland'),
        ('beaver_workshop',1,13,'left','Gathering Grounds'),
        ('hidden_hollow',11,1,'up','Gathering Grounds'),
        ('deep_woodland',48,19,'right','Rocky Foothills'),
        ('rocky_foothills',36,28,'right','Gaunt’s Cave'),
    ]
    page=browser.new_page(viewport=dict(width=1080,height=610))
    monitor(page,errors)
    settings(page,reducedMotion=True)
    for map_id,x,y,direction,destination in routes:
        enter(page,'rangers',[map_id,x,y,direction])
        capture(page,'boundary-'+map_id.replace('_','-'))
        page.keyboard.press('Arrow'+direction.title())
        expect(page.locator('#location')).to_contain_text(destination)
    enter(page,'guard-cleared')
    assert 'guard_boar' in storage(page,DEV)['game']['scriptedDefeats']
    enter(page,'cave-return')
    enter(page,'complete')
    menu(page,'Journal')
    expect(page.locator('.journal-list')).to_contain_text('Chapter 1 complete')
    launch(page,'/willowbrook/')
    page.close()

def main():
    suites={suite.__name__:suite for suite in (interfaces,village,further_along,transitions)}
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--suite',choices=suites)
    args=parser.parse_args()
    errors=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                  args=['--no-sandbox','--disable-dev-shm-usage'])
        for suite in ([suites[args.suite]] if args.suite else suites.values()):
            suite(browser,errors)
            print(suite.__name__+' passed',flush=True)
        browser.close()
    assert not errors,errors

if __name__=='__main__':
    main()
