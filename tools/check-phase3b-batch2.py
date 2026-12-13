"""Exercise the live Chapter 1 doors and capture normal-camera review frames.

Serve the candidate or main worktree and set PAW_QUEST_URL to its local origin.
The inventory uses the production engine to test all entry vectors. This
runner uses the actual game UI for a representative entry vector per door.
"""
import argparse
import json
import os
from pathlib import Path
import runpy
import subprocess

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
audit = runpy.run_path(str(ROOT / 'design/visual-audit/scripts/capture-regions.py'))
enter, launch, monitor = [audit[key] for key in ('enter', 'launch', 'monitor')]
keys = dict(up='ArrowUp', down='ArrowDown', left='ArrowLeft', right='ArrowRight')
slot = audit['NORMAL']
prefs = dict(reducedMotion=True)


def assert_arrival(page, expected):
    page.wait_for_function('''([key,expected]) => {
       const game=JSON.parse(localStorage.getItem(key)).game;
       return [game.mapId,game.x,game.y].every((value,index)=>value===expected[index]);
    }''', arg=[slot, expected], timeout=4500)


def capture(page, folder, name):
    page.locator('#screen').screenshot(path=folder / (name + '.png'), scale='css')


def travel(page, folder, inventory):
    for connection in inventory['external']:
        src, dst = connection['source'], connection['destination']
        approaches = connection['approaches']
        return_points = [
            entry['arrival'] for entry in inventory['external']
            if entry['source'] == dst and entry['destination'] == src
        ]
        pose = next((pose for pose in approaches if pose[:2] in return_points), approaches[0])
        enter(page, 'deep-first', [src, *pose], **prefs)
        capture(page, folder, connection['id'])
        page.keyboard.press(keys[pose[2]])
        assert_arrival(page, [dst, *connection['arrival']])
        captured = 'arrival-' + connection['id']
        capture(page, folder, captured)
        print(connection['id'], 'traversed', flush=True)

    for code, edges in inventory['internal'].items():
        edge = edges[len(edges)//2]
        for index, (area, pose) in enumerate(zip(edge['areas'], edge['poses'], strict=True)):
            enter(page, 'cave-cleansed', ['gaunts_cave', *pose], **prefs)
            capture(page, folder, f'cave-{code}-{area}')
            page.keyboard.press(keys[pose[2]])
            other = inventory['caveAreaNames'][edge['areas'][1-index]]
            expect(page.locator('#location')).to_contain_text(other)
        print('cave', code, 'traversed both ways', flush=True)

    enter(page, 'entrance', ['rocky_foothills', 36, 28, 'right'], **prefs)
    page.keyboard.press('ArrowRight')
    expect(page.locator('#dialogue')).to_be_visible()
    assert_arrival(page, ['rocky_foothills', 36, 28])
    capture(page, folder, 'locked-T11')

    enter(page, 'opening', ['village', 45, 14, 'right'], **prefs)
    page.keyboard.press('ArrowRight')
    assert_arrival(page, ['village', 45, 14])
    capture(page, folder, 'locked-T1')

    enter(page, 'cave-gaunt', ['gaunts_cave', 18, 11, 'up'], **prefs)
    page.keyboard.press('ArrowUp')
    expect(page.locator('#line')).to_contain_text('Halo spots a Flying Wibble')
    capture(page, folder, 'cave-confrontation')
    print('Buck gate, ranger gate and Gaunt chamber event passed', flush=True)


VIEWS = [
    ('brook-north', 'opening', ('village', 13, 5, 'left')),
    ('brook-dock', 'opening', ('village', 12, 15, 'left')),
    ('brook-canoe', 'opening', ('village', 15, 27, 'left')),
    ('cottage-home', 'opening', ('home', 7, 4, 'down')),
    ('cottage-elder', 'escort', ('elder', 6, 4, 'up')),
    ('gathering-station', 'deep-first', ('gathering_grounds', 34, 13, 'up')),
    ('workshop', 'deep-first', ('beaver_workshop', 10, 13, 'right')),
    ('hidden-hollow', 'hollow-seen', ('hidden_hollow', 12, 7, 'down')),
]


def scenes(page, folder, keys_to_capture=None):
    for name, fixture, pose in VIEWS:
        if keys_to_capture and name not in keys_to_capture:
            continue
        enter(page, fixture, pose, **prefs)
        if page.viewport_size['width'] < 1000:
            page.screenshot(path=folder / (name + '.png'), scale='css')
        else:
            capture(page, folder, name)
        print(name, 'captured', flush=True)


def brook_current_check(page):
    return page.evaluate("""async key=>{
      const {mapForState}=await import('/src/engine/willowbrook.js');
      const {createPainter}=await import('/src/ui/willowbrook-art.js');
      const canvas=document.createElement('canvas');
      canvas.width=768;canvas.height=432;
      const game=JSON.parse(localStorage.getItem(key)).game, map=mapForState(game);
      const draw=await createPainter(canvas,{modeD:true,smooth:true,outdoors:true});
      const sample=(ms,reduced)=>{
        draw(map,game,game.x,game.y,[],ms,null,0,reduced);
        return canvas.toDataURL();
      };
      return {moves:sample(1000,false)!==sample(1800,false),
              still:sample(1000,true)===sample(1800,true)};
    }""", slot)


def compare_builds(browser, baseline, output, errors):
    """Reuse Batch 1's frozen field digest and live callback sampling."""
    first = runpy.run_path(str(ROOT/'tools/check-phase3b-batch1.py'))
    default_url = os.environ.get('PAW_QUEST_URL', 'http://127.0.0.1:8080')
    geometry = {}
    results = {'chromium': browser.version}
    for build, url in (('main', baseline), ('candidate', default_url)):
        os.environ['PAW_QUEST_URL'] = url
        support = runpy.run_path(str(ROOT/'design/visual-audit/scripts/capture-regions.py'))
        desktop = browser.new_page(viewport=first['DESKTOP'], reduced_motion='reduce')
        monitor(desktop, errors)
        desktop.on('console', lambda msg: errors.append(msg.text)
                   if msg.type=='error' and '/favicon.ico' not in msg.location.get('url','') else None)
        requested=set()
        desktop.on('response', lambda res: requested.add(res.url.rsplit('/',1)[-1])
                   if first['ASSET_PATH'] in res.url and res.ok else None)
        lighting = {}
        for scene in first['ATMOSPHERE']:
            first['load_scene'](desktop, support['enter'], scene)
            before, after = first['field_digests'](desktop,slot,redesigned=True,compare_purification=True)
            lighting[scene] = before == after
        support['enter'](desktop,'deep-first',['village',15,27,'left'],**prefs)
        before, after = first['field_digests'](desktop,slot,redesigned=True,compare_purification=True)
        lighting['willowbrook-brook'] = before == after
        assert all(lighting.values()), lighting
        geometry[build] = desktop.evaluate("""async () => {
          const {mapsForEdition}=await import('/src/data/game-editions.js');
          return Object.fromEntries(Object.entries(mapsForEdition('woodland-redesign')).map(
            ([id,{tiles,terrain,doors,npcs,elevations,slopes}]) =>
              [id,{tiles,terrain,doors,npcs,elevations,slopes}]));
        }""")
        poses = dict(village=('opening', ['village',12,15,'left']),
                     entrance=('deep-first', ['woodland_entrance',1,17,'left']))
        frames = {}
        for label,(profile,pose) in poses.items():
            support['enter'](desktop,profile,pose,**prefs)
            frames[label] = {'desktop': first['cadence'](desktop)}
        support['enter'](desktop,'opening',['village',12,15,'left'],**prefs)
        animation=brook_current_check(desktop)
        assert animation==dict(moves=True,still=True),animation
        desktop.close()
        mobile = browser.new_page(viewport=first['PHONE'],screen=first['PHONE'],
                                  device_scale_factor=1,is_mobile=True,has_touch=True,reduced_motion='reduce')
        monitor(mobile, errors)
        for label,(profile,pose) in poses.items():
            support['enter'](mobile,profile,pose,**prefs)
            frames[label]['mobile'] = first['cadence'](mobile)
        mobile.close()
        original = first['original_edition'](browser,support['launch'],errors)
        old_edition = browser.new_page(viewport=first['DESKTOP'], reduced_motion='reduce')
        monitor(old_edition, errors)
        # The default original playtest party starts at home. Seed an
        # explicit village-center pose so the original comparisons cover
        # distinct environments in addition to the two legacy cave states.
        for label,pose in (
            ('village',['village',29,16,'up']),
            ('brook-and-canoe',['village',15,27,'left']),
            ('lyra-home',['home',7,4,'down']),
            ('elder-cottage',['elder',6,4,'up']),
        ):
            support['launch'](old_edition,'/willowbrook/')
            support['set_preferences'](old_edition,**prefs)
            support['fixture'](old_edition,support['ORIGINAL'],'original',pose)
            support['launch'](old_edition,'/willowbrook/')
            support['btn'](old_edition,'Continue').click()
            saved=support['storage'](old_edition,support['ORIGINAL'])['game']
            assert [saved['mapId'],saved['x'],saved['y']]==pose[:3],(label,saved['mapId'])
            original[label]=first['field_digests'](old_edition,support['ORIGINAL'],redesigned=False)[0]
        old_edition.close()
        results[build] = dict(lighting=lighting, frames=frames, artwork=sorted(requested),
                              original=original, brook_current=animation)
    assert geometry['main']==geometry['candidate']
    assert len(set(results['main']['original'].values()))==6,results['main']['original']
    assert results['main']['original']==results['candidate']['original']
    assert len(results['main']['artwork']) == 9 and len(results['candidate']['artwork']) == 14
    assert not errors, errors
    results['maps_geometry_identical'] = len(geometry['main'])
    (output/'browser-checks.json').write_text(json.dumps(results,indent=2)+'\n')
    print(json.dumps(results,indent=2), flush=True)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--output', type=Path, required=True)
    cli.add_argument('--scenes-only', action='store_true')
    cli.add_argument('--compare-baseline', help='Run the isolated lighting, original-edition and cadence comparison against this origin.')
    args = cli.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    data = json.loads(subprocess.check_output(['node', ROOT/'tools/chapter1-transition-inventory.mjs']))
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
        if args.compare_baseline:
            compare_builds(browser,args.compare_baseline,args.output,errors)
            browser.close()
            return
        page=browser.new_page(viewport=dict(width=1280,height=720),reduced_motion='reduce')
        monitor(page, errors)
        if not args.scenes_only:
            travel(page, args.output, data)
        scenes(page, args.output)
        page.close()
        if not args.scenes_only:
            phone=browser.new_page(viewport=dict(width=844,height=390),device_scale_factor=1,
                                   is_mobile=True,has_touch=True,reduced_motion='reduce')
            monitor(phone, errors)
            mobile=args.output/'mobile'
            mobile.mkdir(exist_ok=True)
            scenes(phone, mobile, ('brook-canoe','cottage-home','cottage-elder'))
            enter(phone,'deep-first',['woodland_entrance',1,17,'left'],**prefs)
            phone.screenshot(path=mobile/'woodland-west.png',scale='css')
            phone.close()
        print(browser.version, flush=True)
        browser.close()
    assert not errors, errors


if __name__ == '__main__':
    main()
