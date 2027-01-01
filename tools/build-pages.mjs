import {cpSync, existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join, relative, resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';

const runtime = ['src', 'assets'];
const monsterManifest = 'design/approved-assets/monsters/chapter1/manifest.json';
const sideRoutes = ['willowbrook', 'willowbrook-visual', 'battle-visual', 'exploration', 'sandbox'];
// Branding is supplied by the current Pages checkout, not the pinned game runtime.
const siteIcons = ['apple-touch-icon.png', 'favicon.ico', 'favicon-16.png', 'favicon-32.png',
  'icon-192.png', 'icon-512.png'];
const iconLinks = `  <link rel="apple-touch-icon" sizes="180x180" href="./icons/apple-touch-icon.png">
  <link rel="icon" type="image/x-icon" href="./icons/favicon.ico">
  <link rel="icon" type="image/png" sizes="16x16" href="./icons/favicon-16.png">
  <link rel="icon" type="image/png" sizes="32x32" href="./icons/favicon-32.png">
  <link rel="manifest" href="./manifest.webmanifest">
  <meta name="apple-mobile-web-app-title" content="Paw Quest">`;
const canonicalUrl = 'https://iramler.github.io/paw-quest/';
const read = (root, path) => readFileSync(join(root, path), 'utf8');

function files(root) {
  return readdirSync(root, {recursive: true, withFileTypes: true})
    .filter(entry => entry.isFile())
    .map(entry => relative(root, join(entry.parentPath, entry.name)))
    .sort();
}

function sameRuntime(first, second) {
  if (first === second) return true;
  if (!readFileSync(join(first, monsterManifest)).equals(readFileSync(join(second, monsterManifest)))) return false;
  return runtime.every(directory => {
    const firstRoot = join(first, directory);
    const secondRoot = join(second, directory);
    const firstFiles = files(firstRoot);
    const secondFiles = files(secondRoot);
    return firstFiles.length === secondFiles.length && firstFiles.every((file, index) =>
      file === secondFiles[index] &&
      readFileSync(join(firstRoot, file)).equals(readFileSync(join(secondRoot, file))));
  });
}

function runtimeLinks(html, prefix) {
  return html.replace(/\b(href|src)="(?:\.\.\/)+(src|assets)\//g, `$1="${prefix}$2/`);
}

const previewMode = `<meta name="robots" content="noindex">
  <script>
    const previewUrl = new URL(location.href);
    previewUrl.searchParams.set('dev', '1');
    if (previewUrl.href !== location.href) history.replaceState(null, '', previewUrl);
  </script>`;

const legacyEntry = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Paw Quest</title>
  <link rel="canonical" href="${canonicalUrl}">
  <script>
    const next = new URL(new URLSearchParams(location.search).get('dev') === '1' ? '../preview/' : '../', location.href);
    next.search = location.search;
    next.hash = location.hash;
    location.replace(next);
  </script>
  <noscript><meta http-equiv="refresh" content="0;url=../"></noscript>
</head>
<body><a href="../">Play Paw Quest</a></body>
</html>
`;

export function buildPages(output, production, preview, willowbrook, classic, productionInterface = "classic") {
  for (const source of [production, preview, willowbrook, classic].filter(Boolean)) {
    const fromSource = relative(source, output);
    if (!fromSource || (!fromSource.startsWith('../') && fromSource !== '..')) {
      throw new Error('The Pages output must be outside the source trees.');
    }
  }
  if (existsSync(output)) throw new Error('The Pages output directory must be new.');
  const write = (path, text) => {
    const file = join(output, path);
    mkdirSync(dirname(file), {recursive: true});
    writeFileSync(file, text);
  };
  const copy = (source, from, to = from) =>
    cpSync(join(source, from), join(output, to), {recursive: true});
  const copyRuntime = (source, destination = '') =>
    [...runtime, monsterManifest].forEach(path => copy(source, path, join(destination, path)));

  if (!['classic','v2'].includes(productionInterface)) throw Error('Unknown production interface');
  if (productionInterface === 'v2' && !classic) throw Error('V2 release requires an archived Classic runtime');
  copyRuntime(production);
  if (productionInterface === 'v2') copy(production, 'v2');
  if (classic) {
    copyRuntime(classic, 'classic');
    write('classic/index.html', runtimeLinks(read(classic, 'chapter1/index.html'), './')
      .replace('<title>Paw Quest · Chapter 1 Development</title>', '<title>Paw Quest · Classic</title>')
      .replace('</head>', `  <script>
    if (new URLSearchParams(location.search).get('dev') === '1') {
      location.replace('../preview/' + location.search + location.hash);
    }
  </script>
</head>`));
  }
  const sharedPreview = sameRuntime(production, preview);
  if (!sharedPreview) copyRuntime(preview, 'preview');
  const sharedWillowbrook = sameRuntime(production, willowbrook);
  const previewHasLegacy = !sharedPreview && !sharedWillowbrook && sameRuntime(preview, willowbrook);
  const classicHasLegacy = classic && sameRuntime(classic, willowbrook);
  if (!sharedWillowbrook && !previewHasLegacy && !classicHasLegacy) copyRuntime(willowbrook, 'legacy-runtime');

  const sourceEntry = productionInterface === 'v2'
    ? read(production, 'v2/index.html')
      .replace('<title>Paw Quest · V2 Development</title>', '<title>Paw Quest</title>')
      .replace('<main data-v2 ', '<main data-v2 data-public-release ')
      .replace('<strong>V2 · DEV</strong>', '<strong>Paw Quest</strong>')
      .replace('href="./layout.css"', 'href="./v2/layout.css"')
    : read(production, 'chapter1/index.html');
  const official = runtimeLinks(sourceEntry, './')
    .replace('<title>Paw Quest · Chapter 1 Development</title>', '<title>Paw Quest</title>')
    .replace('</head>', `${iconLinks}
  <link rel="canonical" href="${canonicalUrl}">
  <script>
    if (new URLSearchParams(location.search).get('dev') === '1') {
      location.replace('./preview/' + location.search + location.hash);
    }
  </script>
</head>`)
    .replace('<a href="../">Paw Quest</a>', '<a href="./about/">About Paw Quest</a>');
  write('index.html', official);
  for (const icon of siteIcons) copy(preview, 'site-icons/' + icon, 'icons/' + icon);
  copy(preview, 'site-icons/manifest.webmanifest', 'manifest.webmanifest');
  write('chapter1/index.html', legacyEntry);
  write('preview/index.html', runtimeLinks(read(preview, 'chapter1/index.html'), sharedPreview ? '../' : './')
    .replace('</head>', `  ${previewMode}\n</head>`));

  const legacyRuntime = sharedWillowbrook ? '' : classicHasLegacy ? 'classic/' : previewHasLegacy ? 'preview/' : 'legacy-runtime/';
  for (const route of sideRoutes) {
    copy(willowbrook, route);
    if (!legacyRuntime) continue;
    for (const file of files(join(willowbrook, route)).filter(path => path.endsWith('.html'))) {
      const path = join(route, file);
      const prefix = '../'.repeat(path.split('/').length - 1) + legacyRuntime;
      write(path, runtimeLinks(read(willowbrook, path), prefix));
    }
  }

  copy(preview, 'index.html', 'project.html');
  copy(preview, 'behind-the-game.html');
  copy(preview, 'development-journal.html');
  write('about/index.html', read(preview, 'behind-the-game.html').replace('<head>', '<head><base href="../">'));
  write('.nojekyll', '');
}

// Keep the public V2 modules and CSS at their Christmas paths. Only the
// development entry points at this independently versioned module graph.
export function stagePlaytest(output,production,checkout,builtAt=new Date()){
  const git=(...args)=>execFileSync('git',['-C',checkout,...args],{encoding:'utf8'}).trim();
  const pin=read(checkout,'.github/v2-playtest.sha').trim();
  if(!/^[0-9a-f]{40}$/.test(pin))throw Error('Invalid V2 playtest SHA');
  if(!existsSync(join(output,'v2/index.html')))throw Error('Missing V2 development route');
  git('fetch','--no-tags','--depth=1','origin',pin);
  const commit=git('rev-parse','FETCH_HEAD^{commit}');
  if(commit!==pin)throw Error('Unexpected V2 source');
  // Reuse only identical immutable artwork/audio from the pinned release.
  const assets=execFileSync('git',['-C',production,'rev-parse','HEAD:assets'],{encoding:'utf8'}).trim();
  if(assets!==git('rev-parse',commit+':assets'))throw Error('V2 assets changed; review the asset pin before publishing');
  const folder='runtime/'+commit+'/'+builtAt.getTime()+'/';
  const destination=join(output,'v2',folder);
  const source=mkdtempSync(join(tmpdir(),'paw-v2-'));
  try{
    git('worktree','add','--no-checkout','--detach',source,commit);
    try{
      git('-C',source,'restore','--source=HEAD','--worktree','--','src','v2',monsterManifest);
      for(const path of ['src','v2',monsterManifest]){
        cpSync(join(source,path),join(destination,path),{recursive:true});
      }
      cpSync(join(output,'assets'),join(destination,'assets'),{recursive:true});
      const info={commit,builtAt:builtAt.toISOString()};
      writeFileSync(join(destination,'v2/build.js'),'export const build = '+JSON.stringify(info)+';\n');
      const entry=read(source,'v2/index.html')
        .replaceAll('"../src/', '"./'+folder+'src/')
        .replace('href="./layout.css"', 'href="./'+folder+'v2/layout.css"');
      if(!entry.includes('src="./'+folder+'src/ui/willowbrook.js"')||entry.includes('data-public-release'))
        throw Error('Unexpected V2 playtest entry');
      writeFileSync(join(output,'v2/index.html'),entry);
    }finally{
      git('worktree','remove','--force',source);
    }
  }finally{
    rmSync(source,{recursive:true,force:true});
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.length !== 4 && args.length !== 6) {
    throw new Error('Usage: node tools/build-pages.mjs <new-output-dir> <production-dir> <preview-dir> <willowbrook-dir> [<classic-dir> <classic|v2>]');
  }
  const [output,production,preview,willowbrook,classic] = args.slice(0,5).map(path=>resolve(path));
  buildPages(output,production,preview,willowbrook,classic,args[5]);
  if(args[5]==='v2'&&existsSync(join(preview,'.github/v2-playtest.sha'))){
    stagePlaytest(output,production,preview);
  }
}
