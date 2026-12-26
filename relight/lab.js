// The lab: views, cases 2 to 35, the workshop and the exports. Plumbing only; the engine is the learner's.
{
const {$,el,jump,sect,copy,num,today,day,keysRow}=RB,CASES=window.CASES,by=id=>CASES.find(c=>c.id===id);
const MAX=35,{paintLetters,makeAudio,stationKit}=HOST;
const KINDS=['Concept','Maths','Syntax','Algorithm','Tracing','Debugging'],RAMP=' .:-=+*#%@',clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;

/* ---------- saved work, one record per case ---------- */
const REC={},BL={v:1,updated:0,code:'',deriv:'',pred:[],ans:[],bugs:[],clues:0,runs:0,passed:'',good:''};
const key=id=>'relight-'+id,path=id=>'notes/'+id,dirty=new Set(),timers={};let db=null;
const rec=id=>{if(REC[id])return REC[id];let r={...BL,pred:[],ans:[],bugs:[]};try{r={...r,...JSON.parse(localStorage.getItem(key(id))||'{}')}}catch{}return REC[id]=r};
const say=t=>document.querySelectorAll('.saved').forEach(e=>e.textContent=t);
const busy={};
async function push(id){if(!db)return;if(busy[id]){busy[id]=2;return}busy[id]=1;try{await db.doc(path(id)).set(JSON.parse(JSON.stringify(rec(id))));say('Saved to your account')}catch{say('Saved in this browser only')}const again=busy[id]===2;busy[id]=0;if(again)push(id)}
function save(id){const r=rec(id);dirty.add(id);r.updated=Date.now();try{localStorage.setItem(key(id),JSON.stringify(r));say('Saved in this browser')}catch{say('Not saved: this browser blocks storage')}clearTimeout(timers[id]);timers[id]=setTimeout(()=>push(id),1200)}
const cid=n=>'c'+String(n).padStart(3,'0');
const good=n=>n===1?RB.case1().good||(RB.case1().passed?RB.case1().code:''):rec(cid(n)).good;
const solved=n=>n===1?RB.case1().passed:rec(cid(n)).passed;

/* ---------- the alphabet: ink of all 95 printable letters ---------- */
let GL=null;
function glyphs(){if(GL)return GL;const w=8,h=12,S=6,c=el('canvas',{width:w*S,height:h*S}),x=c.getContext('2d',{willReadFrequently:true}),chars=Array.from({length:95},(_,i)=>String.fromCharCode(32+i)).join('');
  x.font=`600 ${h*S*.84}px "JetBrains Mono",monospace`;const k=Math.min(1.2,w*S/x.measureText('M').width);
  const ink=[...chars].map(s=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w*S,h*S);x.setTransform(k,0,0,1,w*S/2,h*S*.76);x.textAlign='center';x.fillStyle='#fff';x.fillText(s,0,0);const d=x.getImageData(0,0,w*S,h*S).data,o=Array(w*h).fill(0);
    for(let j=0;j<h*S;j++)for(let i=0;i<w*S;i++)o[(j/S|0)*w+(i/S|0)]+=d[(j*w*S+i)*4+3]/255/S/S;return o.map(v=>Math.round(v*9)/9)});
  return GL={chars,w,h,ink}}
const shapes=()=>glyphs().ink.map(k=>{const q=Array(6).fill(0);k.forEach((v,i)=>q[((i/8|0)/4|0)*2+(i%8>3?1:0)]+=v/16);return q});

/* ---------- drawing letters, and only letters ---------- */
function drawCells(cv,f){const d=Math.min(devicePixelRatio||1,2),W=Math.round((cv.clientWidth||360)*d),cw=W/f.cols,ch=cw/.6,H=Math.round(ch*f.rows);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.fillStyle='#000';x.fillRect(0,0,W,H);paintLetters(x,cw,ch,{...f,chars:String(f.chars)},'"JetBrains Mono",monospace')}

/* ---------- samples (2 x 3 a letter) to letters, chosen by shape ---------- */
let SV=null;const memo=new Map();
function letters(F,C,R){if(!SV){const q=shapes(),m=[0,1,2,3,4,5].map(z=>Math.max(...q.map(v=>v[z])));SV=q.map(v=>v.map((x,z)=>x/m[z]))}const g=glyphs().chars,W=C*2,col=new Float32Array(C*R*3),S=[0,0,0,0,0,0];let t='';
  for(let y=0;y<R;y++)for(let x=0;x<C;x++){let m=0,a=0,b=0,c=0;for(let z=0;z<6;z++){const i=((y*3+(z>>1))*W+x*2+(z&1))*3,v=Math.max(F[i],F[i+1],F[i+2]);S[z]=v;a+=F[i];b+=F[i+1];c+=F[i+2];if(v>m)m=v}
    if(m<.05){t+=' ';continue}let k=0;for(let z=0;z<6;z++){S[z]=clamp((S[z]/m)**1.7*m);k=k*10+Math.round(S[z]*9)}let n=memo.get(k);if(n===undefined){let d=1e9;for(let i=0;i<95;i++){let e=0;for(let z=0;z<6;z++){const f=SV[i][z]-Math.round(S[z]*9)/9;e+=f*f}if(e<d){d=e;n=i}}memo.set(k,n)}t+=g[n];const h=Math.max(a,b,c)||1,l=.3+.7*clamp(m);const i=(y*C+x)*3;col[i]=a/h*l;col[i+1]=b/h*l;col[i+2]=c/h*l}return{cols:C,rows:R,chars:t,colors:col}}
RB.draw={letters,drawCells};

/* ---------- sandbox ---------- */
const HELP=`
var RAMP=' .:-=+*#%@';
function _near(a,b,e){return typeof a==='number'&&Math.abs(a-b)<=(e||1e-6)}
function _eq(a,b){var f=function(k,v){return typeof v==='number'&&!isFinite(v)?String(v):v};return JSON.stringify(a,f)===JSON.stringify(b,f)}function _same(a,b,e){return !!a&&a.length===b.length&&Array.from(b).every(function(v,i){return _near(a[i],v,e||1e-6)})}
function _cam(){return{pos:[0,0,-5],yaw:0,pitch:0,zoom:1}}
function _cell(n,c){return{cols:1,rows:1,depth:new Float32Array([2]),point:new Float32Array(3),normal:new Float32Array(n),color:new Float32Array(c)}}
function _each(C,R,f){for(var r=0;r<R;r++)for(var c=0;c<C;c++)f((2*(c+.5)/C-1)*C*.6/R,1-2*(r+.5)/R,r*C+c)}
function _art(C,R,f){var s='';_each(C,R,function(x,y){var v=f(x,y);s+=RAMP[Math.max(0,Math.min(9,Math.round(v*9)))]||' '});return{cols:C,rows:R,chars:s}}
function _lit(C,R,o){var s='',k=[];for(var i=0;i<C*R;i++){var m=Math.max(o[i*3],o[i*3+1],o[i*3+2]),v=Math.pow(m/(1+m*.6),1/1.6);s+=m>0?RAMP[Math.max(1,Math.min(9,Math.round(v*9)))]:' ';for(var j=0;j<3;j++)k.push(m>0?o[i*3+j]/m*(.45+.55*v):0)}return{cols:C,rows:R,chars:s,colors:k}}
`;
// Each solved case gets a room of its own and hands out only the functions its contract names, so two cases can both have a helper called dot.
const gives=n=>n===1?['cellToScreen']:[...by(n).stub.matchAll(/^function (\w+)/gm)].map(m=>m[1]);
const room=n=>{const g=good(n),k=gives(n).join(', ');return g?`const { ${k} } = (() => {\n${g}\nreturn { ${k} };\n})();\n`:''};
const lines=s=>s.split('\n').length-1;
RB.runCase=(c,code)=>runCase(c,code);
// For caseview.js: the learner's solution, the record of a case, and a trial run that saves nothing.
RB.caseCode=n=>good(n);RB.caseRec=n=>rec(cid(n));
RB.tryCase=async(n,code)=>{if(n===1)return RB.tryOne(code);const c=by(n),o=await runCase({...c,tests:[...c.tests,['Your own check',"()=>typeof myCheck!=='function'||!!myCheck()"]]},code);if(o.e)return o;const t=c.tests.map(([h],i)=>[h,o.t[i]===1]);if(/function myCheck\b/.test(code))t.push(['Your own check',o.t[c.tests.length]===1]);return{t,draw:o.show?cv=>drawCells(cv,o.show):null}};
function runCase(c,code){return new Promise(res=>{
  const pre=(c.needs||[]).map(room).join('')+'\n',off=lines(pre),src=pre+'(function(){'+code+`\n;${HELP}
self.onmessage=async function(e){var G=e.data;self.G=G;var t=[${c.tests.map(t=>t[1]).join(',\n')}],p=[${c.trace.map(t=>t[1]).join(',\n')}],out={t:[],p:[]};
for(var f of t){try{var v=f();if(v&&typeof v.then==='function')v=await v;out.t.push(typeof v==='string'?v:v?1:0)}catch(x){out.t.push(String(x&&x.message||x))}}p.forEach(function(f){try{out.p.push(Number(f()))}catch(x){out.p.push(null)}});
${c.show?`try{out.show=(${c.show})()}catch(x){out.showErr=String(x&&x.message||x)}`:''}${c.sound?`try{out.sound=(${c.sound})()}catch(x){}`:''}
self.postMessage(out)};
})()`;
  let w;const u=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),end=v=>{clearTimeout(t);w?.terminate();URL.revokeObjectURL(u);res(v)},t=setTimeout(()=>end({e:'Stopped after 8 seconds. Is there a loop that never ends, or a promise that never settles?'}),8000);
  try{w=new Worker(u);w.onmessage=m=>end(m.data);w.onerror=x=>{x.preventDefault();const n=x.lineno-off;end({e:(x.message||'The code could not be read. Check brackets and commas.')+(x.lineno&&n>0&&n<=lines(code)+1?'\nnear line '+n:'')})};w.postMessage(glyphs())}catch(x){end({e:'This browser would not start the sandbox: '+x.message})}})}

