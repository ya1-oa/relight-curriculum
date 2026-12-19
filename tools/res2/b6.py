import json
S={}
S['B6-1']="""function safeEqual(a,b){if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0}
async function verifyWebhook(header,body,secret,now,tol=300){let t=null;const v1=[];for(const part of String(header).split(',')){const k=part.indexOf('=');if(k<0)continue;const n=part.slice(0,k).trim(),v=part.slice(k+1).trim();if(n==='t')t=v;else if(n==='v1')v1.push(v)}
 if(t===null||!/^\\d+$/.test(t)||!v1.length)return{ok:false,reason:'malformed'};
 const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);const sig=[...new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(t+'.'+body)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 if(!v1.some(s=>safeEqual(s,sig)))return{ok:false,reason:'signature'};if(Math.abs(now-Number(t))>tol)return{ok:false,reason:'stale'};return{ok:true}}"""
S['B6-2']="""function b64urlDecode(s){if(!/^[A-Za-z0-9_-]*$/.test(s))throw new Error('b64');s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return Uint8Array.from(atob(s),c=>c.charCodeAt(0))}
async function verifyJWT(token,key,{now,iss,aud,leeway=60}={}){const M={ok:false,reason:'malformed'};const p=String(token).split('.');if(p.length!==3)return M;let h,c;
 try{h=JSON.parse(new TextDecoder().decode(b64urlDecode(p[0])));c=JSON.parse(new TextDecoder().decode(b64urlDecode(p[1])));b64urlDecode(p[2])}catch(e){return M}
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);if(!obj(h)||!obj(c))return M;if(h.alg!=='HS256')return{ok:false,reason:'alg'};
 const k=await crypto.subtle.importKey('raw',key,{name:'HMAC',hash:'SHA-256'},false,['verify']);const good=await crypto.subtle.verify('HMAC',k,b64urlDecode(p[2]),new TextEncoder().encode(p[0]+'.'+p[1]));if(!good)return{ok:false,reason:'signature'};
 if(c.exp!=null&&now>c.exp+leeway)return{ok:false,reason:'expired'};if(c.nbf!=null&&now<c.nbf-leeway)return{ok:false,reason:'not_yet'};if(iss!=null&&c.iss!==iss)return{ok:false,reason:'iss'};
 if(aud!=null){const a=Array.isArray(c.aud)?c.aud:[c.aud];if(!a.includes(aud))return{ok:false,reason:'aud'}}return{ok:true,claims:c}}"""
S['B6-3']="""async function challenge(v){if(!/^[A-Za-z0-9._~-]{43,128}$/.test(v))throw new Error('bad verifier');const d=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(v)));return btoa(String.fromCharCode(...d)).replace(/\\+/g,'-').replace(/\\//g,'_').replace(/=+$/,'')}
function makeTokens(newId){const T=new Map(),dead=new Set();let f=0;const mint=(user,fam)=>{const t=newId();T.set(t,{user,fam,used:false});return t};
 return{issue:u=>mint(u,++f),refresh(t){const e=T.get(t);if(!e)return{ok:false,reason:'unknown'};if(dead.has(e.fam))return{ok:false,reason:'revoked'};if(e.used){dead.add(e.fam);return{ok:false,reason:'reuse'}}e.used=true;return{ok:true,user:e.user,token:mint(e.user,e.fam)}}}}"""
S['B6-4']="""function nextStep(attempt,o,{base=0.2,cap=20,max=5,rand=Math.random,now=Date.now()}={}){if(o.status>=200&&o.status<300)return{action:'done'};
 if(o.status===401)return o.refreshed?{action:'fail',reason:'auth'}:{action:'refresh'};if(o.status>=400&&o.status<500&&o.status!==408&&o.status!==429)return{action:'fail',reason:'client'};
 if(attempt>=max)return{action:'fail',reason:'exhausted'};const ra=o.headers&&o.headers['retry-after'];
 if(o.status===429&&ra!=null){let s=/^\\d+$/.test(ra)?+ra:(Date.parse(ra)-now)/1000;if(Number.isFinite(s))return{action:'wait',seconds:Math.min(cap,Math.max(0,s))}}
 return{action:'wait',seconds:rand()*Math.min(cap,base*2**attempt)}}"""
S['B6-5']="""const RANK={viewer:1,editor:2,admin:3};
function can(u,a,o){if(!u||!o||u.tenant!==o.tenant||!RANK[u.role])return false;if(a==='read')return true;if(a==='update')return u.role==='admin'||(u.role==='editor'&&o.owner===u.id);if(a==='delete')return u.role==='admin';return false}
const SECRET=/pass(word)?|secret|token|authori[sz]ation|api[-_]?key|cookie/i;
function audit(e){if(Array.isArray(e))return e.map(audit);if(e&&typeof e==='object'){const o={};for(const k in e)o[k]=SECRET.test(k)?'[REDACTED]':audit(e[k]);return o}if(typeof e==='string'&&/^Bearer\\s+\\S+/i.test(e))return'[REDACTED]';return e}"""
json.dump(S,open('/tmp/res2/solB6.json','w'))
