import assert from 'node:assert/strict';
import {existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import test from 'node:test';
import {runInNewContext} from 'node:vm';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {progressionKey} from '../src/data/game-editions.js';
import {buildPages} from '../tools/build-pages.mjs';

const chapter = `<head><title>Paw Quest · Chapter 1 Development</title>
<link rel="stylesheet" href="../src/ui/willowbrook.css"></head>
<main data-chapter-one-redesign><a href="../">Paw Quest</a></main>
<script type="module" src="../src/ui/willowbrook.js"></script>`;
const about = '<head><title>Behind the Game</title></head><a href="./development-journal.html">Journal</a>';
const site = 'https://iramler.github.io/paw-quest/';

function snapshots(t, distinct, promoted=false) {
  const root = mkdtempSync(join(tmpdir(), 'paw-pages-'));
  t.after(() => rmSync(root, {recursive: true, force: true}));
  const create = (name, runtime) => {
    const location = join(root, name);
    for (const [file, text] of Object.entries({
      'index.html': 'Project introduction',
      'chapter1/index.html': chapter,
      'v2/index.html': chapter.replace('data-chapter-one-redesign','data-v2 data-chapter-one-redesign').replace('Chapter 1 Development','V2 Development').replace('</head>','<link rel="stylesheet" href="./layout.css"></head>'),
      'v2/layout.css':'/* responsive */',
      'behind-the-game.html': about,
      'development-journal.html': 'Journal content',
      'willowbrook/index.html': '<script type="module" src="../src/ui/willowbrook.js"></script>',
      'willowbrook-visual/index.html': 'Visual comparison',
      'battle-visual/references/index.html': '<img src="../../assets/sprite.png">',
      'sandbox/index.html': 'Sandbox',
      'exploration/index.html': 'Exploration',
      'assets/sprite.png': runtime + ' sprite',
      'design/approved-assets/monsters/chapter1/manifest.json': JSON.stringify({runtime}),
      'src/ui/willowbrook.js': runtime,
      'src/ui/willowbrook.css': 'canvas {}',
    })) {
      const destination = join(location, file);
      mkdirSync(dirname(destination), {recursive: true});
      writeFileSync(destination, text);
    }
    return location;
  };
  const production = create('production', 'stable');
  const preview = create('preview', distinct ? 'development' : 'stable');
  const willowbrook = create('original', distinct ? 'original' : 'stable');
  const output = join(root, 'output');
  buildPages(output, production, preview, willowbrook, promoted?willowbrook:undefined, promoted?"v2":"classic");
  return {read: file => readFileSync(join(output, file), 'utf8'), output};
}

function runInline(html, href) {
  const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  const address = new URL(href);
  let current = address.href;
  const location = {
    href: address.href, search: address.search, hash: address.hash,
    replace: target => { current = new URL(target, href).href; },
  };
  const history = {replaceState: (_state, _title, target) => { current = target.href; }};
  runInNewContext(code, {URL, URLSearchParams, location, history});
  return current;
}

test('the canonical root renders Chapter 1 and reuses an identical preview runtime', t => {
  const {read, output} = snapshots(t, false);
  assert.match(read('index.html'), /data-chapter-one-redesign/);
  assert.match(read('index.html'), /href="\.\/src\/ui\/willowbrook.css"/);
  assert.match(read('index.html'), /src="\.\/src\/ui\/willowbrook.js"/);
  assert.ok(read('index.html').includes(`rel="canonical" href="${site}"`));
  assert.match(read('preview/index.html'), /src="\.\.\/src\/ui\/willowbrook.js"/);
  assert.ok(!existsSync(join(output, 'preview/assets')));
  assert.ok(!existsSync(join(output, 'legacy-runtime')));
  assert.equal(read('project.html'), 'Project introduction');
  assert.equal(read('behind-the-game.html'), about);
  assert.equal(read('about/index.html').replace('<base href="../">', ''), about);
  assert.equal(read('development-journal.html'), 'Journal content');
});

test('preview and original editions retain their own runtime when builds diverge', t => {
  const {read} = snapshots(t, true);
  assert.match(read('preview/index.html'), /src="\.\/src\/ui\/willowbrook.js"/);
  assert.match(read('willowbrook/index.html'), /src="\.\.\/legacy-runtime\/src\/ui\/willowbrook.js"/);
  assert.match(read('battle-visual/references/index.html'), /src="\.\.\/\.\.\/legacy-runtime\/assets\/sprite.png"/);
  assert.equal(read('src/ui/willowbrook.js'), 'stable');
  assert.equal(read('preview/src/ui/willowbrook.js'), 'development');
  assert.equal(read('legacy-runtime/src/ui/willowbrook.js'), 'original');
  assert.equal(read('assets/sprite.png'), 'stable sprite');
  assert.equal(read('preview/assets/sprite.png'), 'development sprite');
});

test('legacy and preview URLs keep query and fragment data and land in the correct save namespace', t => {
  const {read} = snapshots(t, false);
  const official = read('index.html');
  const legacy = read('chapter1/index.html');
  const preview = read('preview/index.html');
  assert.equal(runInline(legacy, site + 'chapter1/index.html?campaign=book#title'), site + '?campaign=book#title');
  const devUrl = site + 'preview/?dev=1#title';
  assert.equal(runInline(legacy, site + 'chapter1/?dev=1#title'), devUrl);
  assert.equal(runInline(official, site + '?dev=1#title'), devUrl);
  assert.equal(runInline(official, site), site);
  assert.equal(runInline(preview, site + 'preview/?dev=0#title'), devUrl);
  assert.equal(runInline(preview, devUrl), devUrl);
  const key = (slot, url, edition) => progressionKey(slot, {
    edition,
    development: new URL(url).searchParams.get('dev') === '1',
  });
  for (const slot of [1, 2, 3, 'auto', 'battle-continuation']) {
    assert.equal(key(slot, runInline(legacy, site + 'chapter1/'), woodlandEdition), 'paw-quest.chapter1.save.' + slot);
    assert.equal(key(slot, runInline(preview, site + 'preview/'), woodlandEdition), 'paw-quest.chapter1.dev.save.' + slot);
    assert.equal(key(slot, site + 'willowbrook/', undefined), 'paw-quest.save.' + slot);
  }
});


test('promoted V2 root includes public marker and modules; Classic retains frozen runtime and routes',t=>{
  const {read}=snapshots(t,true,true);
  assert.match(read('index.html'),/data-v2 data-public-release data-chapter-one-redesign/);
  assert.match(read('index.html'),/href="\.\/v2\/layout.css"/);
  assert.match(read('index.html'),/<title>Paw Quest<\/title>/);
  assert.equal(read('v2/layout.css'),'/* responsive */');
  assert.doesNotMatch(read('classic/index.html'),/data-v2|data-public-release/);
  assert.match(read('classic/index.html'),/src="\.\/src\/ui\/willowbrook.js"/);
  assert.equal(read('classic/src/ui/willowbrook.js'),'original');
  assert.equal(read('preview/src/ui/willowbrook.js'),'development');
  assert.match(read('willowbrook/index.html'),/src="\.\.\/classic\/src\/ui\/willowbrook.js"/);
  assert.equal(runInline(read('classic/index.html'),site+'classic/?dev=1#title'),site+'preview/?dev=1#title');
});