/* ---------- case pages ---------- */
const cx=$('cx');let open=0;
const readBtns=r=>r.map(([k,v])=>el('button',{textContent:k==='p'?'Eberly p. '+v:'Gregory §'+v,onclick(){k==='p'?jump(v):sect(v)}}));
const field=(id,label,rows,val,on,cls='n')=>{const t=el('textarea',{id,rows,value:val||'',className:cls});t.oninput=()=>on(t.value);return[el('label',{htmlFor:id,textContent:label}),t]};
function renderCase(n){const c=by(n),id=cid(n),R=rec(id);open=n;if(!R.code)R.code=c.stub;cx.replaceChildren();
  const part=(cls,...k)=>{const s=el('section',{className:'band '+cls},el('div',{className:'in'},...k));cx.append(s);return s};
  const html=h=>{const d=el('div');d.innerHTML=h;return d};
  const jumpTo=(t,f)=>el('button',{textContent:t,onclick(){f().scrollIntoView()}});
  let S1,S2,S3;
  S1=part('cs',el('h2',{textContent:`Case ${n}: ${c.t}`}),el('p',{textContent:c.story}),el('p',{className:'q',textContent:c.q}),Object.assign(html(c.body),{className:'body'}),el('h3',{textContent:'A worked example, on something else'}),el('pre',{textContent:c.ex}),el('h3',{textContent:'Read the author'}),el('div',{className:'row'},...readBtns(c.reads)),RB.readingLinks?.('case',n)||'',c.also?el('p',{className:'src',textContent:c.also}):'');
  const tr=el('div',{className:'trace2'});c.trace.forEach(([l],i)=>{const t=el('input',{type:'text',id:'t'+i,value:R.pred[i]||'',autocomplete:'off',placeholder:'number'});t.oninput=()=>{R.pred[i]=t.value;save(id);gate()};tr.append(el('label',{htmlFor:'t'+i,textContent:l}),t)});
  const agree=el('p',{className:'src'});
  S2=part('paperlike',el('h2',{textContent:'Paper first'}),el('h3',{textContent:'The contract'}),html(c.contract),...field('cd','Your derivation, copied from the page',6,R.deriv,v=>{R.deriv=v;save(id)},''),el('h3',{textContent:'Hand trace'}),el('p',{textContent:'Work these out by hand. Fractions are fine.'}),tr,agree);
  const ed=el('textarea',{id:'ce',className:'ed',rows:18,value:R.code,spellcheck:false,autocapitalize:'off',autocomplete:'off'});ed.setAttribute('autocorrect','off');ed.setAttribute('aria-label','Your code');ed.oninput=()=>{R.code=ed.value;save(id)};
  const run=el('button',{className:'go',id:'cr',textContent:'Run it'}),gm=el('p',{className:'src'}),err=el('p',{className:'err'}),pic=el('canvas',{className:'pic',hidden:true}),pn=el('p',{className:'src',hidden:true}),list=el('ul',{className:'checks'}),snd=el('button',{textContent:'Play it',hidden:true}),saved=el('span',{className:'saved src'}),cpy=el('button',{textContent:'Copy my code',onclick(){copy(R.code,saved)}});
  pic.setAttribute('role','img');pic.setAttribute('aria-label','A picture drawn with your code');
  const clues=el('div'),cb=el('button',{onclick(){R.clues++;save(id);extras()}}),bugs=el('ul'),ask=el('div'),lock=el('p'),recall=el('p'),done=el('div',{className:'row csdone'});
  const kind=el('select',{id:'bk2'},...KINDS.map(k=>el('option',{textContent:k}))),bt=el('textarea',{className:'n',id:'bt2',rows:3}),form=el('form',{onsubmit(e){e.preventDefault();const t=bt.value.trim();if(!t)return;R.bugs.push({kind:kind.value,text:t});bt.value='';save(id);extras()}},el('label',{htmlFor:'bk2',textContent:'Which kind of gap?'}),kind,el('label',{htmlFor:'bt2',textContent:'What happened, and why the trace missed it'}),bt,el('div',{className:'row'},el('button',{textContent:'Add to the log'})));
  const mdn=el('span',{className:'src'});
  S3=part('cs',el('h2',{textContent:'Code'}),c.needs?.length?el('p',{className:'src',textContent:'This one uses your own code from: '+c.needs.map(k=>'case '+k).join(', ')+'.'}):'',ed,keysRow(ed),el('div',{className:'row'},run,cpy,saved),gm,err,pic,pn,snd,list,done,
    el('h3',{textContent:'Hints'}),clues,cb,el('h3',{textContent:'Bug log'}),form,bugs,el('h3',{textContent:'Review questions'}),lock,ask,el('h3',{textContent:'Recall'}),recall,el('h3',{textContent:'Publish'}),el('div',{className:'row'},el('button',{textContent:'Copy this case as Markdown',onclick(){copy(markdown(n),mdn)}}),mdn));
  {const pane=el('div',{className:'pane'}),bar=el('div',{className:'ptabs'},el('span',{className:'pid',textContent:'CASE '+String(n).padStart(2,'0')}),...[['Brief',()=>S1],['Paper',()=>S2],['Code',()=>S3]].map(([t,f])=>el('button',{textContent:t,onclick(){const x=f();(x.closest('.pane')&&matchMedia('(min-width:1100px)').matches?x.closest('.pane'):null)?x.closest('.pane').scrollTo({top:x.offsetTop-44,behavior:'smooth'}):x.scrollIntoView({behavior:'smooth'})}})));pane.append(S2,S3);cx.prepend(bar);cx.append(pane);cx.classList.add('split')}
  c.ask.forEach((q,i)=>ask.append(...field('q'+i,q,3,R.ans[i],v=>{R.ans[i]=v;save(id)})));
  const missing=()=>(c.needs||[]).filter(k=>!good(k));
  function gate(){const m=missing(),ok=c.trace.every((_,i)=>Number.isFinite(num(R.pred[i]||'')));run.disabled=!ok||m.length>0;gm.textContent=m.length?`This one runs on your own code from case ${m.join(' and case ')}. Read ahead freely; solve ${m.length>1?'those':'that'} first to run it.`:ok?'':'Run unlocks when every hand trace has a number. Predict first, then look.'}
  function extras(){clues.replaceChildren(...c.clues.slice(0,R.clues).map(t=>el('div',{className:'clue',textContent:t})));cb.disabled=R.clues>=c.clues.length;cb.textContent=cb.disabled?'No more hints. Compare your paper page with the lesson.':R.clues?'Show the next hint':'Show a hint';
    bugs.replaceChildren(...R.bugs.map((b,i)=>el('li',{},el('b',{textContent:b.kind+': '}),b.text,el('button',{textContent:'Remove',onclick(){R.bugs.splice(i,1);save(id);extras()}}))));
    ask.hidden=!R.passed;lock.textContent=R.passed?'If you can’t answer one of these, the case is still open.':'Review questions appear when every check passes.';
    recall.textContent=R.passed?'Rebuild it from a blank page on '+[1,3,7,14,30].map(k=>day(R.passed,k)).join(', ')+'. No notes.':'When the checks pass, your five recall dates appear here.';
    done.replaceChildren(...(R.passed?[el('button',{textContent:n<MAX?`Next: case ${n+1}`:'Open the workshop',onclick(){RB.go(n<MAX?'case-'+(n+1):'workshop')}}),el('button',{textContent:'Use it in the workshop',onclick(){RB.go('workshop')}}),el('button',{textContent:'Now in C++',onclick(){RB.go('cpp-'+n)}})]:[]))}
  snd.onclick=()=>playPass(snd._d);
  run.onclick=async()=>{run.disabled=true;err.textContent='';const o=await runCase(c,R.code);if(open!==n)return;R.runs++;gate();if(o.e){err.textContent=o.e;list.replaceChildren();pic.hidden=pn.hidden=true;save(id);return}
    const li=(ok,h,t)=>el('li',{className:ok?'ok':'no'},el('b',{textContent:h+'  '}),t);
    list.replaceChildren(...c.tests.map(([t],i)=>li(o.t[i]===1,o.t[i]===1?'pass':'not yet',t+(typeof o.t[i]==='string'?` (${o.t[i]})`:''))));
    const diff=c.trace.map(([l],i)=>{const p=num(R.pred[i]),v=o.p[i];return v!==null&&Number.isFinite(v)&&Math.abs(p-v)<.006?null:`${l.replace(/ =$/,'')}: you wrote ${R.pred[i]}, the code says ${v===null||!Number.isFinite(v)?'nothing usable':+v.toFixed(4)}`}).filter(Boolean);
    agree.textContent=diff.length?'Your page and the code disagree. '+diff.join('; ')+'. One of them is wrong. Which?':'Your page and the code agree.';list.append(li(!diff.length,diff.length?'look':'trace',agree.textContent));
    if(o.show){pic.hidden=false;drawCells(pic,o.show)}else pic.hidden=true;pn.hidden=!(o.show&&c.showNote);pn.textContent=c.showNote||'';snd.hidden=!o.sound;snd._d=o.sound;
    if(o.t.every(v=>v===1)){R.good=R.code;if(!R.passed)R.passed=today()}save(id);extras();route();if(R.passed)document.dispatchEvent(new Event('relight-solved'))};
  gate();extras();cx.querySelectorAll('[data-fig]').forEach(d=>FIG[d.dataset.fig]?.(d));window.RCASE?.open(n)}
