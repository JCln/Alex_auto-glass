import {windowOptions,styleOptions} from '../src/content.mjs';
const store=new Map();
const MAX=12_000;
const DEFAULT_LIMIT=8;
export function validateQuote(input){
 if(!input||typeof input!=='object'||Array.isArray(input))return {error:'Invalid request.'};
 const data={};for(const key of ['phone','postcode','registration','window','style','notes','website']){
  if(key!=='notes'&&key!=='website'&&typeof input[key]!=='string')return {error:'Complete all required fields.'};
  if(input[key]!=null&&typeof input[key]!=='string')return {error:'Invalid request format.'};
  data[key]=(input[key]||'').trim();
 }
 if(data.website)return {error:'Unable to submit request.'};
 const digits=data.phone.replace(/\D/g,'');
 if(!/^\+?[\d\s()\-]{7,30}$/.test(data.phone)||digits.length<7||digits.length>15)return {error:'Enter a valid contact phone number.'};
 if(!/^(GIR\s?0AA|[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2})$/i.test(data.postcode)||data.postcode.length>10)return {error:'Enter a valid UK postcode.'};
 if(!/^[A-Z0-9][A-Z0-9\s-]{1,13}[A-Z0-9]$/i.test(data.registration))return {error:'Enter a valid vehicle registration.'};
 if(!windowOptions.includes(data.window)||!styleOptions.includes(data.style))return {error:'Select the window and glass style.'};
 if(data.notes.length>1500)return {error:'Additional details are too long.'};
 if(data.window.startsWith('Other')&&!data.notes)return {error:'Describe the affected window in the notes.'};
 data.postcode=data.postcode.toUpperCase();data.registration=data.registration.toUpperCase();
 delete data.website;return {data};
}
export function consumeRate(ip,now=Date.now(),limit=DEFAULT_LIMIT){
 for(const [key,value] of store)if(now-value.time>60_000)store.delete(key);
 if(store.size>=5000&&!store.has(ip))return false;
 const record=store.get(ip)||{time:now,count:0};if(record.count>=limit)return false;record.count++;store.set(ip,record);return true;
}
export async function sendQuote(data,env=process.env,fetcher=fetch){
 if(!env.RESEND_API_KEY||!env.QUOTE_FROM||!env.QUOTE_TO)return {status:503,body:{ok:false,error:'Quote delivery is not configured. Please contact the business directly.'}};
 // Plain text only; no user-controlled subject or email headers. No personal data in application logs.
 const body=['New mobile glass quote request','','Phone: '+data.phone,'Service postcode: '+data.postcode,'Vehicle registration: '+data.registration,'Window: '+data.window,'Style: '+data.style,'Additional details: '+(data.notes||'None')].join('\n');
 try{const response=await fetcher('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.QUOTE_FROM,to:[env.QUOTE_TO],subject:'New vehicle glass quote request',text:body}),signal:AbortSignal.timeout(10000)});if(!response.ok)return {status:502,body:{ok:false,error:'Delivery could not be confirmed. Please try again or contact us.'}};const accepted=await response.json();if(!accepted.id)return {status:502,body:{ok:false,error:'Delivery could not be confirmed.'}};return {status:200,body:{ok:true}}}catch{return {status:502,body:{ok:false,error:'Delivery could not be confirmed. Please try again or contact us.'}}}
}
export async function quoteHandler(req,res,env=process.env){
 const origin=req.headers.origin||'';
 const allowed=(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim()).filter(Boolean);
 // For local development, set ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:3000.
 const local=origin==='http://localhost:3000'||origin==='http://127.0.0.1:3000';
 if(origin&&(allowed.includes(origin)||(!allowed.length&&local))){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');res.setHeader('Access-Control-Allow-Headers','Content-Type');}
 const reply=(status,body)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(body))};
 if(origin&&!(allowed.includes(origin)||(!allowed.length&&local)))return reply(403,{ok:false,error:'Origin not allowed.'});
 if(req.method==='OPTIONS'){res.statusCode=204;return res.end()}
 if(req.method!=='POST'){res.setHeader('Allow','POST, OPTIONS');return reply(405,{ok:false,error:'Method not allowed.'})}
 if(!String(req.headers['content-type']||'').startsWith('application/json'))return reply(415,{ok:false,error:'JSON required.'});
 // For proxy hosts, configure a trusted platform-provided client-IP header or upstream limits.
 const ip=req.socket?.remoteAddress||'unknown';if(!consumeRate(ip))return reply(429,{ok:false,error:'Too many requests. Please wait a minute and try again.'});
 let input;try{if(Number(req.headers['content-length']||0)>MAX)return reply(413,{ok:false,error:'Request too large.'});if(req.body!==undefined){const serialized=typeof req.body==='string'?req.body:JSON.stringify(req.body);if(Buffer.byteLength(serialized)>MAX)return reply(413,{ok:false,error:'Request too large.'});input=JSON.parse(serialized);}else{let raw='';for await(const chunk of req){raw+=chunk;if(Buffer.byteLength(raw)>MAX)return reply(413,{ok:false,error:'Request too large.'})}input=JSON.parse(raw)}}catch{return reply(400,{ok:false,error:'Invalid JSON.'})}
 const result=validateQuote(input);if(result.error)return reply(400,{ok:false,error:result.error});
 const sent=await sendQuote(result.data,env);return reply(sent.status,sent.body);
}
