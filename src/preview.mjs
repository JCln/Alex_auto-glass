import fs from 'node:fs/promises';
const root=new URL('../dist/',import.meta.url);
const assets=new URL('assets/',root);
const base64=async(name,mime)=>'data:'+mime+';base64,'+(await fs.readFile(new URL(name,assets))).toString('base64');
let css=await fs.readFile(new URL('style.css',assets),'utf8');
for(const [file,mime] of [['hero.webp','image/webp'],['body.ttf','font/ttf'],['body-bold.ttf','font/ttf'],['display.ttf','font/ttf']]){
 css=css.replaceAll('url('+file+')','url('+await base64(file,mime)+')');
}
let html=await fs.readFile(new URL('index.html',root),'utf8');
const js=await fs.readFile(new URL('main.js',assets),'utf8');
html=html.replace(/<link rel="icon"[^>]+>/,'').replace(/<link rel="preload"[^>]+>/,'').replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+css+'</style>').replace(/<script defer src="[^"]+"><\/script>/,'');
const info={};
for(const section of ['services','guides']){
 for(const d of await fs.readdir(new URL(section+'/',root),{withFileTypes:true})){
  if(!d.isDirectory())continue;
  const path=section+'/'+d.name+'/';
  const page=await fs.readFile(new URL(path+'index.html',root),'utf8');
  const title=page.match(/<h1>([\s\S]*?)<\/h1>/)?.[1];
  const body=page.match(/<article class="article-body">([\s\S]*?)<\/article>/)?.[1];
  if(title&&body)info[path]={title,body:body.replaceAll('../../','')};
 }
}
const privacy=await fs.readFile(new URL('privacy/index.html',root),'utf8');
info['privacy/']={title:'Privacy notice',body:privacy.match(/<article class="article-body">([\s\S]*?)<\/article>/)?.[1]};
html=html.replaceAll('href="./"','href="#top"').replaceAll('href="./guides/"','href="#guides"').replaceAll('href="./#','href="#');
html=html.replace('</body>',()=>`<style>dialog{max-width:min(750px,calc(100% - 32px));width:100%;max-height:90vh;background:#122030;color:#f4f6f1;border:1px solid #42647a;border-radius:10px;padding:26px;overflow:auto}dialog::backdrop{background:#000b}dialog h2{line-height:1.04;font-size:clamp(35px,6vw,60px);margin:15px 0}dialog .article-body h2{font-size:23px}dialog .button{margin-top:16px}dialog .close-dialog{float:right;padding:8px 14px;border:1px solid #7198b1;background:#1d364c;color:white;border-radius:4px}</style><dialog id="preview-dialog" aria-labelledby="preview-title"><button class="close-dialog" type="button" aria-label="Close preview">Close ×</button><h2 id="preview-title"></h2><div class="article-body" id="preview-body"></div><a class="button primary preview-quote" href="#quote">Get a quote ↗</a></dialog><script>${js}</script><script>const previews=${JSON.stringify(info).replaceAll('<','\\u003c')};const dlg=document.querySelector('#preview-dialog');document.body.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;let p=a.getAttribute('href')?.replace(/^\\.\\//,'');if(previews[p]){e.preventDefault();document.querySelector('#preview-title').innerHTML=previews[p].title;document.querySelector('#preview-body').innerHTML=previews[p].body;if(!dlg.open)dlg.showModal();}else if(a.classList.contains('preview-quote'))dlg.close();});document.querySelector('.close-dialog').onclick=()=>dlg.close();</script></body>`);
await fs.writeFile(new URL('../Alex_Auto_Glass_Preview.html',import.meta.url),html);
console.log('Offline homepage preview created (service/guide links open local dialog content).');
