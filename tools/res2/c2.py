import json
S={}
S['C2-1']="""function matches(p,v,ic){const re=new RegExp('^'+p.split('').map(c=>c==='*'?'.*':c==='?'?'.':c.replace(/[.+^${}()|[\\]\\\\]/g,'\\\\$&')).join('')+'$',ic?'i':'');return re.test(v)}
const arr=x=>x==null?[]:Array.isArray(x)?x:[x];
function applies(s,r){if(!arr(s.Action).some(a=>matches(a,r.action,true)))return false;if(!arr(s.Resource).some(x=>matches(x,r.resource,false)))return false;const c=s.Condition&&s.Condition.StringEquals;if(c){for(const k in c){if(!arr(c[k]).includes((r.context||{})[k]))return false}}return true}
function evaluate({identity=[],resource=[],boundary},r){const all=[...identity,...resource,...(boundary||[])];if(all.some(s=>s.Effect==='Deny'&&applies(s,r)))return'Deny';if(boundary&&!boundary.some(s=>s.Effect==='Allow'&&applies(s,r)))return'Deny';return[...identity,...resource].some(s=>s.Effect==='Allow'&&applies(s,r))?'Allow':'Deny'}"""
S['C2-2']="""const n=ip=>ip.split('.').reduce((a,b)=>(a*256)+(+b),0);
function inCidr(ip,c){const[b,l]=c.split('/');const L=+l;if(L===0)return true;const m=(0xffffffff<<(32-L))>>>0;return((n(ip)&m)>>>0)===((n(b)&m)>>>0)}
function canConnect(G,a,b,port){return b.groups.some(g=>(G[g]?.ingress||[]).some(r=>port>=r.from&&port<=r.to&&(r.source.startsWith('sg-')||!r.source.includes('/')?a.groups.includes(r.source):inCidr(a.ip,r.source))))}"""
S['C2-3']="""function rollout(d,minP,maxP){const lo=Math.ceil(d*minP/100),hi=Math.floor(d*maxP/100);let o=d,w=0;const out=[[o,w]];let guard=0;while(o>0||w<d){if(++guard>1000)throw new Error('stuck');const room=hi-(o+w);if(room>0&&w<d){w+=Math.min(room,d-w)}else{const k=Math.min(o,(o+w)-lo);if(k<=0)throw new Error('no progress');o-=k}out.push([o,w])}return out}"""
json.dump(S,open('/tmp/res2/solC2.json','w'))
