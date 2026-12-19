import json
S={}
S['B5-1']="""function ints(lo,hi){const t=lo>0?lo:hi<0?hi:0;return{gen:r=>lo+Math.floor(r()*(hi-lo+1)),shrink:v=>{const o=[];if(v!==t)o.push(t);const h=Math.trunc((v+t)/2);if(h!==v&&h!==t)o.push(h);const s=v>t?v-1:v+1;if(v!==t&&!o.includes(s))o.push(s);return o}}}
function arrays(g,max){return{gen:r=>{const n=Math.floor(r()*(max+1)),a=[];for(let i=0;i<n;i++)a.push(g.gen(r));return a},shrink:v=>{const o=[];for(let i=0;i<v.length;i++)o.push(v.slice(0,i).concat(v.slice(i+1)));for(let i=0;i<v.length;i++)for(const c of g.shrink(v[i])){const w=v.slice();w[i]=c;o.push(w)}return o}}}
function forAll(g,prop,{runs=100,seed=1}={}){let s=seed%2147483647||1;const r=()=>(s=s*16807%2147483647)/2147483647;const bad=x=>{try{return!prop(x)}catch(e){return true}};
 for(let i=0;i<runs;i++){let x=g.gen(r);if(bad(x)){let moved=true;while(moved){moved=false;for(const c of g.shrink(x))if(bad(c)){x=c;moved=true;break}}return{ok:false,counterexample:x,seed}}}return{ok:true,runs}}"""
S['B5-3']="""function median(xs) {
  if (!xs.length) throw new Error("empty");
  const s = [...xs].sort((a, b) => a - b), m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
const TESTS=[[[],'throws'],[[3,1,2],2],[[10,9,1,2],5.5],[[1,2],1.5],[[5,1,3,2,4],3]];"""
S['B5-4']="""function bisect(n,test){let g=0,b=n-1,t=0;const res={},skip=new Set();const T=i=>{t++;return res[i]=test(i)};
 while(true){const open=[];for(let i=g+1;i<b;i++)if(!skip.has(i))open.push(i);if(!open.length)break;const mid=(g+b)>>1;
  let pick=null;for(let d=0;d<=n;d++){for(const c of[mid-d,mid+d])if(c>g&&c<b&&!skip.has(c)){pick=c;break}if(pick!==null)break}
  const r=T(pick);if(r==='good')g=pick;else if(r==='bad')b=pick;else skip.add(pick)}
 const between=[];for(let i=g+1;i<b;i++)between.push(i);if(!between.length)return{first:b,tested:t};return{first:null,candidates:[...between,b]}}"""
S['B5-5']="""function fingerprint(files){let h=0x811c9dc5;const eat=s=>{for(const x of new TextEncoder().encode(s)){h^=x;h=Math.imul(h,16777619)>>>0}};for(const k of Object.keys(files).sort()){eat(k);eat('\\0');eat(files[k]);eat('\\0')}return(h>>>0).toString(16).padStart(8,'0')}
function record(results,files){return{hash:fingerprint(files),results}}
function verdict(e,files){if(fingerprint(files)!==e.hash)return'stale';const v=Object.values(e.results);if(v.includes('fail'))return'fail';if(!v.length||v.includes('unsupported'))return'incomplete';return'pass'}"""
json.dump(S,open('/tmp/res2/solB5.json','w'))
s=open('/home/claude/relight/rescheck.js').read()
s+='window.RESCHECK.b5_2='+json.dumps(open('/tmp/py/b5/check_b5_2.py').read())+';\n'
open('/home/claude/relight/rescheck.js','w').write(s)