function markdown(n){const c=by(n),R=rec(cid(n)),g=t=>(t||'').trim()||'*Not written yet.*';return `# ${c.t}

*Case ${n} of building an ASCII renderer from scratch.*

## The question

${c.q}

## My derivation

${g(R.deriv)}

## The code

\`\`\`js
${(R.code||c.stub).trim()}
\`\`\`

## What went wrong

${R.bugs.length?R.bugs.map(b=>`- **${b.kind}.** ${b.text}`).join('\n'):'*No bugs logged.*'}

## What I can explain now

${R.passed?c.ask.map((q,i)=>`**${q}**\n\n${g(R.ans[i])}`).join('\n\n'):'*The case is still open.*'}

Runs: ${R.runs}. Clues used: ${R.clues}. ${R.passed?'Passed '+R.passed+'.':'Still open.'}

## Sources

${c.reads.map(([k,v])=>k==='p'?`- David H. Eberly, *3D Game Engine Design*, 2nd ed., p. ${v}`:`- Jason Gregory, *Game Engine Architecture*, 3rd ed., §${v}`).join('\n')}
${c.also?'- '+c.also+'\n':''}- Checks and case text: Claude, as VESPER
`}
let ac=null;function playPass(d){if(!d)return;ac??=new (window.AudioContext||window.webkitAudioContext)();ac.resume();const b=ac.createBuffer(1,ac.sampleRate*.09,ac.sampleRate),s=b.getChannelData(0);for(let i=0;i<s.length;i++)s[i]=Math.sin(i/ac.sampleRate*6.283*1900*(1-i/s.length*.45))*Math.exp(-i/s.length*6);
  const one=(t,l,r)=>{if(![t,l,r].every(Number.isFinite))return;const q=ac.createBufferSource(),m=ac.createChannelMerger(2);q.buffer=b;[l,r].forEach((v,i)=>{const g=ac.createGain();g.gain.value=clamp(v)*.6;q.connect(g);g.connect(m,0,i)});m.connect(ac.destination);q.start(t)};
  const t0=ac.currentTime+.1;d.forEach((p,i)=>{one(t0+i*.5+p.at,p.l,p.r);one(t0+i*.5+p.eat,0,p.e*.7)})}

/* ---------- small instruments inside the lessons ---------- */
const NS='http://www.w3.org/2000/svg';
function dial(host,w,h,start,draw){const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox',`0 0 ${w} ${h}`);s.setAttribute('role','img');s.setAttribute('aria-label','Drag to explore');s.setAttribute('class','dial');const o=el('div',{className:'dialout'});host.append(s,o);
  const up=(x,y)=>{const[g,t]=draw(clamp(x,0,w),clamp(y,0,h));s.innerHTML=g;o.textContent=t};let on=false;const mv=e=>{const b=s.getBoundingClientRect();up((e.clientX-b.left)/b.width*w,(e.clientY-b.top)/b.height*h)};
  s.onpointerdown=e=>{on=true;s.setPointerCapture(e.pointerId);mv(e)};s.onpointermove=e=>on&&mv(e);s.onpointerup=s.onpointercancel=()=>on=false;up(...start)}
