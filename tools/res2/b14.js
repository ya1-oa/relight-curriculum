function makeIdempotency(now){const M=new Map(),DAY=24*3600e3;
  return async(key,params,validate,execute)=>{if(String(key).length>255)return{status:400,body:'key too long'};
    const e=M.get(key);if(e&&now()-e.at>DAY)M.delete(key);const f=M.get(key);const p=JSON.stringify(params);
    if(f){if(f.state==='running')return{status:409};if(f.p!==p)return{status:400,body:'key reused'};return f.res}
    if(!validate(params))return{status:422};
    const ent={state:'running',p,at:now()};M.set(key,ent);
    try{ent.res=await execute(params)}catch(x){ent.res={status:500}}ent.state='done';return ent.res}}
