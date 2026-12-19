function run(src){const T=lex(src);let p=0;const pk=()=>T[p],eat=t=>{if(pk().type!==t)throw new Error(`${pk().line}:${pk().col}: expected '${t}'`);return T[p++]};
 const BP={'<':5,'>':5,'==':5,'!=':5,'+':10,'-':10,'*':20,'/':20,'^':40};
 function prefix(){const t=pk();if(t.type==='num'){p++;return{k:'num',v:+t.text}}if(t.type==='id'){p++;let e={k:'var',n:t.text};while(pk().type==='('){p++;const a=[];if(pk().type!==')'){a.push(expr(0));while(pk().type===','){p++;a.push(expr(0))}}eat(')');e={k:'call',f:e,a}}return e}
  if(t.type==='-'){p++;return{k:'neg',e:expr(30)}}if(t.type==='('){p++;const e=expr(0);eat(')');return e}throw new Error(`${t.line}:${t.col}: expected an expression`)}
 function expr(min){let l=prefix();for(;;){const op=pk().type,bp=BP[op];if(bp===undefined||bp<=min)break;p++;l={k:'bin',op,l,r:expr(op==='^'?bp-1:bp)}}return l}
 function stmt(){const t=pk();
  if(t.type==='let'){p++;const n=eat('id').text;eat('=');const e=expr(0);eat(';');return{k:'let',n,e}}
  if(t.type==='print'){p++;const e=expr(0);eat(';');return{k:'print',e}}
  if(t.type==='{'){p++;const b=[];while(pk().type!=='}')b.push(stmt());eat('}');return{k:'block',b}}
  if(t.type==='if'){p++;eat('(');const c=expr(0);eat(')');const th=stmt();let el=null;if(pk().type==='else'){p++;el=stmt()}return{k:'if',c,th,el}}
  if(t.type==='while'){p++;eat('(');const c=expr(0);eat(')');return{k:'while',c,b:stmt()}}
  if(t.type==='fn'){p++;const n=eat('id').text;eat('(');const ps=[];if(pk().type!==')'){ps.push(eat('id').text);while(pk().type===','){p++;ps.push(eat('id').text)}}eat(')');const body=stmt();return{k:'fn',n,ps,body}}
  if(t.type==='return'){p++;const e=expr(0);eat(';');return{k:'ret',e}}
  if(t.type==='id'&&T[p+1].type==='='){p++;p++;const e=expr(0);eat(';');return{k:'set',n:t.text,e}}
  const e=expr(0);eat(';');return{k:'expr',e}}
 const prog=[];while(pk().type!=='eof')prog.push(stmt());
 const out=[];const RET={};
 const env=(parent)=>({vars:new Map(),parent});const look=(e,n)=>{for(let x=e;x;x=x.parent)if(x.vars.has(n))return x;return null};
 function ev(e,E){switch(e.k){case'num':return e.v;case'var':{const s=look(E,e.n);if(!s)throw new Error('runtime: undefined variable '+e.n);return s.vars.get(e.n)}
  case'neg':return-ev(e.e,E);case'bin':{const a=ev(e.l,E),b=ev(e.r,E);switch(e.op){case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return a/b;case'^':return a**b;case'<':return+(a<b);case'>':return+(a>b);case'==':return+(a===b);case'!=':return+(a!==b)}}
  case'call':{const f=ev(e.f,E);if(!f||!f.body)throw new Error('runtime: not a function');const args=e.a.map(x=>ev(x,E));const L=env(f.closure);f.ps.forEach((n,i)=>L.vars.set(n,args[i]));try{exec(f.body,L)}catch(x){if(x&&x.r===RET)return x.v;throw x}return 0}}}
 function exec(s,E){switch(s.k){case'let':E.vars.set(s.n,ev(s.e,E));break;case'print':out.push(ev(s.e,E));break;
  case'set':{const sc=look(E,s.n);if(!sc)throw new Error('runtime: undefined variable '+s.n);sc.vars.set(s.n,ev(s.e,E));break}
  case'block':{const L=env(E);for(const x of s.b)exec(x,L);break}case'if':if(ev(s.c,E))exec(s.th,E);else if(s.el)exec(s.el,E);break;
  case'while':while(ev(s.c,E))exec(s.b,E);break;case'fn':E.vars.set(s.n,{ps:s.ps,body:s.body,closure:E});break;case'ret':throw{r:RET,v:ev(s.e,E)};case'expr':ev(s.e,E)}}
 const G=env(null);for(const s of prog)exec(s,G);return out}