const ln=(a,b,c,d,k='#93b3a6',w=2)=>`<path d="M${a} ${b}L${c} ${d}" stroke="${k}" stroke-width="${w}" fill="none"/>`,ci=(x,y,r,f='#ffb224',st='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${st}"/>`,tx=(x,y,t)=>`<text x="${x}" y="${y}" fill="#e2efe9" font-size="13" font-family="monospace">${t}</text>`,f2=v=>v.toFixed(2).replace('-','−');
const FIG={
letters(h){const s=shapes(),g=glyphs(),box=el('div',{className:'abc'}),o=el('div',{className:'zones'});const mxv=[0,1,2,3,4,5].map(z=>Math.max(...s.map(q=>q[z])));
  const pick=i=>{[...box.children].forEach((b,k)=>b.ariaPressed=k===i);o.replaceChildren(el('span',{className:'big',textContent:g.chars[i]}),el('div',{className:'six'},...s[i].map((v,z)=>{const q=v/mxv[z];return el('i',{textContent:q.toFixed(2),style:`background:rgba(255,178,36,${q});color:${q>.55?'#1b1200':'#e2efe9'}`})})),el('span',{textContent:`code ${32+i}. Shape vector after normalising.`}))};
  [...g.chars].forEach((c,i)=>{const b=el('button',{textContent:c===' '?'sp':c,onclick(){pick(i)}});b.setAttribute('aria-label','Letter '+(c===' '?'space':c));box.append(b)});h.append(el('p',{},el('b',{textContent:'All 95. '}),'Tap a letter to see where its ink sits.'),box,o);pick(15)},
dot(h){dial(h,320,220,[240,60],(x,y)=>{const a=x-160,b=110-y,l=Math.hypot(a,b)||1,c=a/l;return[ln(160,110,250,110,'#e2efe9',3)+ln(160,110,160+90*a/l,110-90*b/l,'#ffb224',3)+ci(160+90*a/l,110-90*b/l,9)+ln(160+90*c,110,160+90*a/l,110-90*b/l,'#2f6350',1)+ln(160,114,160+90*c,114,c<0?'#ff6ba6':'#39ffa0',5),`angle ${Math.round(Math.acos(clamp(c,-1,1))*57.2958)}°   dot ${f2(c)}`]})},
march(h){dial(h,320,220,[300,96],(x,y)=>{const E=[20,110],l=Math.hypot(x-20,y-110)||1,d=[(x-20)/l,(y-110)/l],S=p=>Math.min(Math.hypot(p[0]-150,p[1]-165)-38,Math.hypot(p[0]-230,p[1]-70)-34);let t=0,g=ci(150,165,38,'#143428')+ci(230,70,34,'#143428'),n=0,hit=false;for(;n<40&&t<330;n++){const p=[E[0]+d[0]*t,E[1]+d[1]*t],q=S(p);if(q<.6){hit=true;break}g+=ci(p[0],p[1],q,'none','#39ffa066');t+=q}t=Math.min(t,330);return[g+ln(20,110,20+d[0]*t,110+d[1]*t,'#ffb224')+ci(20,110,6,'#e2efe9')+(hit?ci(20+d[0]*t,110+d[1]*t,6):''),`${hit?'Hit':'Missed'} after ${n} steps. Each circle is how far it is safe to walk.`]})},
fade(h){dial(h,320,200,[110,60],(x,y)=>{const a=x-40,d=Math.max(.1,Math.hypot(a,170-y)/50),c=Math.max(0,(170-y)/(d*50)),fa=1/(1+(d/2)**2);let g=ln(0,170,320,170,'#e2efe9',3);g+=ln(40,170,40,120,'#39ffa0',2)+tx(46,130,'N')+ln(40,170,x,Math.min(y,170),'#ffb224')+ci(x,Math.min(y,170),9);return[g+ci(40,170,5,'#e2efe9'),`facing ${f2(c)} × fade ${f2(fa)} (${d.toFixed(1)} m, reach 2 m) = ${f2(c*fa)}`]})},
tri(h){dial(h,320,220,[150,120],(x,y)=>{const A=[50,190],B=[280,170],C=[140,25],e=(a,b,p)=>(b[0]-a[0])*(a[1]-p[1])-(a[1]-b[1])*(p[0]-a[0]),p=[x,y],w=e(A,B,C),a=e(B,C,p)/w,b=e(C,A,p)/w,c=e(A,B,p)/w,i=a>=0&&b>=0&&c>=0;return[`<path d="M50 190L280 170L140 25Z" fill="${i?'#1c4a3a':'#10261f'}" stroke="#93b3a6"/>`+[A,B,C].map(q=>ln(...q,x,y,'#2f6350',1)).join('')+tx(34,204,'A')+tx(286,176,'B')+tx(136,18,'C')+ci(x,y,8),`weights A ${f2(a)}  B ${f2(b)}  C ${f2(c)}   ${i?'inside':'outside'}`]})},
mirror(h){dial(h,320,200,[60,40],(x,y)=>{y=Math.min(y,165);const a=160-x,b=170-y,l=Math.hypot(a,b),c=b/l,F=.04+.96*(1-c)**5;return[ln(0,170,320,170,'#e2efe9',3)+ln(160,170,160,110,'#39ffa0')+tx(166,118,'N')+ln(x,y,160,170,'#ffb224')+ci(x,y,8)+`<path d="M160 170L${160+a/l*120} ${170-b/l*120}" stroke="#ff6ba6" stroke-width="${1+F*9}"/>`,`${Math.round(Math.acos(c)*57.2958)}° from the normal. Reflects ${Math.round(F*100)}%. Thicker means brighter.`]})},
average(h){const cv=el('canvas',{className:'pic'}),o=el('div',{className:'dialout'}),b=el('button',{textContent:'Add samples'}),C=48,R=14,n=C*R;let a=new Float32Array(n),k=0;const step=m=>{for(let s=0;s<m;s++){k++;for(let i=0;i<n;i++){const t=.1+.8*(i%C)/C;a[i]+=((Math.random()<t?1:0)-a[i])/k}}drawCells(cv,{cols:C,rows:R,chars:[...a].map(v=>RAMP[Math.round(v*9)]).join('')});o.textContent=`${k} samples a cell. Typical noise about ${Math.round(45/Math.sqrt(k))}%.`};b.onclick=()=>step(k<4?1:k);h.append(cv,o,el('div',{className:'row'},b));step(1)},
travel(h){const W=340,H=296,F=150,K=40,s=document.createElementNS(NS,'svg'),o=el('div',{className:'dialout'}),b=el('button',{textContent:'Let light choose'}),P={lamp:[270,40],eye:[60,90],touch:[215,F]},N=3.33564;s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.setAttribute('class','dial');s.setAttribute('role','img');s.setAttribute('aria-label','Lamp, eye and mirror floor. Drag the lamp, the eye or the touch point');h.append(s,o,el('div',{className:'row'},b));o.style.whiteSpace='pre-line';
  const L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),best=()=>{const a=F-P.eye[1],c=F-P.lamp[1];return P.eye[0]+(P.lamp[0]-P.eye[0])*a/(a+c)},pulse=document.createElementNS(NS,'circle');pulse.setAttribute('r',6);pulse.setAttribute('fill','#fff');
  const draw=()=>{const{lamp:l,eye:e,touch:t}=P,g=[l[0],2*F-l[1]],d1=L(l,t),d2=L(t,e),m=(d1+d2)/K,min=L(g,e)/K,ok=Math.abs(t[0]-best())<1.5,ai=Math.round(Math.atan2(Math.abs(l[0]-t[0]),F-l[1])*57.2958),ao=Math.round(Math.atan2(Math.abs(e[0]-t[0]),F-e[1])*57.2958),c=ok?'#39ffa0':'#ff6ba6';
    s.innerHTML=`<rect y="${F}" width="${W}" height="${H-F}" fill="#071a22"/>`+ln(0,F,W,F,'#e2efe9',3)+`<path d="M${t[0]} ${F}L${g[0]} ${g[1]}" stroke="#ffb224" stroke-dasharray="4 5" opacity=".7"/>`+(ok?'':`<path d="M${e[0]} ${e[1]}L${g[0]} ${g[1]}" stroke="#39ffa0" stroke-dasharray="2 6" opacity=".6"/>`)+`<path d="M${t[0]} ${F}V${F-46}" stroke="#93b3a6" stroke-dasharray="3 3"/>`+ln(...l,...t,c,3)+ln(...t,...e,c,3)+ci(...l,11)+tx(l[0]-16,l[1]-16,'lamp')+ci(...g,10,'#ffb22455','#ffb224')+tx(g[0]-20,g[1]+26,'image')+ci(...e,9,'#e2efe9')+ci(...e,4,'#010507')+tx(e[0]-12,e[1]-15,'eye')+ci(t[0],F,9,c,'#010507');s.append(pulse);
    o.textContent=`Path ${m.toFixed(2)} m, ${(m*N).toFixed(1)} nanoseconds. Straight to the image: ${min.toFixed(2)} m.\nAngle in ${ai}°, angle out ${ao}°. ${ok?'This is the path light takes.':'Light doesn’t go this way. Find the shortest path.'}`};
  let on=null;const mv=e=>{const q=s.getBoundingClientRect(),x=(e.clientX-q.left)/q.width*W,y=(e.clientY-q.top)/q.height*H;if(!on)on=Object.keys(P).sort((a,b)=>L(P[a],[x,y])-L(P[b],[x,y]))[0];P[on]=on==='touch'?[clamp(x,8,W-8),F]:[clamp(x,14,W-14),clamp(y,24,F-16)];draw()};
  s.onpointerdown=e=>{on=null;s.setPointerCapture(e.pointerId);mv(e)};s.onpointermove=e=>on&&mv(e);s.onpointerup=s.onpointercancel=()=>on=null;b.onclick=()=>{P.touch=[best(),F];draw()};draw();
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches,go=t=>{if(!s.isConnected)return;const d1=L(P.lamp,P.touch),d=d1+L(P.touch,P.eye),q=still?d1:(t/1000*110)%(d+60),A=q<d1?[P.lamp,P.touch,q/d1]:[P.touch,P.eye,Math.min(1,(q-d1)/(d-d1))];pulse.setAttribute('cx',A[0][0]+(A[1][0]-A[0][0])*A[2]);pulse.setAttribute('cy',A[0][1]+(A[1][1]-A[0][1])*A[2]);if(!still)requestAnimationFrame(go)};requestAnimationFrame(go)},
corridor(h){dial(h,340,190,[300,90],(x,y)=>{const r=clamp(x/340,.02,.99);let g='',l=1;for(let i=0;i<13;i++){const w=300*Math.pow(.8,i),H=160*Math.pow(.8,i),c=Math.round(230*l),X=170-w/2,Y=95-H/2;g+=`<rect x="${X}" y="${Y}" width="${w}" height="${H}" fill="rgb(${c*.16|0},${c*.2|0},${c*.18|0})" stroke="rgb(${c},${c*.82|0},${c*.5|0})" stroke-width="2"/>`;l*=r}const n=r>.985?'hundreds of':Math.ceil(Math.log(.01)/Math.log(r));return[g+ln(0,186,340,186,'#1c3d31',6)+ln(0,186,x,186,'#ffb224',6),`Drag sideways. Each bounce keeps ${Math.round(r*100)}%. After 5 bounces: ${(r**5*100).toFixed(0)}%. Under 1% after ${n} bounces.`]})},
pan(h){dial(h,320,170,[160,30],(x,y)=>{const a=clamp(Math.atan2(x-160,150-y),-1.5708,1.5708),t=(a+1.5708)/2,l=Math.cos(t),r=Math.sin(t);return[ci(160,150,14,'#e2efe9')+ln(160,150,x,Math.min(y,150),'#2f6350')+ci(x,Math.min(y,150),9)+`<rect x="20" y="${150-l*100}" width="22" height="${l*100}" fill="#39ffa0"/><rect x="278" y="${150-r*100}" width="22" height="${r*100}" fill="#39ffa0"/>`,`left ${f2(l)}   right ${f2(r)}   power ${f2(l*l+r*r)}`]})}};

