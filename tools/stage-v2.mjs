// Separate build for the V2 Site. Deliberately independent of build-pages.
import {cpSync,existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {resolve,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';

const root=fileURLToPath(new URL('../',import.meta.url));
const destination=resolve(process.argv[2]??'dist-v2');
if(existsSync(destination))throw Error('Choose a fresh output directory');
mkdirSync(destination,{recursive:true});
for(const path of ['src','assets','v2','design/approved-assets/monsters/chapter1/manifest.json']){
  cpSync(resolve(root,path),resolve(destination,path),{
    recursive:true,filter:file=>!['source-art','reference'].includes(basename(file))
  });
}
const html=readFileSync(resolve(root,'v2/index.html'),'utf8')
  .replaceAll('../src/','./src/').replace('./layout.css','./v2/layout.css');
writeFileSync(resolve(destination,'index.html'),html);
const tree=execFileSync('git',['rev-parse','HEAD^{tree}'],{cwd:root,encoding:'utf8'}).trim();
writeFileSync(resolve(destination,'revision.json'),JSON.stringify({tree}));
