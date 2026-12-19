import json
S={}
S['B3-2']="""const INF=Infinity,iv=(x,a,b)=>x>=a&&x<(b==null?INF:b);
function asOf(rows,key,v,r){const m=rows.find(x=>x.key===key&&iv(v,x.validFrom,x.validTo)&&iv(r,x.recordedAt,x.supersededAt));return m?m.value:null}
function correct(rows,key,f,t,value,now){const out=rows.map(x=>({...x}));const add=[];const T=t==null?INF:t;
 for(const x of out){if(x.key!==key||x.supersededAt!=null)continue;const xf=x.validFrom,xt=x.validTo==null?INF:x.validTo;if(xt<=f||xf>=T)continue;
  x.supersededAt=now;if(xf<f)add.push({key,value:x.value,validFrom:xf,validTo:f,recordedAt:now,supersededAt:null});if(xt>T)add.push({key,value:x.value,validFrom:T,validTo:x.validTo,recordedAt:now,supersededAt:null})}
 add.push({key,value,validFrom:f,validTo:t,recordedAt:now,supersededAt:null});return out.concat(add)}"""
S['B3-3']="""function read(r){return r.percent!==undefined?r.percent:r.pct}
function backfillStep(rows,after,size){const b=rows.filter(r=>r.id>after).slice(0,size);if(!b.length)return{done:true,next:after,changed:0};let c=0;for(const r of b)if(r.percent===undefined){r.percent=r.pct;c++}return{done:false,next:b[b.length-1].id,changed:c}}"""
S['B3-4']="""function project(events,start){const s=JSON.parse(JSON.stringify(start||{}));for(const e of events.slice().sort((a,b)=>a.seq-b.seq)){
 if(e.type==='Created'){if(!s[e.claim])s[e.claim]={amount:e.data.amount,owner:e.data.owner,status:'open',version:1};continue}
 if(e.type!=='Corrected'&&e.type!=='Closed')throw new Error('unknown event '+e.type);const c=s[e.claim];if(!c||c.status==='closed')continue;
 if(e.type==='Corrected')c.amount=e.data.amount;else c.status='closed';c.version++}return s}
function snapshot(E,upto){return{seq:upto,state:project(E.filter(e=>e.seq<=upto),{})}}
function replayFrom(s,E){return project(E.filter(e=>e.seq>s.seq),s.state)}
function readOwner(st,claim,keys){const o=st[claim]&&st[claim].owner;if(!o)return null;const k=keys[o.keyId];return k?k(o.enc):'[erased]'}"""
json.dump(S,open('/tmp/res2/solB3.json','w'))
s=open('/home/claude/relight/rescheck.js').read()
s+='window.RESCHECK.b3_1='+json.dumps(open('/tmp/py/b3/check_b3_1.py').read())+';\n'
open('/home/claude/relight/rescheck.js','w').write(s)