/* ---------- the route ---------- */
function route(){const L=[[1,'Screen coordinates and aspect ratio','A cell only knows its column and row. Where is that on the screen?'],...CASES.map(c=>[c.id,c.t,c.q])];
  const item=([n,t,q])=>el('li',{},el('span',{className:'n',textContent:String(n).padStart(2,'0')}),el('div',{},el('a',{href:'#case-'+n,textContent:t}),solved(n)?el('span',{className:'won',textContent:'solved '+day(solved(n),0)}):''),el('span',{className:'src',textContent:q}));
  const link=(n,t,q,h)=>el('li',{},el('span',{className:'n',textContent:n}),el('div',{},el('a',{href:h,textContent:t})),el('span',{className:'src',textContent:q}));
  if(!window.CRAFT)return;const T=window.RCASE;
  const mods=p=>{const ids=[...new Set(L.filter(l=>l[0]>=p.from&&l[0]<=p.to).flatMap(l=>CRAFT.C[l[0]].first.map(f=>f[0])))];return el('p',{className:'src'},'Lessons it uses: ',...ids.flatMap((id,i)=>{const q=RPATH.find(id);return[i?', ':'',el('a',{href:'#res-'+id,textContent:q?q.name+' ('+id+')':id})]}),'. Each case names the exact section.')};
  const one=l=>{const x=item(l);if(T?.mastered(l[0])){const w=x.querySelector('.won');if(w)w.textContent='mastered'}return x};
  const parts=CRAFT.PARTS.map((p,i)=>[`Part ${i+1}`,p.t,p.goal,[...(p.from===22?[link('','People: the instrument','Try the shadow, mesh and skeleton views before the cases.','#people')]:[]),...L.filter(l=>l[0]>=p.from&&l[0]<=p.to).map(one),el('li',{className:'partend'},el('span',{className:'n',textContent:'→'}),el('div',{},el('b',{textContent:'At the end: '}),p.show),el('span',{className:'src'},mods(p)))]]);
  const P=[...parts,
    ['After that','C++ and Windows Terminal','The same engine in C++17, then a complete terminal game: buffers, colour, input, maps, lighting and collision.',[link('36–42','The machine','Terminal output, input and timing on Windows.','#cpp'),link('43–52','A whole game','Raycaster, lighting, sprites, collision and HUD.','#cpp')]],
    ['Appendix','Reference','Your own repository, the books, the defence questions and the video series.',[link('A','Your source','How ya1-oa.github.io is laid out, and the nine-build rebuild plan.','#source'),link('B','Books','Eberly and Gregory, with the pages each case uses.','#books'),link('C','Defence','71 interview questions with marking points.','#defence'),link('D','Publish','Write-ups and the episode plan.','#publish'),link('E','Real code','Annotated excerpts from Wolfenstein 3D, Quake III, raylib, CPython, Redis, termbox and more.','#real')]]];
  $('steps').replaceChildren(...P.flatMap(([a,b,c,items])=>[el('li',{className:'parthead'},el('div',{className:'part',textContent:a+'  ·  '+b}),el('p',{className:'src',textContent:c})),...items]));
  const k=L.filter(l=>solved(l[0])).length;$('score').textContent=`${k} of ${MAX} cases solved`+(T?`, ${L.filter(l=>T.mastered(l[0])).length} mastered`:'')}
RB.repaintCases=route;

/* ---------- the workshop ---------- */
const MAIN=`// frame runs again and again. Give back one letter per cell.
// This starter is only a moving sign. Delete it and build your engine here.
// Every case you've solved is already loaded: call your functions by name.

function frame(s) {
  // s.t seconds, s.dt seconds since last frame, s.cols, s.rows, s.cellW, s.cellH
  // s.keys.forward, back, left, right, turnLeft, turnRight, use
  // s.glyphs.chars (95 letters), s.glyphs.ink, s.glyphs.w, s.glyphs.h
  // s.station: a practice platform (see case 20).  s.saved: whatever you last saved
  // You may also return: sounds, voices, room, save (see the notes below the editor)
  const words = '  MIND THE GAP BETWEEN WHAT YOU KNOW AND WHAT YOU CAN BUILD  ';
  const middle = Math.floor(s.rows / 2);
  let chars = '';
  const colors = new Float32Array(s.cols * s.rows * 3);
  for (let row = 0; row < s.rows; row++) {
    for (let col = 0; col < s.cols; col++) {
      const i = row * s.cols + col;
      const on = row === middle;
      chars += on ? words[(col + Math.floor(s.t * 8)) % words.length] : (row === middle - 2 || row === middle + 2 ? '=' : ' ');
      colors[i * 3] = 1;
      colors[i * 3 + 1] = on ? 0.7 : 0.3;
      colors[i * 3 + 2] = on ? 0.2 : 0.1;
    }
  }
  return { chars, colors };
}
`;
const W=rec('main');if(!Array.isArray(W.files)||!W.files.length)W.files=[{name:'main',code:W.code||MAIN}];
let tab=W.files.length-1;const wed=$('wed'),file=()=>W.files[tab]||W.files[tab=0];
wed.oninput=()=>{file().code=wed.value;save('main')};$('wkeys').replaceWith(keysRow(wed));
function tabs(){wed.value=file().code;$('wname').value=file().name;$('wtabs').replaceChildren(...W.files.map((f,i)=>el('button',{textContent:f.name,ariaPressed:i===tab,onclick(){tab=i;tabs()}})),el('button',{textContent:'Add a file',onclick(){W.files.splice(tab,0,{name:'part '+W.files.length,code:'// Loaded before the files to its right.\n'});save('main');tabs()}}));$('wdel').disabled=W.files.length<2}
$('wname').oninput=()=>{file().name=$('wname').value.slice(0,24)||'untitled';save('main');$('wtabs').children[tab].textContent=file().name};
const twice=(b,ask,fn)=>{const t=b.textContent;b.onclick=()=>{if(b.dataset.sure){delete b.dataset.sure;b.textContent=t;fn()}else{b.dataset.sure=1;b.textContent=ask;setTimeout(()=>{if(b.dataset.sure){delete b.dataset.sure;b.textContent=t}},4000)}}};
twice($('wdel'),'This deletes the file. Tap again',()=>{W.files.splice(tab,1);tab=Math.max(0,tab-1);save('main');tabs()});
twice($('wreset'),'This replaces the open file. Tap again',()=>{file().code=MAIN;save('main');tabs()});
const SAVE='relight-game-save',getSave=()=>{try{return localStorage.getItem(SAVE)||''}catch{return''}};
twice($('wforget'),'This erases the game’s saved progress. Tap again',()=>{try{localStorage.removeItem(SAVE)}catch{}$('wstat').textContent='Game save erased.'});
const PICS={},RECS={};const box2=(m,k,v)=>new Promise(r=>{try{const o=indexedDB.open('relight-mine',1);o.onupgradeneeded=()=>o.result.createObjectStore('f');o.onerror=()=>r(null);o.onsuccess=()=>{const t=o.result.transaction('f',m).objectStore('f'),q=m==='readwrite'?(v===undefined?t.delete(k):t.put(v,k)):k?t.get(k):t.getAllKeys();q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}}catch{r(null)}});
const clean=n=>n.replace(/\.[^.]+$/,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().slice(0,30)||'mine';
async function addPic(name,blob){const i=await createImageBitmap(blob),k=Math.min(1,160/Math.max(i.width,i.height)),w=Math.max(1,Math.round(i.width*k)),h=Math.max(1,Math.round(i.height*k)),c=el('canvas',{width:w,height:h}),x=c.getContext('2d');x.drawImage(i,0,0,w,h);PICS[name]={w,h,d:x.getImageData(0,0,w,h).data};mineList()}
const recBank={};async function addRec(name,buf){try{ac2??=new(window.AudioContext||window.webkitAudioContext)();recBank[name]=await ac2.decodeAudioData(buf.slice(0));RECS[name]=1;mineList()}catch{$('mines').textContent='That file could not be read as sound. Try WAV, MP3 or M4A.'}}
function mineList(){const row=(n,k,t)=>el('li',{},el('b',{textContent:n}),' '+t+' ',el('button',{textContent:'Remove',onclick(){if(k==='p')delete PICS[n];else{delete RECS[n];delete recBank[n]}box2('readwrite',k+':'+n);mineList();if(ww)start()}}));$('mine').replaceChildren(...Object.entries(PICS).map(([n,p],i)=>row(n,'p',`picture, ${p.w} × ${p.h}`+(i===Object.keys(PICS).length-1?', on the first poster':''))),...Object.keys(RECS).map(n=>row(n,'s',`recording, ${recBank[n].duration.toFixed(1)} s`)))}
$('addpic').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const n=clean(f.name);await addPic(n,f);box2('readwrite','p:'+n,f);$('mines').textContent='Added. Run to see it.';if(ww)start()}catch{$('mines').textContent='That picture could not be read. Try JPG or PNG.'}};
$('addrec').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const n=clean(f.name);await addRec(n,await f.arrayBuffer());if(RECS[n])box2('readwrite','s:'+n,f)};
(async()=>{for(const k of await box2('readonly')||[]){const b=await box2('readonly',k);if(!b)continue;try{k[0]==='p'?await addPic(k.slice(2),b):await addRec(k.slice(2),await b.arrayBuffer())}catch{}}})();
const bundle=()=>{let s='';for(let n=1;n<=MAX;n++){const g=room(n);if(g)s+=`// ---- case ${n} ----\n${g}`}return s};
const mine=()=>W.files.map(f=>f.code).join('\n');
const where=n=>{for(const f of W.files){const k=lines(f.code)+1;if(n<=k)return` in “${f.name}”, near line ${n}`;n-=k}return''};
const keys={};let ww=null,wid=0,wcols=64,fps=0,ac2=null,au=null,times=[];
const HALT=t=>{wid++;ww?.terminate();ww=null;au?.stop();au=null;$('wrun').textContent='Run';const hb=$('hrun');if(hb)hb.textContent='Run my frame';if(t!==undefined)$(STAT).textContent=t};
let OUT='wout',STAT='wstat';
RB.goodCode=n=>good(n);RB.caseBy=n=>by(n);
RB.solvedSet=()=>{const S=new Set();for(let n=1;n<=MAX;n++)if(solved(n))S.add(n);return S};
RB.homeStart=()=>{if(ww&&OUT==='hout'){HALT('Stopped');RB.homeRunning=false;return}OUT='hout';STAT='hstat';RB.homeRunning=true;start();$('hrun').textContent='Stop'};
function start(){HALT('Starting…');$('werr').textContent='';$('wrun').textContent='Stop';times=[];const id=wid,pre=bundle(),off=lines(pre),code=mine(),src=pre+'(function(){'+code+`\n;(function(){var G,K,last='';self.onmessage=function(e){if(e.data.glyphs){G=e.data.glyphs;K=(${stationKit.toString()})(G);var P=e.data.pics||{};for(var n in P){K.textures.set(n,P[n]);K.textures.set('mine',P[n]);K.boxes.forEach(function(b){if(b.mat.tex==='poster'&&!b._k){b._k=1}});K.mine=n}if(K.mine){var b=K.boxes.find(function(b){return b.mat.tex==='poster'}),t=K.textures.get('mine');b.mat=Object.assign({},b.mat,{tex:'mine'});b.max[2]=b.min[2]+1.9*t.w/t.h}return}try{if(typeof frame!=='function')throw new Error('I cannot find a function named frame');var s=e.data;s.glyphs=G;K.update(s.t,Math.min(s.dt,.1));s.station=K;var a=performance.now(),r=frame(s);if(!r||!r.chars)throw new Error('frame must return { chars, colors }');var c=typeof r.chars==='string'?r.chars:Array.from(r.chars).join('');if(c.length!==s.cols*s.rows)throw new Error('frame gave '+c.length+' letters. This screen needs '+s.cols*s.rows);var m={chars:c,colors:r.colors||null,ms:performance.now()-a,sounds:r.sounds||null,voices:r.voices||null,room:r.room};if(typeof r.save==='string'&&r.save!==last)m.save=last=r.save;self.postMessage(m)}catch(x){self.postMessage({e:String(x&&x.message||x)})}}})()})();`;
  const cv=$(OUT),u=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));let t0=performance.now(),last=t0,dog,sent=0;const rows=Math.round(wcols*.6*(innerWidth<600?.95:.6)),saved=getSave();
  const fail=m=>{if(id!==wid)return;clearTimeout(dog);HALT('Stopped');if(OUT==='hout')$('hstat').textContent=m+'\nFix it in the workshop, then come back.';else $('werr').textContent=m};
  try{ww=new Worker(u)}catch(x){return fail('This browser would not start the sandbox: '+x.message)}
  const ask=()=>{if(id!==wid||!ww)return;const n=performance.now(),dt=(n-last)/1000;last=n;fps=fps*.9+(dt?1/dt:0)*.1;dog=setTimeout(()=>fail('Stopped: one frame took over 6 seconds.'),6000);ww.postMessage({t:(n-t0)/1000,dt,cols:wcols,rows,cellW:3,cellH:5,keys:{...keys},saved})};
  ww.onerror=x=>{x.preventDefault();const n=x.lineno-off;fail((x.message||'The code could not be read.')+(x.lineno&&n>0?where(n):''))};
  ww.onmessage=m=>{if(id!==wid)return;clearTimeout(dog);const d=m.data;if(d.e)return fail(d.e);drawCells(cv,{cols:wcols,rows,chars:d.chars,colors:d.colors});
    if(d.sounds||d.voices||au){try{ac2??=new(window.AudioContext||window.webkitAudioContext)();ac2.resume();au??=makeAudio(ac2,recBank);au.play(d)}catch{}}
    if(d.save!==undefined)try{localStorage.setItem(SAVE,d.save)}catch{}
    times.push(d.ms);if(times.length>90)times.shift();if(sent++%10===0)$(STAT).textContent=`${wcols} × ${rows} letters, ${fps.toFixed(0)} a second\nYour code: ${(times.reduce((a,b)=>a+b)/times.length).toFixed(0)} ms on average, ${Math.max(...times).toFixed(0)} ms at worst`;requestAnimationFrame(ask)};
  ww.postMessage({glyphs:glyphs(),pics:PICS});ask()}
