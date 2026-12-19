import json
COS="""function cosine(a,b){if(a.length!==b.length)throw new Error('length');let d=0,x=0,y=0;for(let i=0;i<a.length;i++){d+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}if(!x||!y)return 0;return d/Math.sqrt(x*y)}
function topK(q,items,k){return items.map(it=>({id:it.id,s:cosine(q,it.vec)})).sort((a,b)=>b.s-a.s||(a.id<b.id?-1:a.id>b.id?1:0)).slice(0,k).map(x=>x.id)}
"""
TOK="""function tokenize(t){return t.toLowerCase().split(/[^\\p{L}\\p{N}]+/u).filter(Boolean)}
"""
S={}
S['A1-1']=COS
S['A1-2']=TOK+"""function makeBM25(docs,{k1=1.2,b=0.75}={}){const T={},len={},df={};for(const d of docs){const t=tokenize(d.text);len[d.id]=t.length;const tf={};for(const w of t)tf[w]=(tf[w]||0)+1;T[d.id]=tf;for(const w in tf)df[w]=(df[w]||0)+1}
 const N=docs.length,avg=docs.reduce((a,d)=>a+len[d.id],0)/N;const idf=w=>Math.log(1+(N-(df[w]||0)+0.5)/((df[w]||0)+0.5));
 const score=(q,id)=>{let s=0;for(const w of tokenize(q)){const tf=T[id][w]||0;if(!tf)continue;s+=idf(w)*tf*(k1+1)/(tf+k1*(1-b+b*len[id]/avg))}return s};
 return{score,search(q,k){return docs.map(d=>({id:d.id,s:score(q,d.id)})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s||(a.id<b.id?-1:1)).slice(0,k).map(x=>x.id)}}}"""
S['A1-3']="""function recallAtK(R,L,k){const qs=Object.keys(L).filter(q=>L[q].length);if(!qs.length)return 0;return qs.filter(q=>(R[q]||[]).slice(0,k).some(d=>L[q].includes(d))).length/qs.length}
function mrr(R,L){const qs=Object.keys(L).filter(q=>L[q].length);if(!qs.length)return 0;let s=0;for(const q of qs){const i=(R[q]||[]).findIndex(d=>L[q].includes(d));if(i>=0)s+=1/(i+1)}return s/qs.length}
function abstention(R,L,S,th){const qs=Object.keys(L).filter(q=>!L[q].length);if(!qs.length)return 1;return qs.filter(q=>((S[q]||[])[0]??-Infinity)<th).length/qs.length}
function split(ids,frac,seed){const f=s=>{let h=0x811c9dc5;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0}return h};const tune=[],hold=[];for(const id of ids)((f(seed+':'+id)%10000)/10000<frac?hold:tune).push(id);return{tune:tune.sort(),holdout:hold.sort()}}"""
S['A1-4']=TOK+"""const STOP=new Set('the a an of to in is was and or for on at by with'.split(' '));
function checkAnswer(C,P,min=0.6){const sup=[],uns=[];C.forEach((c,i)=>{const w=[...new Set(tokenize(c.text).filter(x=>!STOP.has(x)))];const ok=c.cites.some(id=>{if(!(id in P))return false;const p=new Set(tokenize(P[id]));return w.length>0&&w.filter(x=>p.has(x)).length/w.length>=min});(ok?sup:uns).push(i)});return{supported:sup,unsupported:uns,answer:sup.length?sup.map(i=>C[i].text).join(' '):"I don't know."}}"""
S['A1-5']=COS+"""function searchPostFilter(q,I,t,k){const ids=topK(q,I,k);return ids.filter(id=>I.find(x=>x.id===id).tenant===t)}
function searchPreFilter(q,I,t,k){return topK(q,I.filter(x=>x.tenant===t),k)}"""
json.dump(S,open('/tmp/res2/solA1.json','w'))
