"""Exercise the release UI in Chromium. Start npm run dev first."""
import io
import json
import os
from pathlib import Path
import runpy

from PIL import Image
from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
audit = runpy.run_path(str(ROOT / 'design/visual-audit/scripts/capture-regions.py'))
enter, launch, monitor, btn, drain, storage = (audit[k] for k in
    ('enter', 'launch', 'monitor', 'btn', 'drain', 'storage'))
NORMAL = audit['NORMAL']
OUTPUT = os.environ.get('PAW_QUEST_CAPTURE')
PAD = """window.padButtons=[];
navigator.getGamepads=()=>[{index:0,connected:true,mapping:'standard',axes:[0,0],
  buttons:Array.from({length:17},(_,i)=>({pressed:!!window.padButtons[i]}))}];
performance.setResourceTimingBufferSize(1200);
window.endingGain=null;
window.effectStarts=0;
const endpoints=new WeakMap(), connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(output,...args){
  if(this instanceof AudioBufferSourceNode && output instanceof GainNode)endpoints.set(this,output.gain);
  return connect.call(this,output,...args);
};
const start=AudioBufferSourceNode.prototype.start;
AudioBufferSourceNode.prototype.start=function(...args){
  if(this.loop&&Math.abs(this.loopEnd-17.14548753)<.001)window.endingGain=endpoints.get(this);
  return start.apply(this,args);
};
const effect=OscillatorNode.prototype.start;
OscillatorNode.prototype.start=function(...args){effectStarts++;return effect.apply(this,args);};"""


def shot(page, name):
    if OUTPUT:
        root = Path(OUTPUT)
        root.mkdir(parents=True, exist_ok=True)
        with Image.open(io.BytesIO(page.screenshot(scale='css'))) as image:
            image.thumbnail((1024, 720))
            image.save(root / (name + '.webp'), quality=84)


def panel(page, mode):
    expect(page.locator('#panel')).to_have_attribute('data-mode', mode)


def art(page, width):
    page.wait_for_function("""width=>Array.from(document.querySelectorAll('#panel img'))
      .some(img=>img.complete && img.naturalWidth===width)""", arg=width)


def game(page):
    return storage(page, NORMAL)['game']


def pad(page, number):
    page.evaluate('number=>padButtons[number]=true', number)
    page.wait_for_timeout(100)
    page.evaluate('number=>padButtons[number]=false', number)
    page.wait_for_timeout(100)


def map_viewer(page, name, touch=False, controller=False):
    expect(page.locator('#prompt')).to_have_text('Map table')
    shot(page, name + '-desk')
    if touch:
        page.locator("#confirm").tap()
    elif controller:
        pad(page, 0)
    else:
        page.keyboard.press('Enter')
    assert 'A map shows the brook' in page.locator('#line').inner_text()
    shot(page, name + '-description')
    drain(page, touch=touch)
    panel(page, 'regional-map')
    art(page, 1536)
    expect(btn(page, 'Close Map')).to_be_focused()
    position = game(page)
    shot(page, name + '-map')
    btn(page, 'Zoom In').tap() if touch else btn(page, 'Zoom In').click()
    surface = page.locator('.regional-map-viewport')
    assert surface.evaluate('(e)=>e.scrollHeight > e.clientHeight')
    top = surface.evaluate('(e)=>e.scrollTop')
    if not touch:
        page.keyboard.press('ArrowDown')
        pad(page, 13)
    else:
        # Send a native touch scroll to the zoomed illustration.
        box = surface.bounding_box()
        x, y = int(box['x'] + box['width']/2), int(box['y'] + box['height']/2)
        client = page.context.new_cdp_session(page)
        for kind, offset in [('touchStart', 0), ('touchMove', 35), ('touchMove', 85), ('touchEnd', None)]:
            points = [] if offset is None else [{'x': x, 'y': y - offset}]
            client.send('Input.dispatchTouchEvent', {'type': kind, 'touchPoints': points})
        client.detach()
    page.wait_for_function('top=>document.querySelector(".regional-map-viewport").scrollTop > top', arg=top)
    shot(page, name + '-zoom')
    if touch:
        btn(page, 'Fit Map').tap()
        btn(page, 'Close Map').tap()
    elif controller:
        pad(page, 0)
        expect(btn(page, 'Zoom In')).to_be_focused()
        pad(page, 1)
    else:
        page.keyboard.press('Enter')
        expect(btn(page, 'Zoom In')).to_be_focused()
        page.keyboard.press('Escape')
    expect(page.locator('#panel')).to_be_hidden()
    assert game(page) == position


def bedtime(page, name, touch=False, failure=False):
    expect(page.locator('#prompt')).to_have_text('Lyra’s bed')
    page.keyboard.press('Enter')
    btn(page, 'Go to sleep — End Chapter 1').tap() if touch else btn(page, 'Go to sleep — End Chapter 1').click()
    btn(page, 'Yes').tap() if touch else btn(page, 'Yes').click()
    assert drain(page, touch=touch)
    if failure:
        panel(page, 'completion-save')
        return
    panel(page, 'chapter-complete')
    art(page, 1672)
    expect(page.get_by_role('heading', name='Chapter 1 Complete!')).to_be_visible()
    expect(btn(page, 'Continue Exploring')).to_be_focused()
    completed = game(page)
    assert completed['finale'] == 'complete'
    assert completed['mapId'] == 'home'
    assert '1' in completed['playtime']['completedChapters']
    shot(page, name)
    return completed


