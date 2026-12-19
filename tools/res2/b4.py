import json
S={}
S['B4-1']="""function makeSearch({fetch,wait,delay,onState}){let n=0,ctl=null,live=0;
 return{async input(text){const my=++n;if(!text.trim()){ctl&&ctl.abort();ctl=null;live=my;onState({status:'idle'});return}
  await wait(delay);if(my!==n)return;ctl&&ctl.abort();const c=new AbortController();ctl=c;live=my;onState({status:'loading',query:text});
  try{const r=await fetch(text,c.signal);if(live===my)onState({status:'success',query:text,results:r})}
  catch(e){if(e&&e.name==='AbortError')return;if(live===my)onState({status:'error',query:text})}}}}"""
S['B4-2']="""const NEXT={queued:{started:'running'},running:{finished:'completed',failed:'failed'},failed:{retry:'queued'},completed:{}};
function reducer(s,a){const j=s.jobs[a.id];if(a.type==='queued'){if(j)return s;return{jobs:{...s.jobs,[a.id]:{status:'queued',attempts:0}}}}
 if(!j)return s;const to=(NEXT[j.status]||{})[a.type];if(!to)return s;const nj={status:to,attempts:j.attempts+(a.type==='started'?1:0)};if(to==='failed')nj.error=a.error;return{jobs:{...s.jobs,[a.id]:nj}}}
function announce(p,n){return Object.keys(n.jobs).sort().filter(id=>{const a=p.jobs[id],b=n.jobs[id];return(!a||a.status!==b.status)&&(b.status==='completed'||b.status==='failed')}).map(id=>n.jobs[id].status==='completed'?`Job ${id} completed.`:`Job ${id} failed: ${n.jobs[id].error}.`).join(' ')}"""
S['B4-3']="""function makeSSE(on){let buf='',first=true,data='',type='',id='',retry=null,pendingCR=false;
 function line(l){if(l===''){if(data===''){type='';return}const d=data.endsWith('\\n')?data.slice(0,-1):data;on({type:type||'message',data:d,lastEventId:id});data='';type='';return}
  if(l[0]===':')return;const c=l.indexOf(':');let f,v;if(c<0){f=l;v=''}else{f=l.slice(0,c);v=l.slice(c+1);if(v[0]===' ')v=v.slice(1)}
  if(f==='data')data+=v+'\\n';else if(f==='event')type=v;else if(f==='id'){if(!v.includes('\\u0000'))id=v}else if(f==='retry'){if(/^[0-9]+$/.test(v))retry=parseInt(v,10)}}
 return{push(t){if(first&&t.length){if(t[0]==='\\uFEFF')t=t.slice(1);first=false}if(pendingCR&&t[0]==='\\n')t=t.slice(1);pendingCR=false;buf+=t;
   let i;while((i=buf.search(/\\r\\n|\\n|\\r/))>=0){if(buf[i]==='\\r'&&i===buf.length-1){pendingCR=true;line(buf.slice(0,i));buf='';break}const L=buf[i]==='\\r'&&buf[i+1]==='\\n'?2:1;line(buf.slice(0,i));buf=buf.slice(i+L)}},
  get lastEventId(){return id},get retry(){return retry}}}"""
json.dump(S,open('/tmp/res2/solB4.json','w'))
