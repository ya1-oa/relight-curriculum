function validateObservation(data){const errs=[];const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const obj=(v,loc,fields)=>{if(!isObj(v)){errs.push({loc,type:'dict_type'});return false}let ok=true;for(const[f,chk]of fields){if(!(f in v)){errs.push({loc:[...loc,f],type:'missing'});ok=false}else if(!chk(v[f],[...loc,f]))ok=false}for(const f in v)if(!fields.some(x=>x[0]===f)){errs.push({loc:[...loc,f],type:'extra_forbidden'});ok=false}return ok};
  const str=(v,loc)=>typeof v==='string'||(errs.push({loc,type:'string_type'}),false);
  const int=(v,loc)=>(typeof v==='number'&&Number.isInteger(v))||(errs.push({loc,type:'int_type'}),false);
  const flt=(v,loc)=>typeof v!=='number'?(errs.push({loc,type:'float_type'}),false):Number.isFinite(v)||(errs.push({loc,type:'finite_number'}),false);
  obj(data,[],[['sensor',(v,l)=>obj(v,l,[['id',str],['unit',str]])],['interval',(v,l)=>{const before=errs.length;const ok=obj(v,l,[['start',int],['end',int]]);if(ok&&v.end<v.start){errs.push({loc:l,type:'value_error'});return false}return ok}],['value',flt]]);
  return errs.length?{ok:false,errors:errs}:{ok:true,value:data}}
function toResponse(r){const{id,sensor,interval,value,revision}=r;return{id,sensor,interval,value,revision}}