def wide_lane(page, touch=False):
    enter(page, 'deep-first', ['woodland_entrance', 46, 13, 'right'], reducedMotion=True)
    move = (lambda direction: page.locator(f'[data-dir="{direction}"]').tap()) if touch else (
        lambda direction: pad(page, 15 if direction == 'right' else 14))
    move('right')
    expect(page.locator("#location")).to_have_text("Ranger Encampment")
    arrival = game(page)
    assert [arrival[name] for name in ('mapId', 'x', 'y', 'facing')] == ['ranger_encampment', 1, 13, 'right']
    shot(page, 'touch-wide-arrival' if touch else 'controller-wide-arrival')
    move('left')
    expect(page.locator("#location")).to_have_text("Woodland Entrance")
    arrival = game(page)
    assert [arrival[name] for name in ('mapId', 'x', 'y', 'facing')] == ['woodland_entrance', 46, 13, 'left']


def desktop(page):
    launch(page, '/chapter1/')
    expect(btn(page, 'View Ending')).to_have_count(0)
    page.evaluate('key=>localStorage.setItem(key,JSON.stringify({game:{finale:"complete"}}))',
                  NORMAL.removesuffix('auto') + '3')
    launch(page, '/chapter1/')
    expect(btn(page, 'View Ending')).to_have_count(0)
    wide_lane(page)
    enter(page, 'escort', ['elder', 3, 5, 'up'], reducedMotion=True)
    map_viewer(page, 'desktop')
    enter(page, 'purified', ['home', 2, 3, 'up'], {'finale': 'bedtime'}, musicMuted=False, musicVolume=35, effectsMuted=False)
    completed = bedtime(page, 'desktop-ending')
    page.wait_for_function("""performance.getEntriesByType('resource').some(
      entry=>entry.name.endsWith('/paws_of_triumph.mp3'))""", timeout=15000)
    page.wait_for_function('endingGain && Math.abs(endingGain.value - .35) < .001')
    assert page.evaluate('effectStarts') >= 2
    pad(page, 13)
    expect(btn(page, 'Save Game')).to_be_focused()
    shot(page, 'controller-focus')
    pad(page, 0)
    panel(page, 'save')
    shot(page, 'ending-save')
    page.keyboard.press('Escape')
    panel(page, 'chapter-complete')
    btn(page, 'Save Game').click()
    btn(page, 'Save to Slot 1').click()
    panel(page, 'chapter-complete')
    manual = storage(page, NORMAL.removesuffix('auto') + '1')
    assert manual['game']['finale'] == 'complete'
    btn(page, 'Save Game').click()
    btn(page, 'Save to Slot 1').click()
    panel(page, 'overwrite')
    page.keyboard.press('Escape')
    panel(page, 'chapter-complete')
    btn(page, 'Save Game').click()
    btn(page, 'Save to Slot 1').click()
    btn(page, 'Replace Save').click()
    panel(page, 'chapter-complete')
    btn(page, 'Save Game').click()
    with page.expect_download() as download:
        btn(page, 'Export active game').click()
    exported = json.loads(download.value.path().read_text())
    assert exported['game']['party'] == completed['party']
    page.keyboard.press('Escape')
    btn(page, 'Return to Title').click()
    panel(page, 'ending-title')
    shot(page, 'return-to-title-confirm')
    btn(page, 'Return to Title').click()
    shot(page, 'title-view-ending')
    before = page.evaluate('JSON.stringify(localStorage)')
    btn(page, 'View Ending').click()
    panel(page, 'ending-replay')
    art(page, 1672)
    expect(btn(page, 'Continue Exploring')).to_have_count(0)
    expect(btn(page, 'Save Game')).to_have_count(0)
    shot(page, 'ending-replay')
    page.keyboard.press('Escape')
    expect(btn(page, 'View Ending')).to_be_focused()
    assert page.evaluate('JSON.stringify(localStorage)') == before
    btn(page, 'Continue').click()
    expect(page.locator('#panel')).to_be_hidden()
    assert game(page)['finale'] == 'complete'
    page.keyboard.press('Enter')
    assert 'Go to sleep — End Chapter 1' not in page.locator('#screen').inner_text()
    btn(page, 'No').click()
    expect(page.locator('#dialogue')).to_be_hidden()
    enter(page, 'complete', ['elder', 3, 5, 'up'], reducedMotion=True)
    map_viewer(page, 'post-completion', controller=True)
    # An older, still-valid completed manual slot remains eligible even if a
    # different playthrough has since replaced autosave.
    page.evaluate('''([auto, one, two])=>{
        const record=JSON.parse(localStorage.getItem(one));
        delete record.game.playtime;
        localStorage.setItem(two,JSON.stringify(record));
        localStorage.removeItem(one);
        const save=JSON.parse(localStorage.getItem(auto));
        save.game.finale='escort';
        localStorage.setItem(auto,JSON.stringify(save));
    }''', [NORMAL, NORMAL.removesuffix('auto') + '1', NORMAL.removesuffix('auto') + '2'])
    launch(page, '/chapter1/')
    expect(btn(page, 'View Ending')).to_be_visible()
    btn(page, 'Load').click()
    btn(page, 'Load Slot 2').click()
    expect(page.locator('#panel')).to_be_hidden()
    expect(page.locator('#location')).to_have_text('Lyra’s home')
    return exported


