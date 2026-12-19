// The C++ view: the kit, one file per case for a phone, the Windows Terminal cases and the sources.
window.CPPONE=function(files,n,needs){
  // One case as a single file, for an online compiler: contracts, your functions, the tests for this case.
  const strip=s=>s.replace(/^#pragma once\n/gm,'').replace(/^#include "[^"]*"\n/gm,''),two=k=>String(k).padStart(2,'0');
  const t=Object.keys(files).find(p=>{const m=p.match(/^tests\/t(\d+)_(\d+)\.cpp$/);return m&&n>=+m[1]&&n<=+m[2]});
  const tests=strip(files[t]).split('\n').filter(l=>{const m=l.match(/^TEST\((\d+),/);return!m||+m[1]===n}).join('\n');
  const stub=k=>strip(files[`src/c${two(k)}.cpp`]).trim();
  return`// Case ${n} as one file. Compile as C++17 with: -std=c++17 -O1 -pthread\n// In Compiler Explorer, also add -fsanitize=address,undefined and switch on "Execute the code".\n\n`+strip(files['hall.h']).trim()+'\n\n'+strip(files['src/todo.h']).trim()+'\n\n'
    +needs.map(k=>`// ======== From case ${k}: paste the version you solved ========\n${stub(k)}\n\n`).join('')
    +`// ======== YOUR CODE: case ${n} ========\n${stub(n)}\n\n// ======== The tests. Read them after you solve it ========\n`
    +strip(files['tests/test.h']).trim()+'\n'+strip(files['tests/main.cpp']).trim().replace(/int lo = 1, hi = \d+;/,`int lo = ${n}, hi = ${n};`)+'\n\n'+tests.trim()+'\n'};
if(typeof RB!=='undefined'){
const {$,el}=RB,K=window.CPPKIT,C=window.CPP,W=window.CPPWT,SRC=window.CPPSRC,KEY='relight-cpp';
const title=n=>{const m=K['hall.h'].match(new RegExp('^// ==== '+n+' (.*)$','m'))[1];return m.replace(/ \(uses .*\)/,'')};
const needs=n=>{const m=K['hall.h'].match(new RegExp('^// ==== '+n+' .*\\(uses ([\\d, ]+)\\)','m')),go=a=>a.flatMap(k=>[...needs(k),k]);return m?[...new Set(go(m[1].split(',').map(Number)))]:[]};
const decl=n=>{const s=K['hall.h'];const i=s.indexOf('// ==== '+n+' '),j=s.indexOf('\n// ==== ',i+5);return s.slice(s.indexOf('\n',i)+1,j<0?s.indexOf('\n}  // namespace',i):j).trim()};
let S={updated:0,done:{}},db=null,dl=null;try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{S.updated=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}db?.doc('notes/cpp').set(JSON.parse(JSON.stringify(S))).catch(()=>{})};
const copy=async(t,say)=>{try{await navigator.clipboard.writeText(t);say('Copied.')}catch{const a=el('textarea',{value:t});document.body.append(a);a.select();const ok=document.execCommand('copy');a.remove();say(ok?'Copied.':'Copying is blocked here. Use Show it.')}};
const link=(a)=>el('li',{},el('a',{href:a[1],target:'_blank',rel:'noopener',textContent:a[0]}),el('br'),el('span',{className:'src',textContent:a[2]}));
const all=Object.assign({},...Object.values(SRC));let open=0;
function list(){const item=n=>el('button',{textContent:n+(S.done[n]?' ✓':''),title:title(n),ariaLabel:`Case ${n}, ${title(n)}${S.done[n]?', solved':''}`,ariaPressed:n===open,onclick(){RB.go('cpp-'+n)}});
  $('cpick').replaceChildren(...Array.from({length:35},(_,i)=>item(i+1)));$('wpick').replaceChildren(...W.filter(w=>w.id<43).map(w=>el('li',{},el('a',{href:'#cpp-'+w.id,textContent:w.id+'. '+w.t}),S.done[w.id]?el('span',{className:'won',textContent:'solved'}):'')));$('gpick').replaceChildren(...W.filter(w=>w.id>42).map(w=>el('li',{},el('a',{href:'#cpp-'+w.id,textContent:w.id+'. '+w.t}),S.done[w.id]?el('span',{className:'won',textContent:'solved'}):'')));$('cscore').textContent=`${Object.keys(S.done).length} of 52 solved in C++`}
function page(n){open=n;const w=W.find(x=>x.id===n),box=$('cpage'),say=el('span',{className:'src',role:'status'}),pre=el('pre',{textContent:decl(n)});box.hidden=false;box.replaceChildren(el('h3',{textContent:`${n}. ${title(n)}`}));
  if(w){const b=el('div');b.innerHTML=w.b;box.append(el('p',{className:'story',textContent:w.story}),b)}
  else{const c=C[n],p=(h,t)=>{const e=el('p');e.innerHTML=`<b>${h}</b> ${t}`;return e};box.append(p('The C++ in this one.',c[0]),p('The trap.',c[1]),p('They’d ask:',c[2]),el('p',{},el('a',{href:'#case-'+n,textContent:'The idea itself, with the maths, is in case '+n})))}
  const nd=needs(n),file=()=>CPPONE(K,n,nd),show=el('pre',{hidden:true});show.style.maxHeight='50vh';show.style.overflow='auto';
  box.append(el('h4',{textContent:'The contract'}),pre);if(nd.length)box.append(el('p',{className:'src',textContent:'Uses your own case '+nd.join(', ')+'.'}));
  if(w){box.append(el('h4',{textContent:'They’d ask'}),el('ul',{},...w.ask.map(t=>el('li',{textContent:t}))),el('h4',{textContent:'Read'}),el('ul',{},...w.src.map(k=>link(all[k]))))}
  box.append(el('div',{className:'row'},el('button',{className:'go',textContent:'Copy as one file',onclick(){copy(file(),t=>say.textContent=t+(t==='Copied.'?' Paste it into godbolt.org, or save it as case.cpp.':''))}}),el('button',{textContent:'Show it',onclick(){show.hidden=!show.hidden;if(!show.hidden)show.textContent=file()}}),el('button',{textContent:S.done[n]?'Not solved after all':'All tests pass',onclick(){if(S.done[n])delete S.done[n];else S.done[n]=Date.now();save();page(n)}}),say),show);list()}
RB.cpp=n=>{if(n){page(n);requestAnimationFrame(()=>$('cpage').scrollIntoView())}else{open=0;$('cpage').hidden=true;list()}};
$('csrc').replaceChildren(...Object.entries(SRC).flatMap(([h,o])=>[el('h4',{textContent:h}),el('ul',{},...Object.values(o).map(link))]));
// a plain zip: no compression, so it needs no library
const crcT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0}),crc=b=>{let c=~0;for(const x of b)c=crcT[(c^x)&255]^(c>>>8);return~c>>>0};
function zip(){const E=new TextEncoder(),out=[],dir=[];let at=0;const push=(a,b)=>{a.push(b);return b.length},h=(n,f)=>{const b=new Uint8Array(n);f(new DataView(b.buffer));return b};
  for(const p in K){const name=E.encode('hall-cpp/'+p),d=E.encode(K[p]),c=crc(d),x=p.endsWith('.sh')?0o100755:0o100644,com=(v,o)=>{v.setUint16(o,20,true);v.setUint16(o+6,0,true);v.setUint16(o+8,0x21,true);v.setUint32(o+10,c,true);v.setUint32(o+14,d.length,true);v.setUint32(o+18,d.length,true);v.setUint16(o+22,name.length,true)};
    dir.push(h(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,0x314,true);com(v,6);v.setUint32(38,x*65536,true);v.setUint32(42,at,true)}),name);
    at+=push(out,h(30,v=>{v.setUint32(0,0x04034b50,true);com(v,4)}))+push(out,name)+push(out,d)}
  const n=Object.keys(K).length,size=dir.reduce((s,b)=>s+b.length,0);return new Blob([...out,...dir,h(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,n,true);v.setUint16(10,n,true);v.setUint32(12,size,true);v.setUint32(16,at,true)})],{type:'application/zip'})}
RB.cppzip=zip;
$('ckit').onclick=async()=>{const say=t=>$('ckits').textContent=t;if(!dl)return say('This view can’t save files. Claude also sent hall-cpp.zip in the chat.');try{await dl.save({filename:'hall-cpp.zip',data:zip()});say('Saved.')}catch{say('Not saved.')}};
window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
list();const m=location.hash.match(/^#cpp-(\d+)$/);if(m)RB.cpp(+m[1]);
(async()=>{try{db=await window.claude?.use?.('db');if(!db)return;const s=await db.doc('notes/cpp').get(),d=s.exists&&s.data();if(d&&d.updated>S.updated){S=JSON.parse(JSON.stringify(d));list()}}catch{db=null}})();
}
