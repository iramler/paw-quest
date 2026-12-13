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
            assert_arrival(page, ['gaunts_cave', *edge['poses'][1 - index][:2]])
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
    ('brook-north', 'opening', ('village', 12, 5, 'left')),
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


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--output', type=Path, required=True)
    cli.add_argument('--scenes-only', action='store_true')
    args = cli.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    data = json.loads(subprocess.check_output(['node', ROOT/'tools/chapter1-transition-inventory.mjs']))
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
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