$('wstat').style.whiteSpace='pre-line';
let dl=null;window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
$('wrec').onclick=async()=>{const cv=$('wout'),say=t=>$('wrecs').textContent=t;if(!ww)return say('Press Run first.');const T=['video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>window.MediaRecorder?.isTypeSupported?.(t));if(!cv.captureStream||!T)return say('This browser can’t record a canvas. Use your phone’s screen recording.');
  const st=cv.captureStream(30),r=new MediaRecorder(st,{mimeType:T,videoBitsPerSecond:8e6}),parts=[];r.ondataavailable=e=>e.data.size&&parts.push(e.data);$('wrec').disabled=true;r.start();for(let s=8;s>0;s--){say(`Recording… ${s}`);await new Promise(q=>setTimeout(q,1000))}
  r.onstop=async()=>{$('wrec').disabled=false;const b=new Blob(parts,{type:T});if(!dl)return say('Recorded, but this view can’t save files. Use your phone’s screen recording.');try{await dl.save({filename:'hall-clip.'+(T.includes('mp4')?'mp4':'webm'),data:b});say('Saved.')}catch{say('Not saved.')}};r.stop()};
$('wrun').onclick=()=>{OUT='wout';STAT='wstat';if(ww)return HALT('Stopped');try{ac2??=new(window.AudioContext||window.webkitAudioContext)();ac2.resume()}catch{}start()};
[48,64,80,120].forEach(n=>$('wcols').append(el('button',{textContent:n+' wide',ariaPressed:n===wcols,onclick(){wcols=n;[...$('wcols').children].forEach(b=>b.ariaPressed=b===this);if(ww)start()}})));
const PAD=[['turnLeft','Turn left'],['forward','Forward'],['turnRight','Turn right'],['left','Left'],['back','Back'],['right','Right'],['use','Use']];
PAD.forEach(([k,t])=>{const b=el('button',{textContent:t});b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true};b.onpointerup=b.onpointercancel=()=>keys[k]=false;b.oncontextmenu=e=>e.preventDefault();$('wpad').append(b)});
const KM={w:'forward',s:'back',a:'left',d:'right',ArrowUp:'forward',ArrowDown:'back',ArrowLeft:'turnLeft',ArrowRight:'turnRight',e:'use'};
for(const[ev,v]of[['keydown',true],['keyup',false]])addEventListener(ev,e=>{const k=KM[e.key]||KM[(e.key||'').toLowerCase()];if(!k||/TEXTAREA|INPUT|SELECT/.test(e.target.tagName)||!ww)return;keys[k]=v;e.preventDefault()});
function loaded(){const have=[];for(let n=1;n<=MAX;n++)if(good(n))have.push(n);$('wload').textContent=have.length?'Loaded from your solved cases: '+have.join(', ')+'.':'Nothing loaded yet. Each case you solve adds its functions here.'}
tabs();

