const vm=require('vm'),fs=require('fs');const ctx={console};ctx.window=ctx;ctx.document={};vm.createContext(ctx);
for(const f of ['cases.js','cases2.js','cases3.js','cases4.js','cases5.js']){try{vm.runInContext(fs.readFileSync('/home/claude/relight/'+f,'utf8'),ctx)}catch(e){console.log(f,'err',e.message)}}
const all=[];for(const k of Object.keys(ctx))if(/CASE/i.test(k)&&Array.isArray(ctx[k]))all.push(...ctx[k].map(c=>({...c,_src:k})));
const strip=s=>(typeof s==='string'?s:(typeof s==='function'?'':String(JSON.stringify(s??'')??''))).replace(/<[^>]+>/g,' ');
const keys=new Set();all.forEach(c=>Object.keys(c).forEach(k=>keys.add(k)));console.log('keys',[...keys].join(' '));
for(const c of all.sort((a,b)=>a.id-b.id)){const txt=Object.entries(c).filter(([k])=>!['checks','tests','stub','code','show','sound'].includes(k)).map(([,v])=>strip(v)).join(' ');
 const w=txt.split(/\s+/).filter(Boolean).length;const tests=(c.checks||c.tests||[]).length;const cites=(txt.match(/Eberly|Gregory|p\.\s?\d+|§\s?\d+/g)||[]).length;
 console.log(c.id,c._src,(c.t||'').slice(0,45),'| words',w,'| checks',tests,'| cites',cites)}
for(const id of [4,28]){const c=all.find(x=>x.id===id);console.log('\n==== CASE',id);for(const [k,v] of Object.entries(c)){if(['show','sound','_src'].includes(k))continue;if(k==='tests'){console.log('TESTS:',v.map(t=>t[0]).join(' | '));continue}console.log('['+k+']',strip(v).replace(/\s+/g,' '))}}
