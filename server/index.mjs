import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {quoteHandler} from './quote.mjs';
const root=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');
 try{const url=new URL(req.url,'http://localhost');if(url.pathname==='/api/quote')return await quoteHandler(req,res);if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}
 const rel=decodeURIComponent(url.pathname).replace(/^\/+/,''),file=path.resolve(root,rel);if(file!==path.resolve(root)&&!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(403);return res.end()}
 let target=file;try{if((await fs.stat(target)).isDirectory()){if(!url.pathname.endsWith('/')){res.writeHead(301,{Location:url.pathname+'/'+url.search});return res.end()}target=path.join(target,'index.html')}}catch{}
 let content;try{content=await fs.readFile(target)}catch{res.statusCode=404;target=path.join(root,'404.html');content=await fs.readFile(target)}
 res.setHeader('Content-Type',types[path.extname(target)]||'application/octet-stream');res.setHeader('Cache-Control',target.includes(path.sep+'assets'+path.sep)?'public,max-age=86400':'no-cache');res.end(req.method==='HEAD'?undefined:content);
 }catch{if(!res.headersSent)res.writeHead(500);res.end('Server error')}
});
server.listen(Number(process.env.PORT||3000),()=>console.log('Preview: http://localhost:'+(process.env.PORT||3000)));
