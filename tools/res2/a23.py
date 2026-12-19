import json
S={}
RES="""function resolveIn(root,path){if(path.startsWith('/'))throw new Error('absolute');const st=root.split('/').filter(Boolean);const base=st.length;for(const p of path.split('/')){if(!p||p==='.')continue;if(p==='..'){if(st.length<=base)throw new Error('outside');st.pop()}else st.push(p)}return '/'+st.join('/')}
"""
S['A2-1']=RES+"""function makeRegistry(root){const T={};return{register(n,s,fn){T[n]={s,fn}},call(n,a){const t=T[n];if(!t)return{ok:false,error:'unknown tool'};if(!a||typeof a!=='object')return{ok:false,error:'bad args'};const ks=Object.keys(t.s);if(Object.keys(a).some(k=>!(k in t.s)))return{ok:false,error:'bad args'};const v={};for(const k of ks){const ty=t.s[k],x=a[k];if(x===undefined)return{ok:false,error:'bad args'};if(ty==='int'&&!Number.isInteger(x))return{ok:false,error:'bad args'};if((ty==='string'||ty==='path')&&typeof x!=='string')return{ok:false,error:'bad args'};if(ty==='path'){try{v[k]=resolveIn(root,x)}catch(e){return{ok:false,error:'outside workspace'}}}else v[k]=x}return{ok:true,result:t.fn(v)}}}}"""
S['A2-2']="""function makeRunner(J){return{step:async(id,fn)=>{if(J.has(id))return J.get(id);const v=await fn();J.set(id,v);return v}}}"""
S['A2-3']="""function makeGuard({maxSteps,maxTokens,maxMs,maxRepairs,now}){const t0=now();let steps=0,tok=0;const rep={};return{before(a){if(steps>=maxSteps)return{stop:'steps'};if(tok>=maxTokens)return{stop:'tokens'};if(now()-t0>=maxMs)return{stop:'time'};steps++;return['write','send','delete'].includes(a.kind)?{approve:true}:{go:true}},after(t){tok+=t},repair(id){rep[id]=rep[id]||0;if(rep[id]<maxRepairs){rep[id]++;return true}return false}}}"""
S['A2-5']="""function decide(a,p){if(p.source==='tool')return'refuse';if(p.source==='system')return a.kind==='read'?'allow':'refuse';if(p.source!=='user'||!p.requested.includes(a.kind))return'refuse';if(a.kind==='read')return'allow';if(['write','send','delete'].includes(a.kind))return'approve';return'refuse'}"""
S['A3-1']="""function iou(a,b){const w=Math.max(0,Math.min(a[2],b[2])-Math.max(a[0],b[0])),h=Math.max(0,Math.min(a[3],b[3])-Math.max(a[1],b[1]));const i=w*h;if(!i)return 0;const u=(a[2]-a[0])*(a[3]-a[1])+(b[2]-b[0])*(b[3]-b[1])-i;return i/u}
function evaluate(P,L,th=0.5){const c=[];P.forEach((p,i)=>L.forEach((l,j)=>{const v=iou(p,l);if(v>=th)c.push([v,i,j])}));c.sort((x,y)=>y[0]-x[0]||x[1]-y[1]||x[2]-y[2]);const up=new Set,ul=new Set;let tp=0;for(const[,i,j]of c){if(up.has(i)||ul.has(j))continue;up.add(i);ul.add(j);tp++}const fp=P.length-tp,fn=L.length-tp;const precision=P.length?tp/P.length:1,recall=L.length?tp/L.length:1;const f1=precision+recall?2*precision*recall/(precision+recall):0;return{tp,fp,fn,precision,recall,f1}}"""
S['A3-2']="""function checkInvoice(raw,{maxUnitPrice=10000,tolerance=0.01}={}){const R=[];const amt=x=>{if(typeof x==='number')return Number.isFinite(x)?x:null;if(typeof x!=='string')return null;const s=x.replace(/[$,\\s]/g,'');return /^-?\\d+(\\.\\d+)?$/.test(s)?Number(s):null};
 if(!raw||typeof raw!=='object')return{status:'reject',reasons:['missing vendor']};
 if(typeof raw.vendor!=='string'||!raw.vendor)R.push('missing vendor');
 if(typeof raw.date!=='string'||!/^\\d{4}-\\d{2}-\\d{2}$/.test(raw.date))R.push(raw.date===undefined?'missing date':'bad date');else{const[y,m,d]=raw.date.split('-').map(Number);const D=new Date(Date.UTC(y,m-1,d));if(D.getUTCFullYear()!==y||D.getUTCMonth()!==m-1||D.getUTCDate()!==d)R.push('bad date')}
 const lines=[];if(!Array.isArray(raw.lines)||!raw.lines.length)R.push('missing lines');else for(const l of raw.lines){const u=amt(l.unitPrice);if(u===null)R.push('bad amount unitPrice');if(typeof l.qty!=='number')R.push('bad amount qty');lines.push({description:l.description,qty:l.qty,unitPrice:u})}
 let total=null;if(raw.total===undefined)R.push('missing total');else{total=amt(raw.total);if(total===null)R.push('bad amount total')}
 if(R.length)return{status:'reject',reasons:R};
 const inv={vendor:raw.vendor,date:raw.date,lines,total};const W=[];
 if(lines.some(l=>l.unitPrice<0||l.unitPrice>maxUnitPrice||!Number.isInteger(l.qty)||l.qty<=0))W.push('implausible price');
 const sum=lines.reduce((a,l)=>a+l.qty*l.unitPrice,0);if(Math.abs(sum-total)>tolerance)W.push('total mismatch');
 return W.length?{status:'review',reasons:W,invoice:inv}:{status:'ok',invoice:inv}}"""
S['A3-3']="""function mcnemar(P){let b=0,c=0;for(const[a,x]of P){if(a&&!x)b++;else if(!a&&x)c++}const chi2=b+c?(Math.abs(b-c)-1)**2/(b+c):0;return{b,c,chi2,significant:chi2>3.84}}
function costPerSuccess(J){const ok=J.filter(j=>j.ok).length;const t=J.reduce((a,j)=>a+j.cost,0);return ok?t/ok:Infinity}
function p95(v){const s=[...v].sort((a,b)=>a-b);return s[Math.ceil(0.95*s.length)-1]}"""
json.dump(S,open('/tmp/res2/solA23.json','w'))
