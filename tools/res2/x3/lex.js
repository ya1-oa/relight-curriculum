function lex(src){const T=[];let i=0,line=1,col=1;const adv=()=>{if(src[i]==='\n'){line++;col=1}else col++;i++};
 while(i<src.length){const c=src[i];if(/\s/.test(c)){adv();continue}const L=line,C=col;
  if(/[0-9]/.test(c)){let s='';while(i<src.length&&/[0-9.]/.test(src[i])){s+=src[i];adv()}T.push({type:'num',text:s,line:L,col:C});continue}
  if(/[a-z_]/.test(c)){let s='';while(i<src.length&&/[a-z0-9_]/.test(src[i])){s+=src[i];adv()}T.push({type:['let','print','if','else','while','fn','return'].includes(s)?s:'id',text:s,line:L,col:C});continue}
  const two=src.slice(i,i+2);if(two==='=='||two==='!='){T.push({type:two,text:two,line:L,col:C});adv();adv();continue}
  if('+-*/^()<>=;{},'.includes(c)){T.push({type:c,text:c,line:L,col:C});adv();continue}
  throw new Error(`${L}:${C}: unexpected character '${c}'`)}
 T.push({type:'eof',text:'',line,col});return T}
