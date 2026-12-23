'use strict';
const $=(s,root=document)=>root.querySelector(s), $$=(s,root=document)=>[...root.querySelectorAll(s)];
const config=JSON.parse($('#site-config')?.textContent||'{}');
const menu=$('.menu-toggle'), nav=$('#navlinks');
if(menu&&nav){const close=()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open menu');nav.classList.remove('open')};menu.addEventListener('click',()=>{if(nav.classList.contains('open'))close();else{menu.setAttribute('aria-expanded','true');menu.setAttribute('aria-label','Close menu');nav.classList.add('open')}});$$('a',nav).forEach(a=>a.addEventListener('click',close));document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});}
const plain=(x)=>String(x||'').trim();
const form=$('#quote-form');
if(form){
 let step=0;
 const fields=$$('fieldset[data-form-step]',form), status=$('#form-status'), submit=$('button[type=submit]',form), progress=$('#form-progress');
 const show=(n,focus=false)=>{step=n;fields.forEach((f,i)=>{f.hidden=i!==n;f.disabled=i!==n});progress.textContent='Step '+(n+1)+' of 2';$('.form-meter span',form).style.width=(n+1)*50+'%';if(focus){fields[n].querySelector('input,select')?.focus({preventScroll:true});requestAnimationFrame(()=>{const header=$('.header')?.offsetHeight||0;const top=form.getBoundingClientRect().top;if(top<header+14||top>innerHeight*.45)form.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})})}status.textContent='';status.className=''};
 const phone=$('#phone'),postcode=$('#postcode'),reg=$('#registration');
 const check1=()=>{phone.setCustomValidity('');postcode.setCustomValidity('');reg.setCustomValidity('');if(!/^\+?[\d\s()\-]{7,30}$/.test(phone.value)||phone.value.replace(/\D/g,'').length<7||phone.value.replace(/\D/g,'').length>15)phone.setCustomValidity('Enter a valid contact phone number.');if(!/^(GIR\s?0AA|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2})$/i.test(postcode.value.trim()))postcode.setCustomValidity('Enter a UK postcode, for example SW1A 1AA.');if(!/^[A-Z0-9][A-Z0-9\s-]{1,13}[A-Z0-9]$/i.test(reg.value.trim()))reg.setCustomValidity('Enter a valid vehicle registration.');return [...fields[0].querySelectorAll('input')].every(x=>x.reportValidity())};
 [phone,postcode,reg].forEach(i=>i.addEventListener('input',()=>i.setCustomValidity('')));
 [postcode,reg].forEach(i=>i.addEventListener('blur',()=>i.value=i.value.trim().toUpperCase()));
 $('.next').addEventListener('click',()=>{if(check1())show(1,true)});
 $('.prev').addEventListener('click',()=>show(0,true));
 form.addEventListener('keydown',e=>{if(e.key==='Enter'&&step===0&&e.target.tagName==='INPUT'){e.preventDefault();$('.next').click()}});
 show(0);
 form.addEventListener('submit',async e=>{e.preventDefault();if(step===0){$('.next').click();return}
 if(!fields[1].querySelector('select').reportValidity()||!$('#style').reportValidity())return;
 // Disabled first-step controls are intentionally read directly, never lost in FormData.
 const data={phone:plain(phone.value),postcode:plain(postcode.value),registration:plain(reg.value),window:plain($('#window').value),style:plain($('#style').value),notes:plain($('#notes').value),website:plain($('[name=website]').value)};
 if(data.window.startsWith('Other')&&!data.notes){$('#notes').focus();status.textContent='Please describe the window in additional details.';return}
 if(!config.quoteEndpoint){status.className='';status.textContent=config.email?'Online submission is not configured. You can open an email draft to send the enquiry yourself.':'Online quote delivery is not configured yet. No information has been sent.';if(config.email){const a=document.createElement('a');a.textContent=' Open email draft';a.href='mailto:'+config.email+'?subject='+encodeURIComponent('Vehicle glass quote request')+'&body='+encodeURIComponent(Object.entries(data).filter(([key])=>key!=='website').map(([key,v])=>key+': '+v).join('\n'));status.append(a)}return}
 status.textContent='Sending your request…';status.className='';submit.disabled=true;
 try{const response=await fetch(config.quoteEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(15000)});const result=await response.json();if(!response.ok||result.ok!==true)throw new Error(result.error||'We could not confirm submission. Please try again or contact us.');form.reset();show(0);status.className='success';status.textContent='Thank you. Your quote request has been accepted for delivery. We’ll confirm the next steps after checking your vehicle details.';}catch(err){status.textContent=err.message.includes('fetch')||err.name==='TimeoutError'?'Connection problem. Your request was not confirmed. Please try again or contact us.':err.message||'Unable to confirm delivery. Please try again.';}finally{submit.disabled=false}
 });
 const quote=$('#quote'),bar=$('.mobile-bar');if(quote&&bar&&'IntersectionObserver'in window){new IntersectionObserver(es=>bar.classList.toggle('hidden',es[0].isIntersecting),{threshold:.12}).observe(quote)}
}
const canvas=$('#story-canvas');
if(canvas){
 const ctx=canvas.getContext('2d'),track=$('.story-track'),sticky=$('.story-sticky'),controls=$$('[data-stage]');
 const progress=$('#story-progress'),progressFill=$('span',progress),percent=$('#story-percent'),caption=$('#story-current');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const titles=['Damage','Removal','Fitting','Clear'];
 const checkpoints=[.19,.44,.72,1], thresholds=[.27,.55,.88];
 const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),ease=x=>x*x*(3-2*x),mix=(a,b,t)=>a+(b-a)*t;
 let frame=0,lastStage=-1,shown=0,manualProgress=.19,keyTarget=null,keyTime=0;
 if(ctx){
 track.classList.add('enhanced');
 function poly(points,fill,stroke,width=1.8){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.lineJoin='round';ctx.stroke()}}
 function line(points,color,width=2){ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke()}
 function circle(x,y,r,fill,stroke,width=1.8){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
 function rr(x,y,w,h,r,fill,stroke,width=1.8){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}}
 function grad(x,y,x2,y2,stops){const g=ctx.createLinearGradient(x,y,x2,y2);stops.forEach(([p,c])=>g.addColorStop(p,c));return g}
 function ellipse(x,y,rx,ry,c){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()}
 function drawCar(){
  // Soft ground shadow, tyres and realistic rounded body contours.
  ellipse(500,491,362,49,'#030913b5');
  for(const x of [234,701]){
   rr(x,385,65,112,17,'#070d17','#253c4e');
   for(let j=0;j<4;j++)line([[x+7+j*15,461],[x+7+j*15,485]],'#172736',2);
  }
  ctx.beginPath();ctx.moveTo(211,337);ctx.quadraticCurveTo(215,305,249,283);
  ctx.lineTo(287,215);ctx.quadraticCurveTo(310,169,352,157);
  ctx.quadraticCurveTo(500,143,648,157);ctx.quadraticCurveTo(690,169,713,215);
  ctx.lineTo(751,283);ctx.quadraticCurveTo(785,306,789,337);
  ctx.quadraticCurveTo(803,376,786,437);ctx.quadraticCurveTo(774,463,745,470);
  ctx.lineTo(255,470);ctx.quadraticCurveTo(226,463,214,437);ctx.quadraticCurveTo(197,376,211,337);ctx.closePath();
  ctx.fillStyle=grad(250,160,770,485,[[0,'#7896ac'],[.17,'#395365'],[.37,'#172a3d'],[.61,'#304b60'],[.83,'#101d2d'],[1,'#42657f']]);ctx.fill();ctx.strokeStyle='#7695af';ctx.lineWidth=2.1;ctx.stroke();
  // Wing mirrors.
  for(const sx of [-1,1]){ctx.save();ctx.translate(500,0);ctx.scale(sx,1);poly([[237,252],[275,253],[293,275],[248,278]],grad(240,250,283,278,[[0,'#8ca9ba'],[1,'#24394e']]),'#7493a6');ctx.restore()}
  // Windscreen opening, roof highlight and bonnet.
  poly([[343,166],[657,166],[715,294],[285,294]],'#071621','#91adc0',2.4);
  line([[354,159],[500,153],[646,159]],'#c5ddeb77',2);
  ctx.beginPath();ctx.moveTo(285,294);ctx.quadraticCurveTo(500,320,715,294);ctx.lineTo(783,344);ctx.quadraticCurveTo(500,367,217,344);ctx.closePath();
  ctx.fillStyle=grad(500,285,500,370,[[0,'#67879e'],[.3,'#334d63'],[.68,'#21364a'],[1,'#4e7088']]);ctx.fill();ctx.strokeStyle='#7597b2';ctx.lineWidth=1.7;ctx.stroke();
  line([[301,298],[355,318],[423,336]],'#8fbbd067',2);line([[699,298],[645,318],[577,336]],'#8fbbd067',2);
  // Lower fascia, headlights and grille.
  poly([[217,348],[299,356],[349,390],[325,419],[225,403]],'#0a1725','#6b8fa8',1.8);
  poly([[783,348],[701,356],[651,390],[675,419],[775,403]],'#0a1725','#6b8fa8',1.8);
  ctx.save();ctx.shadowBlur=14;ctx.shadowColor='#65d9ff';line([[231,362],[303,374],[330,392]],'#b2f3ff',5.5);line([[769,362],[697,374],[670,392]],'#b2f3ff',5.5);ctx.restore();
  line([[240,377],[286,385],[309,399]],'#41758f',2);line([[760,377],[714,385],[691,399]],'#41758f',2);
  ctx.beginPath();ctx.moveTo(353,365);ctx.lineTo(647,365);ctx.quadraticCurveTo(652,405,632,430);ctx.lineTo(368,430);ctx.quadraticCurveTo(348,405,353,365);ctx.closePath();ctx.fillStyle='#06101b';ctx.fill();ctx.strokeStyle='#56788f';ctx.lineWidth=2;ctx.stroke();
  for(let i=0;i<5;i++){line([[365+i*2,376+i*10],[635-i*2,376+i*10]],'#213e54',2)}
  rr(451,436,98,19,3,'#b4d7e4','#567387');rr(467,440,66,2,1,'#7897a4');
  line([[244,444],[305,459],[695,459],[756,444]],'#7c9fb666',2);line([[217,428],[253,440],[341,440]],'#4b6a84',3);line([[783,428],[747,440],[659,440]],'#4b6a84',3);
  // Small non-branded centre detail.
  poly([[489,343],[511,343],[507,353],[493,353]],'#add3e4','#d4f4ff',1);
 }
 const cracks=[[[0,0],[-22,-14],[-47,-20],[-70,-40],[-99,-54]],[[0,0],[20,-21],[34,-25],[43,-58]],[[0,0],[31,2],[63,16],[91,14],[132,48]],[[0,0],[14,27],[2,44],[-1,62]],[[0,0],[-30,15],[-61,16],[-100,37],[-138,55]],[[0,0],[-11,-26],[-18,-57]],[[-47,-20],[-58,-5],[-86,6]],[[31,2],[47,-13],[76,-22]],[[14,27],[41,38],[58,59]],[[-61,16],[-73,0],[-93,-8]]];
 function crackLine(pts,p,width){const amount=(pts.length-1)*p;if(amount<=0)return;const full=Math.floor(amount);let part=pts.slice(0,full+1);if(full<pts.length-1)part.push([mix(pts[full][0],pts[full+1][0],amount-full),mix(pts[full][1],pts[full+1][1],amount-full)]);if(part.length>1)line(part,'#ddf8ff',width)}
 function windshield(y,scale=1,opacity=1,damage=0,shine=0){
  ctx.save();ctx.globalAlpha=opacity;ctx.translate(500,y);ctx.scale(scale,scale);
  const corners=[[-159,-62],[159,-62],[213,65],[-213,65]];
  poly(corners,grad(-180,-62,190,75,[[0,'#9cc7db'],[.16,'#3b627b'],[.35,'#0e293c'],[.54,'#2c506a'],[.76,'#122c43'],[1,'#81a8be']]),'#afd5e5',3);
  poly([[-149,-53],[149,-53],[191,55],[-191,55]],null,'#b9dce14a',1.4);
  ctx.save();ctx.beginPath();corners.forEach(([x,z],i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));ctx.closePath();ctx.clip();
  // Broad glass reflections follow the light source without obscuring damage.
  poly([[-145,-62],[-103,-62],[26,68],[-18,68]],'#c9f3ff35',null);
  poly([[6,-64],[22,-64],[143,68],[126,68]],'#b3edff24',null);
  if(damage>0){
   ctx.save();ctx.translate(-23,-2);ctx.shadowBlur=4;ctx.shadowColor='#b3f4ff';
   cracks.forEach((pts,i)=>crackLine(pts,clamp(damage*(i<6?1.38:1.04)-(i>5?.12:0)),i<5?2.3:1.25));
   circle(0,0,4.4,'#eafaff');circle(0,0,12,null,'#c7e9f37a',1.1);ctx.restore()
  }
  if(shine>0&&shine<1){const x=-320+shine*640;poly([[x-25,-80],[x+2,-80],[x+133,80],[x+106,80]],'#dcfbff67',null)}
  ctx.restore();ctx.restore()
 }
 function technician(x,dir,alpha,glassY,walk,grip){
  ctx.save();ctx.globalAlpha=alpha;ctx.translate(x,345);ctx.scale(dir,1);
  // Walk cycle for the entrance and departure; boots and work trousers.
  const leg=Math.sin(walk*Math.PI*5)*11*(1-grip);
  line([[-22,13],[-29+leg,73],[-37+leg,132]],'#253d51',23);
  line([[24,13],[25-leg,73],[31-leg,132]],'#3c566d',23);
  rr(-56+leg,127,33,13,4,'#08101b','#33485c',1);rr(15-leg,127,34,13,4,'#08101b','#33485c',1);
  poly([[-32,-91],[-49,-65],[-35,24],[35,24],[47,-65],[29,-91]],grad(-40,-80,45,22,[[0,'#5494b2'],[.45,'#234c6a'],[1,'#183048']]),'#779cb6',1.6);
  line([[0,-88],[0,20]],'#9bc5db66',1.5);line([[-30,0],[31,0]],'#132b41',3);rr(-29,-79,19,12,2,'#43d4ff');
  // Work cap, face and neck. These are illustrated technicians, not company photographs.
  rr(-10,-109,20,25,5,'#b99076');circle(0,-125,23,'#d7ad90','#e3c2a8',1.4);
  ctx.beginPath();ctx.arc(0,-129,26,Math.PI,0);ctx.lineTo(27,-122);ctx.lineTo(-27,-122);ctx.closePath();ctx.fillStyle='#197db2';ctx.fill();line([[-29,-122],[34,-122]],'#43d4ff',3.5);
  circle(10,-127,1.8,'#334653');line([[2,-114],[10,-115]],'#9b7058',1.4);
  // Arms target the edge of the lifted or fitted glass rather than moving independently.
  const hx=mix(61,116,grip),hy=mix(9,glassY-345+16,grip);
  line([[-38,-63],[-10,mix(-5,hy+28,grip)],[hx-12,hy+12]],'#285574',15);
  line([[36,-65],[62,mix(-33,hy+23,grip)],[hx,hy]],'#3d7699',17);
  circle(hx,hy,8,'#9fcee1','#d4f2ff',1.2);circle(hx-12,hy+12,7,'#8ebed6','#d4f2ff',1);
  ctx.restore()
 }
 function scene(p){
  const w=sticky.clientWidth,h=sticky.clientHeight;if(!w||!h)return;
  const dpr=Math.min(window.devicePixelRatio||1,2),cw=Math.round(w*dpr),ch=Math.round(h*dpr);
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  // An edge-to-edge studio floor and cool blue halo, independently scaled to the viewport.
  const bg=ctx.createRadialGradient(w*.5,h*.47,0,w*.5,h*.47,Math.max(w,h)*.69);
  bg.addColorStop(0,'#153e56');bg.addColorStop(.38,'#0d273b');bg.addColorStop(.74,'#081521');bg.addColorStop(1,'#060d16');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  const horizon=h*.63;
  ctx.save();ctx.globalAlpha=.55;
  for(let i=-9;i<=9;i++)line([[w*.5+i*w*.045,horizon],[w*.5+i*w*.19,h]],'#4687b32b',1);
  for(let i=0;i<8;i++){const y=horizon+(h-horizon)*(i/7)**1.85;line([[0,y],[w,y]],'#6499bd23',1)}
  ctx.restore();
  const enter=ease(clamp((p-.19)/.17)),leave=ease(clamp((p-.85)/.14)),presence=enter*(1-leave);
  const remove=ease(clamp((p-.31)/.22)),fit=ease(clamp((p-.59)/.25));
  const compact=w<650;
  let scale=Math.min(w/(compact?860:1050),(h-(compact?118:140))/600);
  if(compact)scale*=1+.17*(1-presence);
  const centerY=h*(compact?.47:.5);
  ctx.save();ctx.translate(w/2,centerY);ctx.scale(scale,scale);ctx.translate(-500,-300);
  drawCar();
  const damagedY=mix(229,115,remove),newY=mix(110,229,fit);
  const oldAlpha=1-ease(clamp((p-.44)/.11)),newAlpha=ease(clamp((p-.49)/.09));
  if(oldAlpha>.005)windshield(damagedY,1-.08*remove,oldAlpha,ease(clamp(p/.19)));
  if(newAlpha>.005)windshield(newY,.92+.08*fit,newAlpha,0,clamp((p-.83)/.11));
  // Both workers enter before removal, handle the old/new glass and step away after fitting.
  if(presence>.002){
   const distance=mix(117,0,enter)+mix(0,117,leave),grip=ease(clamp((p-.25)/.12))*(1-leave);
   const target=p<.49?damagedY:newY;
   technician(181-distance,1,presence,target,enter+leave,grip);
   technician(819+distance,-1,presence,target,enter+leave,grip);
  }
  // Restrained completion mark. It fades in only after the replacement is visually complete.
  if(p>.9){const a=ease(clamp((p-.9)/.1));ctx.save();ctx.globalAlpha=a;ctx.shadowBlur=14;ctx.shadowColor='#43d4ff';circle(500,225,22,'#43d4ff');ctx.shadowBlur=0;line([[490,225],[497,232],[511,216]],'#081828',3.6);ctx.restore()}
  ctx.restore();
 }
 function bounds(){const r=track.getBoundingClientRect(),top=parseFloat(getComputedStyle(sticky).top)||0;const start=scrollY+r.top-top,travel=Math.max(1,track.offsetHeight-sticky.offsetHeight);return {start,travel,end:start+travel}}
 function current(){const b=bounds();return clamp((scrollY-b.start)/b.travel)}
 function setStage(i){if(i===lastStage)return;lastStage=i;caption.textContent=titles[i];controls.forEach((el,n)=>{el.classList.toggle('passed',n<i);if(n===i)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current')})}
 function render(){frame=0;const b=bounds(),isReduced=reduce.matches;shown=isReduced?manualProgress:current();
  scene(shown);const val=Math.round(shown*100);progressFill.style.transform='scaleX('+shown+')';progress.setAttribute('aria-valuenow',String(val));percent.textContent=val+'%';
  setStage(shown<thresholds[0]?0:shown<thresholds[1]?1:shown<thresholds[2]?2:3);
  const inView=sticky.getBoundingClientRect().top<=Math.max(100,window.innerHeight*.22)&&sticky.getBoundingClientRect().bottom>=window.innerHeight*.72;
  document.body.classList.toggle('story-in-view',inView);
  const heroBox=$('.hero')?.getBoundingClientRect();document.body.classList.toggle('hero-in-view',!!heroBox&&heroBox.bottom>innerHeight*.55&&heroBox.top<innerHeight*.2);
  if(keyTarget!==null&&Math.abs(shown-keyTarget)<.012)keyTarget=null;
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 function jump(p){if(reduce.matches){manualProgress=p;render();return}const b=bounds();keyTarget=p;keyTime=performance.now();window.scrollTo({top:b.start+b.travel*p,behavior:'smooth'})}
 controls.forEach((b,i)=>b.addEventListener('click',()=>jump(checkpoints[i])));
 // PageUp/PageDown snap only within or immediately adjacent to the cinematic scene.
 // Ordinary wheel/touch scroll remains native; the user can always skip straight to services.
 document.addEventListener('keydown',e=>{
  if(reduce.matches||!['PageDown','PageUp'].includes(e.key)||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
  if(e.target instanceof HTMLElement&&(e.target.matches('input,textarea,select,[contenteditable=true]')||e.target.closest('dialog[open]')))return;
  const b=bounds(),y=scrollY,down=e.key==='PageDown';
  if(down&&y<b.start-3&&b.start-y<=innerHeight*1.05){e.preventDefault();jump(checkpoints[0]);return}
  if(!down&&y>b.end+3&&y-b.end<=innerHeight*.8){e.preventDefault();jump(1);return}
  if(y<b.start-3||y>b.end+3)return;
  const p=keyTarget!==null&&performance.now()-keyTime<1000?keyTarget:current();
  const candidates=down?checkpoints:[0,...checkpoints].reverse();
  const next=candidates.find(v=>down?v>p+.035:v<p-.035);
  if(next!==undefined){e.preventDefault();jump(next)}
 });
 const applyPreference=()=>{track.classList.toggle('reduced',reduce.matches);lastStage=-1;keyTarget=null;schedule()};
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);reduce.addEventListener('change',applyPreference);
 applyPreference();render();
 }
}

const heroCrack=$('#hero-crack');
if(heroCrack&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 const hero=$('.hero'),c=heroCrack.getContext('2d');let queued=false;const branches=[[[1106,259],[1082,246],[1052,225],[1018,187]],[[1106,259],[1110,237],[1137,222],[1152,181]],[[1106,259],[1144,264],[1160,251],[1214,249],[1285,233]],[[1106,259],[1136,288],[1141,330]],[[1106,259],[1080,293],[1056,307],[1030,333]],[[1106,259],[1074,273],[1022,269],[964,278]],[[1082,246],[1087,224],[1070,205]],[[1160,251],[1173,277],[1200,288]],[[1080,293],[1094,308],[1100,333]]];
 function draw(){queued=false;const box=hero.getBoundingClientRect();const w=hero.clientWidth,h=hero.clientHeight,dpr=Math.min(devicePixelRatio,2);if(heroCrack.width!==Math.round(w*dpr)||heroCrack.height!==Math.round(h*dpr)){heroCrack.width=Math.round(w*dpr);heroCrack.height=Math.round(h*dpr)}c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);if(box.bottom<0)return;const p=Math.min(1,Math.max(0,(-box.top)/280));if(p===0)return;const mobile=innerWidth<=780;const scale=mobile?(h*.57/946):Math.max(w/1680,h/946);const x=(w-1680*scale)*(mobile?.67:1),y=mobile?0:(h-946*scale)/2;c.save();c.translate(x,y);c.scale(scale,scale);c.globalAlpha=.78*p;c.strokeStyle='#e3f6e8';c.lineWidth=2.2;c.lineCap='round';c.lineJoin='round';branches.forEach((pts,i)=>{const a=Math.min(1,p*(i<6?1.3:1));const seg=(pts.length-1)*a;c.beginPath();c.moveTo(...pts[0]);for(let j=1;j<=Math.floor(seg);j++)c.lineTo(...pts[j]);if(Math.floor(seg)<pts.length-1){const j=Math.floor(seg),f=seg-j;c.lineTo(pts[j][0]+(pts[j+1][0]-pts[j][0])*f,pts[j][1]+(pts[j+1][1]-pts[j][1])*f)}c.stroke()});c.restore()}
 function schedule(){if(!queued){queued=true;requestAnimationFrame(draw)}}window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);draw()
}
