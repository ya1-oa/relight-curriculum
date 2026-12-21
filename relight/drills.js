// Practice: Reflex (rewrite from memory), cards (spaced repetition), a spoken mock interview, and progress.
// State lives in localStorage under relight-train; sync.js copies it to your account (notes/ls-relight-train) inside claude.ai.
{
const {$,el}=RB,K='relight-train',DAY=864e5,HOUR=36e5;
let T={rx:{},cards:{},mock:[],days:{},pts:{rx:0,cards:0,mock:0}};
try{const s=JSON.parse(localStorage.getItem(K)||'{}');T={...T,...s,pts:{...T.pts,...(s.pts||{})}}}catch{}
const save=()=>{try{localStorage.setItem(K,JSON.stringify(T))}catch{}};
const today=()=>new Date().toISOString().slice(0,10);
const html=(t,h,p={})=>{const e=el(t,p);e.innerHTML=h;return e};
const fmt=ms=>{const s=Math.max(0,Math.round(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const when=t=>{const d=t-Date.now();if(d<=0)return'due now';if(d<HOUR)return'in '+Math.ceil(d/6e4)+' min';if(d<DAY)return'in '+Math.round(d/HOUR)+' h';return'in '+Math.round(d/DAY)+' days'};

/* ---------- progress ---------- */
const RANKS=[[0,'Intern'],[400,'Junior engineer'],[1200,'Engineer'],[2500,'Senior engineer'],[4500,'Staff engineer'],[7000,'Principal engineer'],[10000,'Distinguished engineer']];
const resState=()=>{try{return JSON.parse(localStorage.getItem('relight-res')||'{}')}catch{return{}}};
const resPassed=()=>{const R=window.RES||{},S=resState().done||{},out=[];for(const m in R)for(const x of R[m].ex||[])if((x.code&&S[x.id+':0'])||(x.script&&window.RSANDBOX?.passed(x)))out.push([m,x]);return out};
const casesSolved=()=>RB.solvedSet?[...RB.solvedSet()]:[];
function xp(){return casesSolved().length*100+resPassed().length*40+T.pts.rx+T.pts.cards+T.pts.mock}
const rankOf=x=>{let i=0;RANKS.forEach((r,k)=>{if(x>=r[0])i=k});return i};
function streak(){let n=0,d=new Date();if(!T.days[today()])d=new Date(Date.now()-DAY);for(;;){const k=d.toISOString().slice(0,10);if(!T.days[k])break;n++;d=new Date(d-DAY)}return n}
function gain(n,why){const before=rankOf(xp());T.days[today()]=(T.days[today()]||0)+1;if(n>0){const k=why[0];T.pts[k]=(T.pts[k]||0)+n}save();
  if(n>0)toast(`+${n} XP`,why[1]);const after=rankOf(xp());if(after>before)toast('New rank',RANKS[after][1],'rank');hud();sync()}
function toast(b,t,c=''){let w=$('toasts');if(!w){w=el('div',{id:'toasts',ariaLive:'polite'});document.body.append(w)}const x=el('div',{className:'toast '+c},el('b',{textContent:b+' '}),t);w.append(x);setTimeout(()=>x.remove(),3200)}
function hud(){const x=xp(),r=rankOf(x),nx=RANKS[r+1],s=streak(),box=$('hudR');if(!box)return;
  const bar=el('i');bar.style.width=(nx?Math.min(100,(x-RANKS[r][0])/(nx[0]-RANKS[r][0])*100):100)+'%';
  box.replaceChildren(el('a',{href:'#progress',className:'chip',title:'Progress'},el('b',{textContent:RANKS[r][1]}),el('span',{className:'xpbar'},bar),el('small',{textContent:x+' XP'+(s?` · ${s}-day streak`:'')})))}
function sync(){} // sync.js mirrors relight-train whenever save() writes it

/* ---------- Reflex: rewrite from memory ---------- */
const sched=(r,v)=>{const ivl=r.ivl||0;if(v===0){r.ivl=0.01;r.n=0}else if(v===1)r.ivl=Math.max(1,ivl*1.2);else if(v===2){r.ivl=r.n?Math.max(3,ivl*2.5):3;r.n=(r.n||0)+1}else{r.ivl=r.n?Math.max(7,ivl*3.5):7;r.n=(r.n||0)+1}r.due=Date.now()+r.ivl*DAY;return r};
function rxPool(){const P=[];for(const n of casesSolved()){if(n===1)continue;const c=RB.caseBy(n);if(c)P.push({id:'case-'+n,kind:'Case '+n,title:c.t,contract:c.contract,stub:c.stub,mins:12,run:code=>RB.runCase(c,code),peek:()=>RB.goodCode(n),labels:c.tests.map(t=>t[0])})}
  for(const[m,x]of resPassed()){const st=resState();P.push({id:'res-'+x.id,kind:x.id,title:x.title,contract:x.code.contract,stub:x.code.stub,mins:10,run:code=>RB.runCase({tests:x.code.tests,trace:[],needs:[]},(x.code.setup?x.code.setup+'\n':'')+code),peek:()=>(st.code||{})[x.id]||'',labels:x.code.tests.map(t=>t[0])})}
  return P}
let RX=null;
function rxList(){const box=$('rxbox'),P=rxPool(),now=Date.now(),due=P.filter(p=>!T.rx[p.id]||T.rx[p.id].due<=now);
  box.replaceChildren(el('p',{},`Write a function again from its contract, with no lesson and no notes, and pass the same checks. Only cases and exercises you have already solved appear here. A round is up to five, about an hour.`),
    P.length?el('div',{className:'row'},el('button',{className:'go',textContent:due.length?`Start a round (${Math.min(5,due.length)} due)`:'Start a round anyway',onclick(){rxStart((due.length?due:P.slice().sort((a,b)=>(T.rx[a.id]?.due||0)-(T.rx[b.id]?.due||0))).slice(0,5))}}),el('span',{className:'src',textContent:`${P.length} in your pool · ${due.length} due`})):el('p',{className:'warn',textContent:'Nothing to recall yet. Solve case 2 or a Residency exercise with code, then come back.'}),
    el('ul',{className:'tlist'},...P.map(p=>{const r=T.rx[p.id];return el('li',{},el('span',{className:'k',textContent:p.kind}),el('span',{className:'t',textContent:p.title}),el('span',{className:'s',textContent:r?`${['again','hard','good','easy'][r.last]} last time · ${when(r.due)}`:'not yet recalled'}),el('button',{textContent:'Recall',onclick(){rxStart([p])}}))})))}
function rxStart(q){RX={q,i:0};rxOne()}
function rxOne(){const box=$('rxbox'),p=RX.q[RX.i];if(!p)return rxDone();const t0=Date.now();let runs=0,peeked=false,passed=false,secs=0;
  const clock=el('span',{className:'clock'}),ta=el('textarea',{rows:16,spellcheck:false,value:p.stub,className:'ed',ariaLabel:'Your code for '+p.title}),out=el('ul',{className:'checks'}),say=el('span',{className:'src',role:'status'}),rate=el('div',{className:'row',hidden:true});
  ta.setAttribute('autocapitalize','off');ta.setAttribute('autocorrect','off');
  const tick=()=>{if(passed||!clock.isConnected)return;const s=Date.now()-t0;clock.textContent=fmt(s)+' / '+p.mins+':00';clock.classList.toggle('over',s>p.mins*6e4);setTimeout(tick,500)};
  const run=el('button',{className:'go',textContent:'Run the checks',async onclick(){run.disabled=true;say.textContent='Running…';runs++;const r=await p.run(ta.value);run.disabled=false;
    if(r.e){say.textContent='';out.replaceChildren(el('li',{className:'no',textContent:r.e}));return}
    const ok=r.t.filter(v=>v===1).length;say.textContent=`${ok} of ${r.t.length} pass`;out.replaceChildren(...p.labels.map((l,i)=>el('li',{className:r.t[i]===1?'ok':'no',textContent:(r.t[i]===1?'✓ ':'✗ ')+l})));
    if(ok===r.t.length&&!passed){passed=true;secs=(Date.now()-t0)/1000;showRate()}}});
  const peek=el('button',{textContent:'Show my last passing version',onclick(){const b=this;if(!b.dataset.armed){b.dataset.armed=1;b.textContent='Looking counts this one as “again”. Tap again to show it';setTimeout(()=>{delete b.dataset.armed;b.textContent='Show my last passing version'},4000);return}peeked=true;ta.value=p.peek()||'(No saved version.)';showRate()}});
  function showRate(){const sug=peeked?0:secs<=p.mins*36&&runs<=1?3:secs<=p.mins*60?2:1;rate.hidden=false;rate.replaceChildren(el('span',{className:'src',textContent:peeked?'You looked, so this one comes back soon.':`Passed in ${fmt(secs*1000)} with ${runs} run${runs>1?'s':''}. How did it feel?`}),
      ...['Again','Hard','Good','Easy'].map((t,v)=>el('button',{textContent:t,className:v===sug?'go':'',disabled:peeked&&v>0,onclick(){const r=sched(T.rx[p.id]||{},v);r.last=v;r.secs=Math.round(secs);T.rx[p.id]=r;save();gain([0,10,20,30][v],['rx',`Recalled ${p.kind}`]);RX.i++;rxOne()}})))}
  box.replaceChildren(el('div',{className:'drillhead'},el('span',{className:'k',textContent:`${RX.i+1} of ${RX.q.length} · ${p.kind}`}),clock),el('h3',{textContent:p.title}),html('div',p.contract,{className:'contract'}),ta,el('div',{className:'row'},run,peek,el('button',{textContent:'Stop the round',onclick(){RX=null;rxList()}}),say),out,rate);tick()}
function rxDone(){RX=null;toast('Round done','Back to the list.');rxList()}

/* ---------- Cards ---------- */
const NAME={cards:'Cards',mesh:'Meshes',bones:'Bones',skin:'Skin',motion:'Motion',face:'Faces',crowd:'Crowds',light:'Light',geometry:'Geometry',engine:'Engine',style:'Style',cpp:'C++',term:'Terminal',you:'You',res:'Residency'};
function deck(){const D=(window.DEFENCE||[]).map(q=>({id:'d:'+q.id,t:q.t,front:q.q,points:q.p,trap:q.x,follow:q.f}));const R=window.RES||{};for(const m in R)if(R[m].viva)D.push({id:'v:'+m,t:'res',front:R[m].viva.q,points:R[m].viva.points,trap:'',follow:'',mod:m});return D}
let CT='',cur=null,flipped=false;
function cardPick(){const now=Date.now(),D=deck().filter(c=>!CT||c.t===CT),due=D.filter(c=>T.cards[c.id]&&T.cards[c.id].due<=now),fresh=D.filter(c=>!T.cards[c.id]);return due[0]||fresh[Math.floor(Math.random()*fresh.length)]||D.sort((a,b)=>T.cards[a.id].due-T.cards[b.id].due)[0]}
function cards(){const box=$('cardbox'),D=deck(),now=Date.now(),due=D.filter(c=>T.cards[c.id]&&T.cards[c.id].due<=now).length,seen=D.filter(c=>T.cards[c.id]).length,topics=[...new Set(D.map(c=>c.t))];
  if(!cur||(CT&&cur.t!==CT))cur=cardPick();flipped=false;
  const body=el('div',{className:'card'});
  const draw=()=>{if(!cur)return body.replaceChildren(el('p',{textContent:'No cards in this topic.'}));const r=T.cards[cur.id];
    body.replaceChildren(el('div',{className:'k',textContent:`${NAME[cur.t]||cur.t}${cur.mod?' · '+cur.mod:''}${r?' · '+when(r.due):' · new'}`}),el('p',{className:'front',textContent:cur.front}),
      flipped?el('div',{},el('p',{className:'k',textContent:'A strong answer covers'}),el('ul',{},...cur.points.map(p=>html('li',p))),cur.trap?el('p',{className:'src'},el('b',{textContent:'Weak answer: '}),cur.trap):'',cur.follow?el('p',{className:'src'},el('b',{textContent:'Likely follow-up: '}),cur.follow):'',
        el('div',{className:'row'},...['Missed it','Partly','Got it','Easily'].map((t,v)=>el('button',{textContent:t,onclick(){const d=T.cards[cur.id]||{n:0,ivl:0};if(v===0){d.ivl=1/6;d.n=0}else if(v===1)d.ivl=Math.max(3,d.ivl*1.2);else if(v===2){d.ivl=d.n?Math.max(18,d.ivl*2.5):18;d.n++}else{d.ivl=d.n?Math.max(44,d.ivl*3.5):44;d.n++}d.due=Date.now()+d.ivl*HOUR;d.v=v;T.cards[cur.id]=d;save();gain(v*5,['cards','Card scored']);cur=cardPick();cards()}}))))
      :el('div',{className:'row'},el('button',{className:'go',textContent:'Show the answer',onclick(){flipped=true;draw()}}),el('span',{className:'src',textContent:'Say your answer out loud first.'})))};
  draw();
  box.replaceChildren(el('p',{},`Interview questions from the Defence and every Residency viva, ${D.length} in all. Answer out loud, then mark yourself honestly. Cards you miss come back within hours; cards you know come back in days.`),
    el('p',{className:'src',textContent:`${seen} of ${D.length} seen · ${due} due now`}),
    el('div',{className:'row chips'},...['',...topics].map(t=>el('button',{textContent:t?NAME[t]||t:'All',ariaPressed:String(CT===t),onclick(){CT=t;cur=null;cards()}}))),body,
    el('p',{className:'src'},'For a timed run with a written answer, use ',el('a',{href:'#defence',textContent:'the Defence'}),'.'))}

/* ---------- Mock interview ---------- */
const POOLS={graphics:['light','geometry','engine','cards','mesh','bones','skin','motion','face','crowd','style'],cpp:['cpp','term'],systems:[],mixed:null};
const SYS=['Z1','Z1b','P4','P3','F4'];
let CAP={tts:null,dict:null,sample:null},capsAsked=false,M=null;
async function caps(){if(capsAsked)return;capsAsked=true;if(!window.claude?.use)return;const[t,d,s]=await Promise.all(['tts','dictation','sample'].map(n=>window.claude.use(n).catch(()=>null)));CAP={tts:t,dict:d,sample:s};
  if(d){d.onPartial?.(({text})=>{const p=$('mpart');if(p)p.textContent=text});d.onFinal?.(({text})=>{const a=$('mans');if(a){a.value=(a.value?a.value+' ':'')+text.trim();$('mpart').textContent=''}});d.onState?.(({state})=>{M&&(M.listening=state!=='idle');const b=$('mmic');if(b)b.textContent=state!=='idle'?'Stop listening':'Answer by voice'})}
  if($('mockbox')&&!M)mockSetup()}
function mockQs(kind,n){const D=window.DEFENCE||[],R=window.RES||{};let P=[];
  if(kind!=='systems')P=D.filter(q=>!POOLS[kind]||POOLS[kind].includes(q.t)).map(q=>({q:q.q,p:q.p,f:q.f,src:NAME[q.t]||q.t}));
  if(kind==='systems'||kind==='mixed')for(const m of SYS)if(R[m]){P.push({q:R[m].viva.q,p:R[m].viva.points,f:'',src:m});for(const x of R[m].ex)if(x.rubric)P.push({q:x.task,p:x.rubric.points,f:'',src:x.id})}
  for(let i=P.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[P[i],P[j]]=[P[j],P[i]]}return P.slice(0,n)}
const say=t=>{if(M?.voice&&CAP.tts)CAP.tts.speak(t).catch(()=>{})};
function mockSetup(){const box=$('mockbox');let kind='graphics',n=5,voice=!!CAP.tts;
  const opt=(lab,arr,get,set)=>el('div',{},el('p',{className:'k',textContent:lab}),el('div',{className:'row'},...arr.map(([v,t])=>{const b=el('button',{textContent:t,ariaPressed:String(get()===v),onclick(){set(v);[...b.parentNode.children].forEach(x=>x.ariaPressed=String(x===b))}});return b})));
  box.replaceChildren(el('p',{},'One question at a time, spoken if your browser allows it. Answer out loud or type. Each answer is marked against the points a strong answer covers. You get one follow-up per question if the answer leaves a gap.'),
    opt('Topic',[['graphics','Graphics and engines'],['cpp','C++ and terminal'],['systems','Systems design'],['mixed','Mixed']],()=>kind,v=>kind=v),
    opt('Length',[[3,'3 questions'],[5,'5 questions'],[8,'8 questions']],()=>n,v=>n=v),
    CAP.tts?opt('Voice',[[true,'Spoken'],[false,'Text only']],()=>voice,v=>voice=v):el('p',{className:'src',textContent:'Spoken questions aren’t available in this view, so they appear as text.'}),
    CAP.sample?el('p',{className:'src',textContent:'Answers are marked by Claude against the listed points. You see the marking and can disagree.'}):el('p',{className:'src',textContent:'Automatic marking isn’t available in this view, so you tick the points yourself.'}),
    el('div',{className:'row'},el('button',{className:'go',textContent:'Start the interview',onclick(){M={kind,qs:mockQs(kind,n),i:0,voice,res:[],started:Date.now()};mockQ()}})),mockHistory())}
function mockHistory(){if(!T.mock.length)return'';return el('div',{},el('h3',{textContent:'Past interviews'}),el('ul',{className:'tlist'},...T.mock.slice(-8).reverse().map(m=>el('li',{},el('span',{className:'k',textContent:m.date}),el('span',{className:'t',textContent:m.kind}),el('span',{className:'s',textContent:`${m.score} of ${m.max} points`})))))}
function mockQ(follow){const box=$('mockbox'),q=M.qs[M.i];if(!q)return mockEnd();const text=follow||q.q;
  const ans=el('textarea',{id:'mans',rows:7,placeholder:'Your answer. Speak it, or type it.',ariaLabel:'Your answer'}),part=el('p',{id:'mpart',className:'src'}),out=el('div'),st=el('span',{className:'src',role:'status'});
  const mic=CAP.dict?el('button',{id:'mmic',textContent:'Answer by voice',onclick(){if(M.listening){CAP.dict.stop().catch(()=>{});return}CAP.dict.start().catch(e=>{if(e?.code==='not_granted'){CAP.dict=null;mic.remove()}})}}):'';
  const done=el('button',{className:'go',textContent:'That’s my answer',async onclick(){if(ans.value.trim().length<20)return st.textContent='Give a full answer first: a few sentences.';if(M.listening)await CAP.dict.stop().catch(()=>{});done.disabled=true;mark(q,text,ans.value,out,!!follow).finally(()=>done.disabled=false)}});
  box.replaceChildren(el('div',{className:'drillhead'},el('span',{className:'k',textContent:`Question ${M.i+1} of ${M.qs.length}${follow?' · follow-up':''} · ${q.src}`})),el('p',{className:'front',textContent:text}),
    el('div',{className:'row'},CAP.tts&&M.voice?el('button',{textContent:'Say it again',onclick(){say(text)}}):''),ans,part,el('div',{className:'row'},mic,done,st),out);say(text)}
async function mark(q,text,answer,out,isFollow){let got=q.p.map(()=>false),fb='',fq='';
  if(CAP.sample){out.replaceChildren(el('p',{className:'src',textContent:'Marking…'}));
    const prompt=`You are marking one answer in a technical interview for a graphics and game-engine programmer. Be strict and fair. Judge only what the answer actually says.\n\nQuestion: ${text}\n\nMarking points (numbered):\n${q.p.map((p,i)=>`${i+1}. ${p.replace(/<[^>]+>/g,'')}`).join('\n')}\n\nCandidate's answer:\n"""${answer}"""\n\nReply with JSON only, no prose around it: {"covered":[true/false for each point, in order],"feedback":"two or three plain sentences: what was right, what was missing or wrong","followup":"one short follow-up question that probes the biggest gap, or empty string"}`;
    try{const r=await CAP.sample(prompt,{modelTier:'default'}),m=String(r.text).match(/\{[\s\S]*\}/),j=JSON.parse(m[0]);if(Array.isArray(j.covered))got=q.p.map((_,i)=>!!j.covered[i]);fb=String(j.feedback||'');fq=String(j.followup||'')}
    catch(e){fb='Automatic marking failed this time, so tick the points yourself.'}}
  const boxes=q.p.map((p,i)=>{const c=el('input',{type:'checkbox',checked:got[i],onchange(){got[i]=c.checked;sc.textContent=`${got.filter(Boolean).length} of ${q.p.length} points`}}),l=html('label','',{className:'tick'});l.append(c,html('span',p));return l});
  const sc=el('p',{className:'k',textContent:`${got.filter(Boolean).length} of ${q.p.length} points`});
  out.replaceChildren(el('h3',{textContent:'Marking'}),fb?el('p',{textContent:fb}):'',sc,...boxes,el('p',{className:'src',textContent:'Untick or tick anything you think is marked wrongly.'}),
    el('div',{className:'row'},!isFollow&&fq?el('button',{textContent:'Take the follow-up',onclick(){rec();mockQ(fq)}}):'',el('button',{className:'go',textContent:M.i+1<M.qs.length||isFollow&&M.i+1<M.qs.length?'Next question':'Finish',onclick(){rec();M.i++;mockQ()}})));
  if(fb)say(fb);
  function rec(){const k=got.filter(Boolean).length;M.res.push({q:text,score:k,max:q.p.length,answer})}}
function mockEnd(){const s=M.res.reduce((a,r)=>a+r.score,0),mx=M.res.reduce((a,r)=>a+r.max,0);T.mock.push({date:today(),kind:M.kind,score:s,max:mx});save();gain(s*5,['mock','Mock interview']);
  const box=$('mockbox');box.replaceChildren(el('h3',{textContent:'Interview over'}),el('p',{textContent:`${s} of ${mx} points across ${M.res.length} answers (${mx?Math.round(s/mx*100):0}%).`}),
    el('ul',{className:'tlist'},...M.res.map(r=>el('li',{},el('span',{className:'t',textContent:r.q}),el('span',{className:'s',textContent:`${r.score} of ${r.max}`})))),
    el('p',{className:'src',textContent:'The lowest-scoring questions are worth a card review today.'}),el('div',{className:'row'},el('button',{className:'go',textContent:'Another interview',onclick(){M=null;mockSetup()}})));M=null}

/* ---------- Progress page ---------- */
function progress(){const box=$('progbox'),x=xp(),r=rankOf(x),nx=RANKS[r+1],sol=casesSolved().length,rp=resPassed().length,rxn=Object.keys(T.rx).length,cn=Object.keys(T.cards).length;
  const days=[];for(let i=83;i>=0;i--){const k=new Date(Date.now()-i*DAY).toISOString().slice(0,10);days.push(el('i',{title:k+(T.days[k]?`: ${T.days[k]} actions`:''),className:T.days[k]?(T.days[k]>5?'h2':'h1'):''}))}
  const bar=el('i');bar.style.width=(nx?(x-RANKS[r][0])/(nx[0]-RANKS[r][0])*100:100)+'%';
  box.replaceChildren(el('p',{className:'k',textContent:'Rank'}),el('h3',{className:'rank',textContent:RANKS[r][1]}),el('div',{className:'xpbar wide'},bar),el('p',{className:'src',textContent:nx?`${x} XP. ${nx[0]-x} to ${nx[1]}.`:`${x} XP. Top rank.`}),
    el('p',{className:'src',textContent:'Ranks follow the usual engineering ladder. XP comes from work that can be checked: 100 per case, 40 per Residency exercise, and points for recall, cards and mock interviews.'}),
    el('table',{className:'tb'},el('tbody',{},...[['Cases solved',`${sol} of 35`],['Residency exercises passed',String(rp)],['Recalled from memory',`${rxn} different, ${T.pts.rx} XP`],['Cards scored',`${cn} different, ${T.pts.cards} XP`],['Mock interviews',`${T.mock.length}, ${T.pts.mock} XP`],['Streak',streak()===1?'1 day':`${streak()} days`]].map(([a,b])=>el('tr',{},el('th',{textContent:a}),el('td',{textContent:b}))))),
    el('h3',{textContent:'The last twelve weeks'}),el('div',{className:'cal'},...days),
    el('h3',{textContent:'Your devices'}),(()=>{const p=el('p');const f=st=>p.textContent=st==='account'?'Your progress, notes and lab code are saved to your Claude account, so the Claude app on your phone and claude.ai on a computer show the same place. A backup file is still a good idea now and then.':'Right now progress is kept in this browser only. Open Relight in the Claude app or on claude.ai to keep it on every device, or move it with a backup file.';window.RSYNC?f(RSYNC.state):f('local');window.RSYNC?.on(f);return p})(),
    el('div',{className:'row'},el('button',{textContent:'Save a backup',onclick:backup}),(()=>{const f=el('input',{type:'file',accept:'application/json'}),l=el('label',{className:'file'},'Load a backup',f);f.onchange=async()=>{try{const j=JSON.parse(await f.files[0].text());if(!j||!j.data)throw 0;const go=el('button',{className:'go',textContent:`Replace this browser’s progress with the backup from ${j.saved?j.saved.slice(0,10):'an unknown date'}`,onclick(){for(const k in j.data)if(k.startsWith('relight'))localStorage.setItem(k,j.data[k]);location.reload()}});$('bksay').replaceChildren(go)}catch{toast('Not loaded','That file isn’t a Relight backup.','bad')}};return l})(),el('span',{id:'bksay',className:'src'})))}
let dl=null;window.claude?.use?.('downloads').then(d=>dl=d).catch(()=>{});
async function backup(){const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('relight'))data[k]=localStorage.getItem(k)}const s=JSON.stringify({saved:new Date().toISOString(),data}),name=`relight-backup-${today()}.json`,b=new Blob([s],{type:'application/json'});
  try{if(dl){await dl.save({filename:name,data:b});$('bksay').textContent='Saved.';return}}catch{}
  const a=el('a',{href:URL.createObjectURL(b),download:name});document.body.append(a);a.click();a.remove();$('bksay').textContent='Downloaded.'}

/* ---------- routing ---------- */
RB.train=v=>{hud();if(v==='reflex'){if(!RX)rxList()}else if(v==='drills')cards();else if(v==='mock'){caps();if(!M)mockSetup()}else if(v==='progress')progress()};
RB.gainXP=gain;
setTimeout(hud,0);
const h0=location.hash.slice(1);if(['reflex','drills','mock','progress'].includes(h0))RB.train(h0);
}
