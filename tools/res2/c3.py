import json
S={}
S['C3-1']="""function murmur2(d){const m=0x5bd1e995,r=24,len=d.length;let h=(0x9747b28c^len)|0;const l4=len>>2;
 for(let i=0;i<l4;i++){const i4=i<<2;let k=(d[i4]|(d[i4+1]<<8)|(d[i4+2]<<16)|(d[i4+3]<<24))|0;k=Math.imul(k,m);k^=k>>>r;k=Math.imul(k,m);h=Math.imul(h,m);h^=k}
 const idx=l4<<2;switch(len-idx){case 3:h^=(d[idx+2]&0xff)<<16;case 2:h^=(d[idx+1]&0xff)<<8;case 1:h^=d[idx]&0xff;h=Math.imul(h,m)}
 h^=h>>>13;h=Math.imul(h,m);h^=h>>>15;return h|0}
function partitionFor(k,n){return(murmur2(new TextEncoder().encode(k))&0x7fffffff)%n}"""
S['C3-2']="""function consume(log,db,crashAt){for(let i=db.committed;i<log.length;i++){const m=log[i];db.tx(t=>{if(t.seen.has(m.id))return;t.balance+=m.amount;t.seen.add(m.id)});crashAt('after-tx');db.committed=m.offset+1;crashAt('after-commit')}}"""
S['C3-3']="""function drain(M,handle,{maxAttempts=3}={}){let processed=0;const dead=[];for(const m of M){let err=null,ok=false,a=0;for(;a<maxAttempts;){a++;try{handle(m.body);ok=true;break}catch(e){err=e}}if(ok)processed++;else dead.push({offset:m.offset,error:err.message,attempts:a})}return{processed,dead}}
function lag(P,now){const per=P.map(p=>p.end-p.committed);const ages=P.filter(p=>p.end>p.committed&&p.oldestUncommittedTs!=null).map(p=>now-p.oldestUncommittedTs);return{total:per.reduce((a,b)=>a+b,0),perPartition:per,maxAgeMs:ages.length?Math.max(...ages):0}}"""
S['C3-4']="""function rangeAssign(members,topics){const ms=[...members].sort();const out={};ms.forEach(m=>out[m]=[]);for(const t of Object.keys(topics).sort()){const n=topics[t],q=Math.floor(n/ms.length),x=n%ms.length;let p=0;ms.forEach((m,i)=>{const c=q+(i<x?1:0);for(let k=0;k<c;k++)out[m].push(t+'p'+p++)})}return out}
function moved(a,b){const own=A=>{const o={};for(const m in A)for(const p of A[m])o[p]=m;return o};const x=own(a),y=own(b);let n=0;for(const p in x)if(y[p]!==x[p])n++;return n}"""
json.dump(S,open('/tmp/res2/solC3.json','w'))