/* ---------- exports ---------- */
const packed=()=>{const g=glyphs();return `const GLYPHS = (() => {
  // Ink of the 95 printable ASCII letters, 8 x 12 each, one digit (0-9) per point.
  const chars = ${JSON.stringify(g.chars)}, w = 8, h = 12;
  const data = ${JSON.stringify(g.ink.map(k=>k.map(v=>Math.round(v*9)).join('')).join(''))};
  const ink = [...chars].map((_, i) => [...data.slice(i * 96, i * 96 + 96)].map(d => d / 9));
  return { chars, w, h, ink };
})();`};
const engine=()=>`const ENGINE = (() => {\n${bundle()}return (() => {\n${W.files.map(f=>`// ---- ${f.name.replace(/[^ -~]/g,'')} ----\n${f.code}\n`).join('')}return { frame, toAnsi: typeof toAnsi === 'function' ? toAnsi : null };\n})();\n})();`;
const b64=d=>{let s='';for(let i=0;i<d.length;i+=4)s+=String.fromCharCode(d[i],d[i+1],d[i+2]);return btoa(s)};
const usesKit=()=>/\bstation\b/.test(mine()),kit=()=>usesKit()?`${stationKit.toString()}\nconst STATION = stationKit(GLYPHS);\n{ // my pictures, 3 bytes a point\n  const PICS = ${JSON.stringify(Object.fromEntries(Object.entries(PICS).map(([n,p])=>[n,[p.w,p.h,b64(p.d)]])))};\n  for (const n in PICS) { const [w, h, s] = PICS[n], raw = atob(s), d = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) d[i * 4 + k] = raw.charCodeAt(i * 3 + k); d[i * 4 + 3] = 255; } STATION.textures.set(n, { w, h, d }); STATION.textures.set('mine', { w, h, d }); }\n  const b = STATION.boxes.find(b => b.mat.tex === 'poster'), t = STATION.textures.get('mine'); if (b && t) { b.mat = { ...b.mat, tex: 'mine' }; b.max[2] = b.min[2] + 1.9 * t.w / t.h; }\n}`:'const STATION = null;';
const termFile=()=>`// hall.mjs - run with: node hall.mjs   (Ctrl+C or q to leave)
// The engine below is mine. The runner at the end is plumbing from the Relight field book.
import fs from 'node:fs';
${packed()}
${kit()}
${engine()}
// ---- runner ----
const out = process.stdout, held = {}, HOLD = 160, FILE = 'hall-save.json';
let saved = ''; try { saved = fs.readFileSync(FILE, 'utf8'); } catch {}
let kept = saved;
const MAP = { w: 'forward', s: 'back', a: 'left', d: 'right', e: 'use', '\\x1b[A': 'forward', '\\x1b[B': 'back', '\\x1b[D': 'turnLeft', '\\x1b[C': 'turnRight' };
const leave = () => { out.write('\\x1b[0m\\x1b[?25h\\x1b[?1049l'); process.exit(); };
if (process.stdin.isTTY) process.stdin.setRawMode(true);
process.stdin.on('data', b => { const k = String(b); if (k === '\\x03' || k === 'q') leave(); if (MAP[k]) held[MAP[k]] = Date.now() + HOLD; });
process.on('SIGTERM', leave);
out.write('\\x1b[?1049h\\x1b[?25l');
const t0 = performance.now(); let last = t0;
function tick() {
  const now = performance.now(), dt = (now - last) / 1000, cols = out.columns || 80, rows = (out.rows || 25) - 1, keys = {};
  for (const k in held) keys[k] = held[k] > Date.now();
  let r;
  try { STATION?.update((now - t0) / 1000, Math.min(dt, 0.1)); r = ENGINE.frame({ t: (now - t0) / 1000, dt, cols, rows, cellW: 1, cellH: 2, keys, glyphs: GLYPHS, station: STATION, saved }); }
  catch (x) { out.write('\\x1b[0m\\x1b[?25h\\x1b[?1049l'); console.error(x); process.exit(1); }
  last = now;
  if (typeof r.save === 'string' && r.save !== kept) { kept = r.save; fs.writeFileSync(FILE, kept); }
  const chars = typeof r.chars === 'string' ? r.chars : [...r.chars].join('');
  const text = ENGINE.toAnsi ? ENGINE.toAnsi(chars, r.colors || null, cols, rows) : chars.match(new RegExp('.{' + cols + '}', 'g')).join('\\n');
  out.write('\\x1b[H' + text, () => setTimeout(tick, Math.max(0, 33 - (performance.now() - now))));
}
tick();
`;
const webFile=()=>`// hall-game.mjs - import { mount } from './hall-game.mjs'; const stop = mount(canvas);
// The engine below is mine. mount() is plumbing from the Relight field book.
${packed()}
${kit()}
${engine()}
${paintLetters.toString()}
${makeAudio.toString()}
export const frame = ENGINE.frame;
// Recordings: put them beside this file and pass mount(canvas, { sounds: { 'step 1': './sounds/step-1.wav' } }).
export function mount(canvas, { cols = 100, saveKey = 'hall-save', sounds = {} } = {}) {
  const bank = {};
  const x = canvas.getContext('2d'), keys = {}, t0 = performance.now(); let last = t0, on = true, ac = null, audio = null, saved = '';
  try { saved = localStorage.getItem(saveKey) || ''; } catch {}
  let kept = saved;
  const MAP = { w: 'forward', s: 'back', a: 'left', d: 'right', e: 'use', ArrowUp: 'forward', ArrowDown: 'back', ArrowLeft: 'turnLeft', ArrowRight: 'turnRight' };
  const wake = () => { try { if (!ac) { ac = new AudioContext(); for (const n in sounds) fetch(sounds[n]).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(b => bank[n] = b).catch(() => {}); } ac.resume(); audio ??= makeAudio(ac, bank); } catch {} };
  const down = e => { if (MAP[e.key]) { keys[MAP[e.key]] = true; wake(); } }, up = e => { if (MAP[e.key]) keys[MAP[e.key]] = false; };
  addEventListener('keydown', down); addEventListener('keyup', up); canvas.addEventListener('pointerdown', wake);
  function tick(now) {
    if (!on) return;
    const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(canvas.clientWidth * d), H = Math.round(canvas.clientHeight * d);
    if (W && H) {
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const cw = W / cols, ch = cw / 0.6, rows = Math.max(1, Math.floor(H / ch)), dt = Math.max(0, now - last) / 1000;
      last = now; STATION?.update((now - t0) / 1000, Math.min(dt, 0.1));
      const r = ENGINE.frame({ t: (now - t0) / 1000, dt, cols, rows, cellW: 3, cellH: 5, keys: { ...keys }, glyphs: GLYPHS, station: STATION, saved });
      x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      paintLetters(x, cw, ch, { cols, rows, chars: typeof r.chars === 'string' ? r.chars : [...r.chars].join(''), colors: r.colors }, '"Geist Mono", ui-monospace, monospace');
      audio?.play(r);
      if (typeof r.save === 'string' && r.save !== kept) { kept = r.save; try { localStorage.setItem(saveKey, kept); } catch {} }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  return () => { on = false; audio?.stop(); removeEventListener('keydown', down); removeEventListener('keyup', up); };
}
`;
const siteFile=()=>`// js/tb/hall-engine.mjs - my renderer behind the TRIPLE BLACK stations.
// In js/tb/app.mjs, import { Engine } from './hall-engine.mjs' in place of './engine3d.mjs'.
// The old class still loads pictures, keeps the world and answers clicks. If my frame throws, it draws as well.
import { Engine as Old } from './engine3d.mjs';
${packed()}
${engine()}
${paintLetters.toString()}
export class Engine extends Old {
  view() {
    const c = this.cam, aspect = (this.cols * this.cw) / (this.rows * this.ch);
    return { aspect, tf: Math.max(Math.tan(this.fov / 2), Math.tan(0.74) / aspect) / this.zoom, pos: [c.x + this.shiftX, c.y, c.z + this.slideZ] };
  }
  render(t) {
    const W = this.world; if (!W || !this.cols) return;
    if (this.broken) return super.render(t);
    const start = performance.now();
    for (const D of this.dyn) {
      if (t - D.last < 1 / D.fps && D.last >= 0) continue;
      D.last = t; D.draw(D.x, D.t.w, D.t.h, t); D.t.d = D.x.getImageData(0, 0, D.t.w, D.t.h).data;
    }
    W.update?.(t, this);
    for (const i of this.dynBoxes) { const b = W.boxes[i]; this.B.set([...b.min, ...b.max], i * 6); }
    const { tf, pos } = this.view();
    this.L = W.lights.filter(L => Math.hypot(L.x - pos[0], L.z - pos[2]) < 26);
    this.P = (W.people || []).map(q => { const nx = pos[0] - q.x, nz = pos[2] - q.z, l = Math.hypot(nx, nz) || 1; return { ...q, nx: nx / l, nz: nz / l }; });
    let r;
    try {
      r = ENGINE.frame({ t, dt: Math.max(0, t - (this.tLast ?? t)), cols: this.cols, rows: this.rows, cellW: 3, cellH: 5, keys: {}, glyphs: GLYPHS, saved: '',
        station: { id: W.id, boxes: W.boxes, lights: this.L, people: this.P.map(q => ({ ...q, flip: !q.flip })), textures: this.tex, amb: W.amb, fog: W.fog, fogK: W.fogK, driven: true, dim: 1 - this.dimAll,
          cam: { pos, yaw: this.cam.yaw, pitch: this.cam.pitch, zoom: 1 / tf } } });
    } catch (x) { console.error('hall-engine: frame failed, using the old renderer.', x); this.broken = true; return super.render(t); }
    this.tLast = t;
    const x = this.ctx, d = this.cv.width / this.vw;
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#000'; x.fillRect(0, 0, this.cv.width, this.cv.height);
    paintLetters(x, this.cw * d, this.ch * d, { cols: this.cols, rows: this.rows, chars: typeof r.chars === 'string' ? r.chars : [...r.chars].join(''), colors: r.colors }, '"Geist Mono", ui-monospace, monospace');
    x.restore();
    this.ms = this.ms * 0.9 + (performance.now() - start) * 0.1;
    if (this.ms > 38 && this.scale < 1.6) { this.scale += 0.1; this.layout(); }
    else if (this.ms < 14 && this.scale > 1) { this.scale = Math.max(1, this.scale - 0.05); this.layout(); }
  }
  pick(x, y) {
    if (this.broken) return super.pick(x, y);
    const i = Math.floor(x / this.cw), j = Math.floor(y / this.ch), W = this.world;
    if (!W || !this.P || i < 0 || j < 0 || i >= this.cols || j >= this.rows) return null;
    const { aspect, tf, pos } = this.view(), c = this.cam, X = (2 * (i + 0.5) / this.cols - 1) * tf * aspect, Y = (1 - 2 * (j + 0.5) / this.rows) * tf;
    const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch);
    let d = [sy * cp + cy * X - sy * sp * Y, sp + cp * Y, cy * cp - sy * X - cy * sp * Y]; const l = Math.hypot(...d); d = d.map(v => v / l);
    const H = { t: 0, i: 0, axis: 0, p: -1 }, o = [0, 0, 0, 0, 0, 0, 0];
    this.cast(...pos, ...d, H); this.shade(...pos, ...d, H, o);
    if (H.p >= 0) return { person: W.people[H.p].id ?? H.p, t: H.t };
    const b = W.boxes[H.i];
    return b?.act || b?.spots ? { box: b, u: o[5], v: o[6], t: H.t } : null;
  }
}
`;
$('xterm').onclick=()=>copy(termFile(),$('xs'));$('xweb').onclick=()=>copy(webFile(),$('xs'));$('xsite').onclick=()=>copy(siteFile(),$('xs'));RB.exports={termFile,webFile,siteFile};

