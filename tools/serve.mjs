import http from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp'};
function streamAudio(req,res,path,size) {
 const headers={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes'};
 const range=req.headers.range;
 let start=0,end=size-1;
 if (range) {
  const match=/^bytes=(\d*)-(\d*)$/.exec(range);
  if (match?.[1]) {
   start=Number(match[1]);
   if (match[2]) end=Math.min(end,Number(match[2]));
  } else if (match?.[2]) start=Math.max(0,size-Number(match[2]));
  else start=size;
  if (start>end || start>=size) {
   res.writeHead(416,{...headers,'Content-Range':`bytes */${size}`});
   res.end();
   return;
  }
  headers['Content-Range']=`bytes ${start}-${end}/${size}`;
 }
 res.writeHead(range?206:200,{...headers,'Content-Length':end-start+1});
 if (req.method==='HEAD') {res.end();return;}
 const stream=createReadStream(path,{start,end});
 res.on('close',()=>stream.destroy());
 stream.on('error',()=>res.destroy());
 stream.pipe(res);
}
http.createServer(async(req,res)=>{
 try{
  let path=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(path!==resolve(root)&&!path.startsWith(resolve(root)+sep)) throw Error();
  if((await stat(path)).isDirectory()) path=resolve(path,'index.html');
  if (extname(path)==='.mp3') {streamAudio(req,res,path,(await stat(path)).size);return;}
  const body=await readFile(path);
  res.writeHead(200,{'Content-Type':types[extname(path)]||'text/plain'});res.end(body);
 }catch{res.writeHead(404);res.end('Not found');}
}).listen(8080,'127.0.0.1',()=>console.log('http://127.0.0.1:8080/sandbox/'));
