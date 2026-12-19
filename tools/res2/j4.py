import json
S={}
S['J4-1']="""function makeClient(x0,lo,hi){let x=x0,seq=0,pending=[];const mv=(x,i)=>Math.min(hi,Math.max(lo,x+i.dx));return{press(dx){const i={seq:++seq,dx};x=mv(x,i);pending.push(i);return i},onSnapshot(s){x=s.x;pending=pending.filter(i=>i.seq>s.lastSeq);for(const i of pending)x=mv(x,i)},get x(){return x}}}"""
S['J4-2']="""function makeInterp(delay){const B=[];return{add(t,x){if(B.some(b=>b.t===t))return;B.push({t,x});B.sort((a,b)=>a.t-b.t)},at(now){if(!B.length)return null;const r=now-delay;while(B.length>2&&B[1].t<r-1)B.shift();if(r<=B[0].t)return B[0].x;const L=B[B.length-1];if(r>=L.t)return L.x;for(let i=1;i<B.length;i++)if(B[i].t>=r){const a=B[i-1],b=B[i];return a.x+(b.x-a.x)*(r-a.t)/(b.t-a.t)}return L.x}}}"""
S['J4-3']="""function phaseAt(E,hp){let n=E.phases[0].name;for(const p of E.phases)if(hp<=p.below)n=p.name;return n}
function makeLedger(){const K=new Set(),L={};return{grant(p,i,s,item){const k=JSON.stringify([p,i,s]);if(K.has(k))return false;K.add(k);(L[p]=L[p]||[]).push(item);return true},items:p=>L[p]||[]}}"""
S['J4-4']="""function makeRng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function draw(T,r){const tot=T.reduce((a,x)=>a+x.weight,0);let v=r()*tot;for(const x of T){if(x.weight<=0)continue;v-=x.weight;if(v<0)return x.item}return T.filter(x=>x.weight>0).pop().item}
function chiSquared(T,C){const tot=T.reduce((a,x)=>a+x.weight,0),n=T.reduce((a,x)=>a+(C[x.item]||0),0);let s=0;for(const x of T){if(!x.weight)continue;const e=n*x.weight/tot,o=C[x.item]||0;s+=(o-e)**2/e}return s}"""
json.dump(S,open('/tmp/res2/solJ4.json','w'))