def imported(page, exported):
    launch(page, '/chapter1/')
    expect(btn(page, 'View Ending')).to_have_count(0)
    btn(page, 'Load').click()
    exported['game'].pop('playtime', None)
    page.locator('input[type=file]').set_input_files(
        {'name': 'older-completed.json', 'mimeType': 'application/json', 'buffer': json.dumps(exported).encode()})
    expect(page.locator('#world')).to_be_visible()
    expect(page.locator('#panel')).to_be_hidden()
    page.locator('#menu').click()
    btn(page, 'Title Screen').click()
    btn(page, 'Return to Title').click()
    expect(btn(page, 'View Ending')).to_be_visible()


def storage_failure(page):
    enter(page, 'purified', ['home', 2, 3, 'up'], {'finale': 'bedtime'}, reducedMotion=True)
    page.evaluate('''key=>{
        const write=Storage.prototype.setItem;
        window.rejectAutosave=true;
        Storage.prototype.setItem=function(name,value){
            if(window.rejectAutosave&&name===key)throw new DOMException('Full','QuotaExceededError');
            return write.call(this,name,value);
        }
    }''', NORMAL)
    bedtime(page, 'failure', failure=True)
    assert game(page)['finale'] == 'bedtime'
    shot(page, 'autosave-recovery')
    with page.expect_download() as download:
        btn(page, 'Export Completed Game').click()
    assert json.loads(download.value.path().read_text())['game']['finale'] == 'complete'
    btn(page, 'Retry Autosave').click()
    panel(page, 'completion-save')
    page.evaluate('window.rejectAutosave=false')
    btn(page, 'Retry Autosave').click()
    panel(page, 'chapter-complete')
    assert game(page)['finale'] == 'complete'


def mobile(page):
    wide_lane(page, touch=True)
    enter(page, 'complete', ['elder', 3, 5, 'up'],
          textSize='extra-large', palette='high-contrast', reducedMotion=True)
    map_viewer(page, 'touch', touch=True)
    enter(page, 'purified', ['home', 2, 3, 'up'], {'finale': 'bedtime'},
          textSize='extra-large', palette='high-contrast', reducedMotion=True)
    bedtime(page, 'touch-extra-large-high-contrast-ending', touch=True)
    page.wait_for_function('endingGain && endingGain.value === 0')
    assert page.evaluate('effectStarts') == 0
    assert page.locator('.chapter-ending-copy').evaluate("el=>getComputedStyle(el).animationName") == 'none'
    for name in ['Continue Exploring', 'Save Game', 'Return to Title']:
        box = btn(page, name).bounding_box()
        assert box and box['height'] >= 39, (name, box)
    btn(page, 'Save Game').tap()
    panel(page, 'save')
    btn(page, 'Save to Slot 3').tap()
    panel(page, 'chapter-complete')
    assert storage(page, NORMAL.removesuffix('auto') + '3')['game']['finale'] == 'complete'
    btn(page, 'Return to Title').tap()
    panel(page, 'ending-title')
    btn(page, 'Back').tap()
    panel(page, 'chapter-complete')
    btn(page, 'Continue Exploring').tap()
    expect(page.locator('#panel')).to_be_hidden()
    shot(page, 'touch-continued-exploration')
    enter(page, 'purified', ['home', 2, 3, 'up'], {'finale': 'bedtime'},
          textSize='large', reducedMotion=True)
    bedtime(page, 'touch-large-ending', touch=True)


def main():
    risk = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'), args=['--no-sandbox'])
        for name in ('desktop', 'imported', 'mobile', 'storage_failure'):
            cfg = dict(viewport={'width': 1280, 'height': 720}, accept_downloads=True)
            if name == 'mobile':
                cfg.update(viewport={'width': 844, 'height': 390}, has_touch=True, is_mobile=True,
                           device_scale_factor=1, reduced_motion='reduce')
            page = browser.new_page(**cfg)
            monitor(page, risk)
            page.on('console', lambda msg: risk.append(msg.text) if msg.type == 'error' else None)
            page.add_init_script(PAD)
            if name == 'desktop':
                exported = desktop(page)
            elif name == 'imported':
                imported(page, exported)
            elif name == 'mobile':
                mobile(page)
            else:
                storage_failure(page)
            print(name, 'passed', flush=True)
            page.close()
    assert not risk, risk


if __name__ == '__main__':
    main()
