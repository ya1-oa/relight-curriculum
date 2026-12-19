function parseRequest(raw){
  const E={error:400};if(typeof raw!=='string')return E;const k=raw.indexOf('\r\n\r\n');if(k<0)return E;
  const head=raw.slice(0,k).split('\r\n'),rest=raw.slice(k+4),rl=head[0].split(' ');
  if(rl.length!==3||!/^[A-Z]+$/.test(rl[0])||!rl[1]||!/^HTTP\/1\.[01]$/.test(rl[2]))return E;
  const H={},hostLines=[];
  for(const line of head.slice(1)){if(/^[ \t]/.test(line))return E;const c=line.indexOf(':');if(c<=0)return E;const name=line.slice(0,c);if(/\s/.test(name))return E;const n=name.toLowerCase(),v=line.slice(c+1).trim();if(n==='host')hostLines.push(v);H[n]=n in H?H[n]+', '+v:v}
  if(rl[2]==='HTTP/1.1'&&hostLines.length!==1)return E;
  const te='transfer-encoding' in H,cl='content-length' in H;if(te&&cl)return E;if(te)return{error:501};
  let len=0;if(cl){const parts=H['content-length'].split(',').map(s=>s.trim());if(!parts.every(p=>/^\d+$/.test(p))||new Set(parts).size!==1)return E;len=+parts[0]}
  if(rest.length<len)return E;
  return{method:rl[0],target:rl[1],version:rl[2],headers:H,body:rest.slice(0,len)}}