/* ---------- views ---------- */
const VIEWS={start:['startv'],home:['home'],reflex:['rxv'],drills:['cardv'],mock:['mockv'],progress:['progv'],lamp:['top','methods'],people:['ppl'],source:['srcmap'],cpp:['cppv'],residency:['resv'],defence:['def'],cases:['route'],'case-1':['case','notes','paper','code'],workshop:['shop'],books:['book'],publish:['film']};
const ALL=[...new Set([...Object.values(VIEWS).flat(),'cx','rdv'])];let cur='';
function show(v){{const rr=String(v).match(/^real(?:-([\w-]+))?$/);if(rr){if(ww)HALT('Stopped');cur='real';ALL.forEach(id=>$(id).hidden=id!=='rdv');document.querySelectorAll('nav a').forEach(a=>a.hash==='#cases'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));try{document.getElementById('where').textContent='appendix · real code'}catch(e){}RB.readings?.(rr[1]);if(!rr[1])scrollTo(0,0);return}if(cur==='real')cur=''}try{const W={start:'',home:'engine · your picture',reflex:'reflex · from memory',drills:'drills · cards',mock:'mock interview',progress:'progress',lamp:'reference demo',cases:'engine · cases',workshop:'workshop',defence:'drills · defence',cpp:'part III · C++',residency:'all modules',source:'appendix · your source',books:'appendix · books',publish:'appendix · publish',people:'part II · people'},mm=String(v).match(/^(case|cpp|res)-(\w+)$/);document.getElementById('where').textContent=mm?(mm[1]==='case'?'case '+mm[2]:mm[1]==='cpp'?'C++ case '+mm[2]:'module '+mm[2]):(W[v]||'')}catch(e){}const rq=v.match(/^res-(\w+)$/);if(rq||v==='residency'){if(cur!=='residency'){if(ww)HALT('Stopped');open=0;cur='residency';ALL.forEach(id=>$(id).hidden=id!=='resv');document.querySelectorAll('nav a').forEach(a=>a.hash==='#residency'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}RB.res?.(rq?rq[1]:0);if(!rq)scrollTo(0,0);return}if(cur==='residency')cur='';const q=v.match(/^cpp-(\d+)$/);if(q||v==='cpp'){const n=q?+q[1]:0;if(cur!=='cpp'){if(ww)HALT('Stopped');open=0;cur='cpp';ALL.forEach(id=>$(id).hidden=id!=='cppv');document.querySelectorAll('nav a').forEach(a=>a.hash==='#cpp'?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))}RB.cpp?.(n>=1&&n<=52?n:0);if(!q)scrollTo(0,0);return}const m=v.match(/^case-(\d+)$/);let n=m?+m[1]:0;if(n>35&&n<=52){location.replace('#cpp-'+n);return}if(!VIEWS[v]&&!(n>1&&by(n))){v='home';n=0}if(v===cur)return;cur=v;ALL.forEach(id=>$(id).hidden=!(VIEWS[v]||['cx']).includes(id));if(n>1)renderCase(n);else open=0;if(v==='cases')route();RB.train?.(v);if(v==='workshop')loaded();else if(ww&&!(v==='home'&&OUT==='hout'))HALT('Stopped');if(v!=='home')RB.homeRunning=false;
  document.querySelectorAll('nav a').forEach(a=>{const h=a.hash.slice(1);h===v||(h==='cases'&&n)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});scrollTo(0,0)}
RB.go=v=>{show(v);if(location.hash!=='#'+v)location.hash=v};
addEventListener('hashchange',()=>show(location.hash.slice(1)||'start'));
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>$(b.dataset.go).scrollIntoView());
$('eps').append(...CASES.map(c=>el('li',{},el('b',{textContent:c.t+'. '}),c.q)));
show(location.hash.slice(1)||'start');

(async()=>{try{db=await window.claude?.use?.('db');if(!db)return;const s=await db.collection('notes').get();let ch=false;for(const d of s.docs){const id=d.id,v=d.data();if(id==='c001'||!v||!/^(c\d{3}|main)$/.test(id))continue;if((v.updated||0)>rec(id).updated&&!dirty.has(id)){Object.assign(rec(id),JSON.parse(JSON.stringify(v)));ch=true}}
  if(ch){if(!Array.isArray(W.files)||!W.files.length)W.files=[{name:'main',code:W.code||MAIN}];tabs();if(open)renderCase(open);route();loaded();window.RPATH?.repaint();say('Loaded your saved work')}
  for(const id in REC)if(REC[id].updated&&!s.docs.some(d=>d.id===id&&(d.data().updated||0)>=REC[id].updated))push(id)}catch{db=null}})();
}

;(()=>{const $=id=>document.getElementById(id),el=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const LAYERS=[
 ['Coordinate systems','A disc that stays round at every width.',[1]],
 ['Characters','Edges that follow the shapes, using all 95 letters.',[2,11]],
 ['The camera','You can look around; the platform turns the right way.',[3,13]],
 ['Models','Pillars, benches and a train: distance fields, then triangles.',[4,8,24]],
 ['The G-buffer','Moving a lamp costs only the lighting pass.',[5]],
 ['Lighting','Lamps, shadows, bounced light and fog.',[6,7,10,17]],
 ['Reflections','A wet floor, then a full mirror.',[9,21]],
 ['Posters and textures','Your own posters on the walls, the right way round.',[15,32]],
 ['Scenes as data','The platform read from a text map, split into chunks.',[18]],
 ['People','The shadow people, standing, then walking.',[16,22,23,25,26,27,28,29,30]],
 ['Animation','Walk cycles, easing, and WILTED on the television.',[27,33]],
 ['Triggers and state','Press E on what you are looking at; the world remembers.',[13,19,31]],
 ['Sound','Room tone, footsteps and the train, panned and echoed.',[12,35]],
 ['Resolution and speed','Low-res and high-res styles at a steady frame rate.',[20,34]]];
const ok=n=>{try{return !!JSON.parse(localStorage.getItem('relight-solved')||'{}')[n]}catch{return false}};
function paint(){const S=RB.solvedSet?RB.solvedSet():null,has=n=>S?S.has(n):ok(n);let nextSet=false,done=0;
  $('layers').replaceChildren(...LAYERS.map(([t,see,cs])=>{const all=cs.every(has),some=cs.some(has);let st='later',c='';if(all){st='done';c='done';done++}else if(!nextSet){st='next';c='next';nextSet=true}else if(some)st='started';
    return el('li',{className:c},el('span',{className:'st',textContent:st}),el('b',{textContent:t}),el('span',{className:'see',textContent:see}),el('span',{className:'cs'},'Cases ',...cs.flatMap((n,i)=>[i?', ':'',el('a',{href:'#case-'+n,textContent:String(n)+(has(n)?' ✓':'')})])))}));
  $('hcount').textContent=`${done} of ${LAYERS.length} layers in place.`}
function empty(){const cv=$('hout'),x=cv.getContext('2d'),d=Math.min(devicePixelRatio||1,2),w=cv.clientWidth||360,h=cv.clientHeight||200;cv.width=w*d;cv.height=h*d;x.scale(d,d);x.fillStyle='#000';x.fillRect(0,0,w,h);x.font='13px "JetBrains Mono",monospace';x.fillStyle='#55706a';const cw=8,ch=16;for(let y=ch;y<h;y+=ch)for(let X=4;X<w;X+=cw*4)x.fillText('.',X,y);x.fillStyle='#8aa69c';x.fillText('Empty. Press Run my frame.',16,h/2)}
window.RB=window.RB||{};RB.homePaint=()=>{paint();if(!RB.homeRunning)empty()};
$('hrun').onclick=()=>{RB.homeStart?.()};
addEventListener('hashchange',()=>{if(location.hash==='#home'||location.hash==='')RB.homePaint()});
setTimeout(RB.homePaint,0);
const rd=$('refdemo');rd.addEventListener('toggle',()=>{if(rd.open)location.hash='lamp'});})();
