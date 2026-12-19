import json
S={}
S['C1-1']="""function lintDockerfile(text){const lines=[];let buf='';for(const raw of text.split('\\n')){const l=raw.trim();if(!buf&&(!l||l.startsWith('#')))continue;if(l.endsWith('\\\\')){buf+=l.slice(0,-1)+' ';continue}lines.push((buf+l).trim());buf=''}if(buf)lines.push(buf.trim());
 const ins=lines.map(l=>{const m=l.match(/^(\\S+)\\s*(.*)$/);return{op:m[1].toUpperCase(),arg:m[2]}});const out=new Set(),stages=[];let cur=null;
 for(const {op,arg} of ins){if(op==='FROM'){const parts=arg.split(/\\s+/);const img=parts[0];const as=parts.findIndex(p=>p.toLowerCase()==='as');const name=as>=0?parts[as+1]:null;
   const known=stages.some(s=>s.name&&s.name.toLowerCase()===img.toLowerCase());if(!known&&img!=='scratch'&&!img.includes('@sha256:')){const last=img.split('/').pop();const tag=last.includes(':')?last.split(':')[1]:null;if(!tag||tag==='latest')out.add('unpinned-base')}
   cur={name,users:[],copiedAll:false,cmd:null};stages.push(cur);continue}
  if(!cur)continue;
  if(op==='USER')cur.users.push(arg.trim());
  if(op==='ENV'||op==='ARG'){const m=arg.match(/^([A-Za-z_][A-Za-z0-9_]*)\\s*(=\\s*|\\s+)(\\S.*)?$/);if(m&&/pass|secret|token|key/i.test(m[1])&&m[3]!==undefined&&m[3]!=='')out.add('secret-in-env')}
  if(op==='COPY'&&/^(--\\S+\\s+)*\\.\\s/.test(arg+' '))cur.copiedAll=true;
  if(op==='RUN'&&cur.copiedAll&&/pip install|npm ci|npm install|apt-get install|poetry install/.test(arg))out.add('copy-before-install');
  if(op==='CMD'||op==='ENTRYPOINT')cur.cmd=arg.trim()}
 const f=stages[stages.length-1];if(f){const u=f.users[f.users.length-1];if(!u||u==='root'||u==='0')out.add('root-user');if(f.cmd!==null&&!f.cmd.startsWith('['))out.add('shell-cmd')}
 if(!ins.some(i=>i.op==='HEALTHCHECK'))out.add('no-healthcheck');return[...out].sort()}"""
S['C1-2']="""function reach(P,from,host,port){const S=P.services;const local=host==='localhost'||host==='127.0.0.1';
 if(from==='host'){if(!local)return S[host]?'no-dns':'no-dns';for(const n in S)for(const p of S[n].ports){const parts=p.split(':');const ip=parts.length===3?parts[0]:null,hp=+parts[parts.length-2],cp=+parts[parts.length-1];if(hp===port&&(ip===null||ip==='127.0.0.1'||ip==='0.0.0.0'))return S[n].listens.includes(cp)?'ok':'refused'}return'refused'}
 const me=S[from];if(local)return me.listens.includes(port)?'ok':'refused';const t=S[host];if(!t)return'no-dns';if(!t.networks.some(n=>me.networks.includes(n)))return'no-dns';return t.listens.includes(port)?'ok':'refused'}"""
S['C1-4']="""function loadConfig(env,spec){const errs=[],config={};for(const[k,s]of Object.entries(spec)){let v=env[k];if(v===undefined||v===''){if('default' in s){config[k]=s.default;continue}errs.push(k+' is missing');continue}
 let ok=true,val=v;if(s.type==='int'){ok=/^-?\\d+$/.test(v);val=parseInt(v,10)}else if(s.type==='bool'){ok=['true','false','1','0'].includes(v);val=v==='true'||v==='1'}else if(s.type==='url'){try{const u=new URL(v);ok=['http:','https:','postgres:','postgresql:'].includes(u.protocol)}catch(e){ok=false}}
 if(!ok){errs.push(k+' must be '+s.type+(s.secret?'':' (got '+v+')'));continue}config[k]=val}return errs.length?{ok:false,errors:errs}:{ok:true,config}}
function describe(c,spec){const o={};for(const k in c)o[k]=spec[k]&&spec[k].secret?'****':c[k];return o}"""
json.dump(S,open('/tmp/res2/solC1.json','w'))
