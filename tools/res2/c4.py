import json
S={}
S['C4-1']="""function encode(b){const o=new Uint8Array(4+b.length);new DataView(o.buffer).setUint32(0,b.length,false);o.set(b,4);return o}
function makeDecoder(max){let buf=new Uint8Array(0);return{push(c){const n=new Uint8Array(buf.length+c.length);n.set(buf);n.set(c,buf.length);buf=n;const out=[];let o=0;
 while(buf.length-o>=4){const len=new DataView(buf.buffer,buf.byteOffset+o,4).getUint32(0,false);if(len>max)throw new Error('frame too large: '+len);if(buf.length-o-4<len)break;out.push(buf.slice(o+4,o+4+len));o+=4+len}buf=buf.slice(o);return out}}}"""
S['C4-2']="""function percentile(S,p){if(!S.length)throw new Error('empty');const s=[...S].sort((a,b)=>a-b);return s[Math.max(1,Math.ceil(p/100*s.length))-1]}
function histogram(S,b){return[...b.map(x=>S.filter(v=>v<=x).length),S.length]}
function estimate(h,b,p){const tot=h[h.length-1],r=p/100*tot;for(let i=0;i<h.length;i++){if(h[i]>=r){if(i===b.length)return b[b.length-1];const lo=i?b[i-1]:0,prev=i?h[i-1]:0;return lo+(b[i]-lo)*((r-prev)/(h[i]-prev))}}return b[b.length-1]}"""
S['C4-3']="""function parseTraceparent(h){if(typeof h!=='string'||h.length<55)return null;const v=h.slice(0,2);if(!/^[0-9a-f]{2}$/.test(v)||v==='ff'||h[2]!=='-')return null;
 if(v==='00'&&h.length!==55)return null;if(h.length>55&&h[55]!=='-')return null;const t=h.slice(3,35),p=h.slice(36,52),f=h.slice(53,55);
 if(h[35]!=='-'||h[52]!=='-'||!/^[0-9a-f]{32}$/.test(t)||!/^[0-9a-f]{16}$/.test(p)||!/^[0-9a-f]{2}$/.test(f)||/^0+$/.test(t)||/^0+$/.test(p))return null;return{version:v,traceId:t,parentId:p,sampled:(parseInt(f,16)&1)===1}}
function childOf(inc,newId){const p=inc?parseTraceparent(inc):null;if(p)return`00-${p.traceId}-${newId(16)}-${p.sampled?'01':'00'}`;return`00-${newId(32)}-${newId(16)}-01`}"""
S['C4-4']="""function makeQueue(cap){const items=[],getters=[],putters=[];return{put(x){return new Promise(res=>{if(getters.length){getters.shift()(x);res();return}if(items.length<cap){items.push(x);res();return}putters.push([x,res])})},
 get(){return new Promise(res=>{if(items.length){const v=items.shift();if(putters.length){const[x,r]=putters.shift();items.push(x);r()}res(v);return}if(putters.length){const[x,r]=putters.shift();r();res(x);return}getters.push(res)})},get size(){return items.length}}}"""
json.dump(S,open('/tmp/res2/solC4.json','w'))
s=open('/home/claude/relight/rescheck.js').read();s+='window.RESCHECK.c4_5='+json.dumps(open('/tmp/py/c4/check_c4_5.py').read())+';\n';open('/home/claude/relight/rescheck.js','w').write(s)
