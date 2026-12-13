"""Capture and compare the running Batch 1 candidate and its main baseline.

Start the candidate and baseline HTTP servers on separate origins. The script
uses isolated production Continue slots and writes raw screenshots and checks
to the supplied output directory. Requires Playwright, Chromium and Pillow.
"""
import argparse
import base64
import hashlib
import json
import os
from pathlib import Path
import runpy
import statistics

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
AUDIT_SCRIPT = ROOT / 'design/visual-audit/scripts/capture-regions.py'
audit = runpy.run_path(str(AUDIT_SCRIPT))
fixture, btn, monitor, set_preferences = (
    audit[name] for name in ('fixture', 'btn', 'monitor', 'set_preferences')
)
normal, original = audit['NORMAL'], audit['ORIGINAL']
ASSET_PATH = '/assets/mode-d/chapter1/'
DESKTOP = dict(width=1280, height=720)
PHONE = dict(width=844, height=390)

SCENES = {
    'entrance-west': ('entrance', ('woodland_entrance', 7, 17, 'right'), {}),
    'entrance-crossroads': ('entrance', ('woodland_entrance', 24, 16, 'right'), {}),
    'sun-rock': ('entrance', ('woodland_entrance', 33, 19, 'down'), {}),
    'berry-ripe': ('entrance', ('brookside_trail', 15, 18, 'left'), {}),
    'berry-harvested': ('entrance', ('brookside_trail', 15, 18, 'left'),
                        {'woodland': {'flags': [], 'harvested': ['B04']}}),
    'spiritstone-guarded': ('guard', ('brookside_trail', 13, 29, 'down'), {}),
    'spiritstone-available': ('guard-cleared', ('brookside_trail', 11, 32, 'down'), {}),
    'spiritstone-collected': ('stone-collected', ('brookside_trail', 11, 32, 'down'), {}),
    'mightstone-guarded': ('beetle-nest', ('rocky_foothills', 18, 35, 'down'), {}),
    'mightstone-available': ('nest-victory', ('rocky_foothills', 18, 38, 'down'), {}),
    'mightstone-collected': ('nest-repeat', ('rocky_foothills', 18, 38, 'down'), {}),
    'deep-woodland': ('deep-first', ('deep_woodland', 11, 9, 'down'), {}),
    'overlook': ('overlook-first', ('rocky_foothills', 34, 29, 'down'), {}),
    'cave-entrance': ('cave-inner', ('gaunts_cave', 12, 29, 'up'), {}),
    'cave-interior': ('cave-inner', ('gaunts_cave', 13, 18, 'left'), {}),
    'cave-shrine': ('cave-shrine', ('gaunts_cave', 28, 17, 'right'), {}),
}
ATMOSPHERE = ('entrance-west', 'deep-woodland', 'overlook', 'cave-entrance', 'cave-interior')
MOBILE = ('entrance-west', 'berry-ripe', 'berry-harvested',
          'spiritstone-available', 'mightstone-available', 'cave-interior')


def load_scene(page, enter, name, purified=False):
    profile, pose, state = SCENES[name]
    patch = state | ({'radiantUnlocked': True, 'finale': 'escort'} if purified else {})
    enter(page, profile, pose, patch, reducedMotion=True)
    if purified:
        assert audit['storage'](page, normal)['game']['radiantUnlocked'] is True


def capture(page, directory, name, selector='#screen'):
    page.locator(selector).screenshot(path=directory / (name + '.png'), scale='css')


def cadence(page):
    samples = page.evaluate('''async () => {
      const frames = [];
      return await new Promise(resolve => {
        function sample(time) {
          frames.push(time);
          if (frames.length < 91) requestAnimationFrame(sample);
          else resolve(frames.slice(1).map((now, index) => now - frames[index]));
        }
        requestAnimationFrame(sample);
      });
    }''')
    return dict(median_ms=round(statistics.median(samples), 2),
                p95_ms=round(sorted(samples)[85], 2), count=len(samples))


def field_digests(page, key, *, redesigned, compare_purification=False):
    # Freeze the production painter's timestamp and omit the moving cast. The
    # production screenshots above still include the real cast and interface.
    frames = page.evaluate("""async ({key,redesigned,comparePurification}) => {
      const {createPainter} = await import('/src/ui/willowbrook-art.js');
      const {mapForState} = await import('/src/engine/willowbrook.js');
      const canvas = document.createElement('canvas');
      canvas.width = 768;
      canvas.height = 432;
      const paint = await createPainter(canvas,{modeD:true,smooth:true,outdoors:redesigned});
      const game = JSON.parse(localStorage.getItem(key)).game;
      const states = comparePurification ? [false,true] : [Boolean(game.radiantUnlocked)];
      return states.map(radiantUnlocked => {
        const state = {...game,radiantUnlocked};
        paint(mapForState(state),state,state.x,state.y,[],1000,null,0,true);
        return canvas.toDataURL().split(',')[1];
      });
    }""", {'key': key, 'redesigned': redesigned, 'comparePurification': compare_purification})
    return [hashlib.sha256(base64.b64decode(frame)).hexdigest() for frame in frames]


