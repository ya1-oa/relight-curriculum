function parse(src){let T;try{T=lex(src)}catch(e){return{ok:false,error:e.message}}let p=0;const peek=()=>T[p];
 const fail=w=>{const t=peek();throw new Error(`${t.line}:${t.col}: expected ${w} but found ${t.type==='eof'?'end of input':"'"+t.text+"'"}`)};
 const BP={'+':10,'-':10,'*':20,'/':20,'^':40};
 const prefix=()=>{const t=peek();if(t.type==='num'||t.type==='id'){p++;return t.text}if(t.type==='-'){p++;return`(neg ${expr(30)})`}if(t.type==='('){p++;const e=expr(0);if(peek().type!==')')fail("')'");p++;return e}fail('an expression')};
 const expr=min=>{let l=prefix();for(;;){const op=peek().type;const bp=BP[op];if(bp===undefined||bp<=min)break;p++;const r=expr(op==='^'?bp-1:bp);l=`(${op} ${l} ${r})`}return l};
 try{const e=expr(0);if(peek().type!=='eof')fail('end of input');return{ok:true,tree:e}}catch(e){return{ok:false,error:e.message}}}
