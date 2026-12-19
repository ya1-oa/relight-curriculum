import json
S={'Z2-1':r"""function parseSpdx(e){const t=e.match(/\(|\)|[A-Za-z0-9.\-]+\+?|\S/g)||[];let i=0;const peek=()=>t[i];const id=x=>x&&/^[A-Za-z0-9.\-]+\+?$/.test(x)&&!['AND','OR','WITH'].includes(x);
const atom=()=>{const x=t[i++];if(x==='('){const r=or();if(t[i++]!==')')throw new Error('paren');if(peek()==='WITH')throw new Error('with');return r}if(!id(x))throw new Error('operand');if(peek()==='WITH'){i++;const y=t[i++];if(!id(y))throw new Error('exception');return{lic:x,exception:y}}return{lic:x}};
const and=()=>{let l=atom();while(peek()==='AND'){i++;l={and:[l,atom()]}}return l};const or=()=>{let l=and();while(peek()==='OR'){i++;l={or:[l,and()]}}return l};
const r=or();if(i!==t.length)throw new Error('trailing');return r}
function allowedBy(e,A){const S=new Set(A);const f=n=>n.and?f(n.and[0])&&f(n.and[1]):n.or?f(n.or[0])||f(n.or[1]):S.has(n.exception?n.lic+' WITH '+n.exception:n.lic);return f(parseSpdx(e))}"""}
json.dump(S,open('/tmp/res2/solZ2.json','w'))