def verification(page, enter, output):
    for name in SCENES:
        load_scene(page, enter, name)
        capture(page, output, name)
    same = {}
    for name in (*ATMOSPHERE, 'cave-shrine'):
        load_scene(page, enter, name)
        if name in ATMOSPHERE:
            before, after = field_digests(page, normal, redesigned=True, compare_purification=True)
            same[name] = before == after
        load_scene(page, enter, name, purified=True)
        capture(page, output, name + '-purified')

    enter(page, 'cave-gaunt', ['gaunts_cave', 18, 11, 'up'], reducedMotion=True)
    page.keyboard.press('ArrowUp')
    expect(page.locator('#line')).to_contain_text('Halo spots a Flying Wibble')
    capture(page, output, 'cave-chamber')
    enter(page, 'cave-inner', ['gaunts_cave', 18, 6, 'up'],
          {'radiantUnlocked': True, 'finale': 'escort'}, reducedMotion=True)
    capture(page, output, 'cave-chamber-purified')

    load_scene(page, enter, 'entrance-west')
    return cadence(page) | {'identical_fields_through_purification': same}


def original_edition(browser, launch, errors):
    page = browser.new_page(viewport=DESKTOP, reduced_motion='reduce')
    monitor(page, errors)
    loaded = set()
    page.on('request', lambda request: loaded.add(request.url) if ASSET_PATH in request.url else None)
    digests = {}
    for profile in ('village', 'legacy-cave', 'legacy-cave-purified'):
        launch(page, '/willowbrook/')
        set_preferences(page, reducedMotion=True)
        fixture(page, original, 'original')
        if profile != 'village':
            page.evaluate('''([key,purified]) => {
              const save = JSON.parse(localStorage.getItem(key));
              Object.assign(save.game, {mapId:'gaunt_room',x:10,y:9,facing:'up',
                  radiantUnlocked:purified});
              localStorage.setItem(key, JSON.stringify(save));
            }''', [original, profile.endswith('purified')])
        launch(page, '/willowbrook/')
        btn(page, 'Continue').click()
        expect(page.locator('#world')).to_be_visible()
        page.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
        digests[profile] = field_digests(page, original, redesigned=False)[0]
    assert not loaded, loaded
    page.close()
    return digests


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--baseline', default='http://127.0.0.1:8081')
    parser.add_argument('--candidate', default='http://127.0.0.1:8080')
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    output = args.output.resolve()
    for directory in ('baseline', 'candidate', 'mobile'):
        (output / directory).mkdir(parents=True, exist_ok=True)
    checks, errors = {}, []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get('CHROMIUM'),
                                             args=['--no-sandbox'])
        checks['chromium'] = browser.version
        for build, url in [('baseline', args.baseline), ('candidate', args.candidate)]:
            os.environ['PAW_QUEST_URL'] = url.rstrip('/')
            support = runpy.run_path(str(AUDIT_SCRIPT))
            enter, launch = support['enter'], support['launch']
            page = browser.new_page(viewport=DESKTOP, device_scale_factor=1, reduced_motion='reduce')
            monitor(page, errors)
            artwork = set()
            page.on('response', lambda r: artwork.add(r.url.rsplit('/', 1)[-1])
                    if ASSET_PATH in r.url and r.ok else None)
            checks[build] = verification(page, enter, output / build)
            checks[build]['artwork'] = sorted(artwork)
            page.close()
            checks[build]['original_fields'] = original_edition(browser, launch, errors)
            phone = browser.new_page(viewport=PHONE, screen=PHONE, device_scale_factor=1,
                                     is_mobile=True, has_touch=True, reduced_motion='reduce')
            monitor(phone, errors)
            load_scene(phone, enter, 'entrance-west')
            checks[build]['mobile'] = cadence(phone)
            if build == 'candidate':
                for name in MOBILE:
                    load_scene(phone, enter, name)
                    phone.screenshot(path=output / 'mobile' / (name + '.png'), scale='css')
            phone.close()
            print(build, checks[build], flush=True)
        assert len(checks['candidate']['artwork']) == 9, checks
        assert not checks['baseline']['artwork'], checks
        browser.close()
    assert not errors, errors
    baseline = checks['baseline']
    candidate = checks['candidate']
    assert not any(baseline['identical_fields_through_purification'].values()), baseline
    assert all(candidate['identical_fields_through_purification'].values()), candidate
    assert baseline['original_fields'] == candidate['original_fields'], checks
    (output / 'checks.json').write_text(json.dumps(checks, indent=2) + '\n')
    print(json.dumps(checks, indent=2))


if __name__ == '__main__':
    main()
