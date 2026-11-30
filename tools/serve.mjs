import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
http.createServer(async(req,res)=>{
 try{
  let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(path!==resolve(root)&&!path.startsWith(resolve(root)+sep)) throw Error();
  if((await stat(path)).isDirectory()) path=resolve(path,'index.html');
  const body=await readFile(path);
  res.writeHead(200,{'Content-Type':types[extname(path)]||'text/plain'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(8080,'127.0.0.1',()=>console.log('http://127.0.0.1:8080/sandbox/'));
